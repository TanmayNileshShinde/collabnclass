import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { X, Download, Upload, Trash2, FileImage, FileCode, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import { Excalidraw, exportToBlob, exportToSvg } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import { useCall } from "@stream-io/video-react-sdk";
import { useUser } from "@clerk/clerk-react";
import { useToast } from "./ui/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "./ui/dropdown-menu";

interface WhiteboardProps {
  onClose: () => void;
}

const STORAGE_KEY_PREFIX = "excalidraw-whiteboard-data";

const Whiteboard = ({ onClose }: WhiteboardProps) => {
  const [excalidrawAPI, setExcalidrawAPI] = useState<any>(null);
  const [isLiveSyncActive, setIsLiveSyncActive] = useState(false);
  const [lastSyncedBy, setLastSyncedBy] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const call = useCall();
  const { user } = useUser();
  const { toast } = useToast();

  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const syncIndicatorTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const storageTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const remoteResetTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isRemoteUpdateRef = useRef(false);
  const hasWarnedPayloadSizeRef = useRef(false);

  // Clear debounce timers on unmount
  useEffect(() => {
    return () => {
      if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
      if (syncIndicatorTimeoutRef.current) clearTimeout(syncIndicatorTimeoutRef.current);
      if (storageTimeoutRef.current) clearTimeout(storageTimeoutRef.current);
      if (remoteResetTimeoutRef.current) clearTimeout(remoteResetTimeoutRef.current);
    };
  }, []);

  const triggerSyncIndicator = useCallback(() => {
    setIsLiveSyncActive(true);
    if (syncIndicatorTimeoutRef.current) {
      clearTimeout(syncIndicatorTimeoutRef.current);
    }
    syncIndicatorTimeoutRef.current = setTimeout(() => {
      setIsLiveSyncActive(false);
    }, 1200);
  }, []);

  // room key
  const storageKey = call?.id
    ? `${STORAGE_KEY_PREFIX}-${call.id}`
    : STORAGE_KEY_PREFIX;

  const loadFromStorage = useCallback(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : { elements: [], appState: {} };
    } catch (error) {
      console.error("Error loading whiteboard data:", error);
      return { elements: [], appState: {} };
    }
  }, [storageKey]);

  const saveToStorage = useCallback((elements: any, appState: any) => {
    try {
      const dataToSave = {
        elements,
        appState: {
          viewBackgroundColor: appState?.viewBackgroundColor || "#0a0a0a",
          currentItemStrokeColor: appState?.currentItemStrokeColor || "#ffffff",
          currentItemBackgroundColor: appState?.currentItemBackgroundColor || "transparent",
        },
      };
      localStorage.setItem(storageKey, JSON.stringify(dataToSave));
    } catch (error) {
      if (error instanceof DOMException && error.name === "QuotaExceededError") {
        console.warn("Whiteboard storage quota exceeded; skipping write");
      } else {
        console.error("Error saving whiteboard data:", error);
      }
    }
  }, [storageKey]);

  // Debounced storage write to prevent locking the main thread during high-frequency drawing
  const debouncedSaveToStorage = useCallback(
    (elements: any, appState: any) => {
      if (storageTimeoutRef.current) {
        clearTimeout(storageTimeoutRef.current);
      }
      storageTimeoutRef.current = setTimeout(() => {
        saveToStorage(elements, appState);
      }, 500);
    },
    [saveToStorage],
  );

  // broadcast changes
  const handleChange = useCallback(
    (elements: any, appState: any) => {
      if (isRemoteUpdateRef.current) {
        return;
      }

      debouncedSaveToStorage(elements, appState);

      // debounce sync
      if (call) {
        if (syncTimeoutRef.current) {
          clearTimeout(syncTimeoutRef.current);
        }

        syncTimeoutRef.current = setTimeout(async () => {
          try {
            const payloadStr = JSON.stringify(elements);
            if (payloadStr.length > 22000) {
              if (!hasWarnedPayloadSizeRef.current) {
                hasWarnedPayloadSizeRef.current = true;
                toast({
                  title: "Whiteboard sync paused",
                  description: "Drawing exceeds the 22KB live-sync limit. Export or clear the board to resume peer sync.",
                  variant: "destructive",
                });
              }
              return;
            }
            hasWarnedPayloadSizeRef.current = false;
            await call.sendCustomEvent({
              type: "whiteboard-elements-update",
              elements,
              senderId: user?.id || "anonymous",
              senderName: user?.fullName || user?.firstName || "Peer",
              timestamp: Date.now(),
            });
            triggerSyncIndicator();
          } catch (err) {
            console.error("Failed to broadcast whiteboard update:", err);
          }
        }, 120);
      }
    },
    [call, user, debouncedSaveToStorage, triggerSyncIndicator],
  );

  // stream events
  useEffect(() => {
    if (!call || !excalidrawAPI) return;

    const applyRemoteScene = (sceneUpdate: { elements: any; appState?: any }) => {
      isRemoteUpdateRef.current = true;
      excalidrawAPI.updateScene(sceneUpdate);
      if (remoteResetTimeoutRef.current) {
        clearTimeout(remoteResetTimeoutRef.current);
      }
      remoteResetTimeoutRef.current = setTimeout(() => {
        isRemoteUpdateRef.current = false;
      }, 0);
    };

    const handleCustomEvent = (event: any) => {
      if (!event) return;
      const customData = event.custom || event;
      if (!customData || !customData.type) return;

      // peer update
      if (customData.type === "whiteboard-elements-update") {
        if (customData.senderId && customData.senderId === user?.id) return;

        if (Array.isArray(customData.elements)) {
          applyRemoteScene({ elements: customData.elements });
          debouncedSaveToStorage(customData.elements, excalidrawAPI.getAppState());
          setLastSyncedBy(customData.senderName || "Peer");
          triggerSyncIndicator();
        }
      }

      // state request
      if (customData.type === "whiteboard-request-state") {
        if (customData.requesterId && customData.requesterId === user?.id) return;

        const currentElements = excalidrawAPI.getSceneElements();
        if (currentElements && currentElements.length > 0) {
          call.sendCustomEvent({
            type: "whiteboard-elements-response",
            elements: currentElements,
            targetId: customData.requesterId,
            senderId: user?.id,
            senderName: user?.fullName || user?.firstName || "Peer",
            timestamp: Date.now(),
          }).catch(console.error);
        }
      }

      // state response
      if (customData.type === "whiteboard-elements-response") {
        if (customData.targetId && customData.targetId !== user?.id) return;
        if (Array.isArray(customData.elements)) {
          applyRemoteScene({ elements: customData.elements });
          debouncedSaveToStorage(customData.elements, excalidrawAPI.getAppState());
          setLastSyncedBy(customData.senderName || "Peer");
          triggerSyncIndicator();
        }
      }

      // clear event
      if (customData.type === "whiteboard-clear") {
        if (customData.senderId && customData.senderId === user?.id) return;
        applyRemoteScene({ elements: [], appState: {} });
        localStorage.removeItem(storageKey);
        setLastSyncedBy(customData.senderName || "Peer");
        toast({
          title: "Whiteboard Cleared",
          description: `${customData.senderName || "A participant"} cleared the shared canvas.`,
        });
      }
    };

    (call as any).on("custom", handleCustomEvent);

    // fetch canvas now that excalidrawAPI is mounted and ready
    call.sendCustomEvent({
      type: "whiteboard-request-state",
      requesterId: user?.id,
      timestamp: Date.now(),
    }).catch(console.error);

    return () => {
      (call as any).off("custom", handleCustomEvent);
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }
      if (syncIndicatorTimeoutRef.current) {
        clearTimeout(syncIndicatorTimeoutRef.current);
      }
      if (remoteResetTimeoutRef.current) {
        clearTimeout(remoteResetTimeoutRef.current);
      }
    };
  }, [call, user?.id, user?.fullName, user?.firstName, excalidrawAPI, debouncedSaveToStorage, storageKey, toast, triggerSyncIndicator]);

  // export png
  const handleExportPNG = useCallback(async () => {
    if (!excalidrawAPI) return;
    try {
      setIsExporting(true);
      const elements = excalidrawAPI.getSceneElements();
      if (!elements || elements.length === 0) {
        toast({ title: "Canvas is empty", description: "Draw something before exporting." });
        return;
      }
      const appState = excalidrawAPI.getAppState();
      const files = excalidrawAPI.getFiles();

      const blob = await exportToBlob({
        elements,
        appState: {
          ...appState,
          exportWithDarkMode: true,
          exportBackground: true,
        },
        files,
        mimeType: "image/png",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `collabclass-whiteboard-${Date.now()}.png`;
      link.click();
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
      toast({ title: "Whiteboard exported as PNG!" });
    } catch (err) {
      console.error("Export PNG failed:", err);
      toast({ title: "Export failed", description: "Could not export image.", variant: "destructive" });
    } finally {
      setIsExporting(false);
    }
  }, [excalidrawAPI, toast]);

  // export svg
  const handleExportSVG = useCallback(async () => {
    if (!excalidrawAPI) return;
    try {
      setIsExporting(true);
      const elements = excalidrawAPI.getSceneElements();
      if (!elements || elements.length === 0) {
        toast({ title: "Canvas is empty", description: "Draw something before exporting." });
        return;
      }
      const appState = excalidrawAPI.getAppState();
      const files = excalidrawAPI.getFiles();

      const svg = await exportToSvg({
        elements,
        appState: {
          ...appState,
          exportWithDarkMode: true,
          exportBackground: true,
        },
        files,
      });

      const svgString = new XMLSerializer().serializeToString(svg);
      const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `collabclass-whiteboard-${Date.now()}.svg`;
      link.click();
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
      toast({ title: "Whiteboard exported as SVG vector!" });
    } catch (err) {
      console.error("Export SVG failed:", err);
      toast({ title: "Export failed", description: "Could not export vector SVG.", variant: "destructive" });
    } finally {
      setIsExporting(false);
    }
  }, [excalidrawAPI, toast]);

  // export json
  const handleExportJSON = useCallback(() => {
    if (!excalidrawAPI) return;

    const elements = excalidrawAPI.getSceneElements();
    const appState = excalidrawAPI.getAppState();

    const dataStr = JSON.stringify({ elements, appState }, null, 2);
    const blob = new Blob([dataStr], { type: "application/json;charset=utf-8" });
    const objectUrl = URL.createObjectURL(blob);

    const linkElement = document.createElement("a");
    linkElement.setAttribute("href", objectUrl);
    linkElement.setAttribute("download", `collabclass-whiteboard-${Date.now()}.json`);
    document.body.appendChild(linkElement);
    linkElement.click();
    linkElement.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    toast({ title: "Whiteboard exported as JSON!" });
  }, [excalidrawAPI, toast]);

  // import json
  const handleImportJSON = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";

    input.onchange = (event: Event) => {
      const target = event.target as HTMLInputElement;
      if (!target?.files?.[0]) return;

      const file = target.files[0];
      const reader = new FileReader();

      reader.onload = (e) => {
        if (!e.target?.result) return;

        try {
          const data = JSON.parse(e.target.result as string);
          const rawElements = Array.isArray(data) ? data : data?.elements;
          if (
            !Array.isArray(rawElements) ||
            !rawElements.every(
              (el) =>
                el &&
                typeof el === "object" &&
                typeof (el as { type?: unknown }).type === "string"
            )
          ) {
            throw new Error("Invalid elements array in whiteboard JSON");
          }
          const elements = rawElements;
          if (excalidrawAPI) {
            const appState =
              !Array.isArray(data) &&
              data?.appState &&
              typeof data.appState === "object" &&
              !Array.isArray(data.appState)
                ? data.appState
                : {};
            isRemoteUpdateRef.current = true;
            if (remoteResetTimeoutRef.current) {
              clearTimeout(remoteResetTimeoutRef.current);
            }
            excalidrawAPI.updateScene({
              elements,
              appState,
            });
            remoteResetTimeoutRef.current = setTimeout(() => {
              isRemoteUpdateRef.current = false;
            }, 0);
            saveToStorage(elements, appState);

            // broadcast import
            if (call) {
              call.sendCustomEvent({
                type: "whiteboard-elements-update",
                elements,
                senderId: user?.id,
                senderName: user?.fullName || user?.firstName || "Peer",
                timestamp: Date.now(),
              }).catch(console.error);
            }

            toast({ title: "Whiteboard imported and synced with peers!" });
          }
        } catch (error) {
          console.error("Error importing whiteboard data:", error);
          toast({
            title: "Import Failed",
            description: "Please check that the JSON file is a valid Excalidraw format.",
            variant: "destructive",
          });
        }
      };

      reader.readAsText(file);
    };

    input.click();
  }, [excalidrawAPI, saveToStorage, call, user, toast]);

  // clear whiteboard
  const handleClear = useCallback(() => {
    if (!excalidrawAPI) return;

    if (
      confirm(
        "Are you sure you want to clear the collaborative whiteboard for everyone in this call?",
      )
    ) {
      excalidrawAPI.updateScene({
        elements: [],
        appState: {},
      });
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
        syncTimeoutRef.current = null;
      }
      if (storageTimeoutRef.current) {
        clearTimeout(storageTimeoutRef.current);
        storageTimeoutRef.current = null;
      }
      hasWarnedPayloadSizeRef.current = false;
      isRemoteUpdateRef.current = true;
      if (remoteResetTimeoutRef.current) {
        clearTimeout(remoteResetTimeoutRef.current);
      }
      remoteResetTimeoutRef.current = setTimeout(() => {
        isRemoteUpdateRef.current = false;
      }, 0);
      localStorage.removeItem(storageKey);

      if (call) {
        call.sendCustomEvent({
          type: "whiteboard-clear",
          senderId: user?.id,
          senderName: user?.fullName || user?.firstName || "Host",
          timestamp: Date.now(),
        }).catch(console.error);
      }

      toast({ title: "Whiteboard Cleared" });
    }
  }, [excalidrawAPI, storageKey, call, user, toast]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#1F1711] text-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#261C15] border-b border-[#3A2B22] shadow-md">
        <div className="flex items-center gap-3">
          <div className="size-8 rounded-xl bg-[#E0672B]/15 border border-[#E0672B]/40 flex items-center justify-center text-[#E0672B]">
            <Sparkles className="size-4 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-white tracking-wide">
                Collaborative Whiteboard
              </h2>
              {/* Real-time Collaboration Status Pill */}
              {call ? (
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-semibold">
                  <span className={`size-1.5 rounded-full inline-block ${isLiveSyncActive ? "bg-[#E0672B] animate-ping" : "bg-emerald-400"}`} />
                  <span>{isLiveSyncActive ? "Syncing..." : "Real-Time Sync Active"}</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[10px] font-mono">
                  <span>Local Canvas</span>
                </div>
              )}
            </div>
            {lastSyncedBy && (
              <p className="text-[11px] text-[#B9A791] font-mono">
                Last updated by <span className="text-white font-bold">{lastSyncedBy}</span>
              </p>
            )}
          </div>
        </div>

        {/* Toolbar Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Import Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleImportJSON}
            className="text-slate-300 hover:text-white hover:bg-white/10 rounded-xl h-9 px-2.5 sm:px-3 text-xs flex items-center gap-1.5 border border-white/5"
            title="Import Excalidraw JSON"
          >
            <Upload className="size-3.5" />
            <span className="hidden sm:inline">Import</span>
          </Button>

          {/* Export Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                disabled={isExporting}
                className="btn-cyber-primary text-xs h-9 px-3 rounded-xl flex items-center gap-1.5 shadow-sm"
                title="Export Whiteboard"
              >
                <Download className="size-3.5" />
                <span>Export</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-[#261C15] border-[#3A2B22] text-white rounded-xl shadow-2xl p-1.5">
              <DropdownMenuLabel className="text-[10px] font-mono uppercase text-[#E0672B] font-bold px-2 py-1">
                Save Lecture Notes
              </DropdownMenuLabel>
              <DropdownMenuItem
                onClick={handleExportPNG}
                className="text-xs flex items-center gap-2 px-2.5 py-2 rounded-lg cursor-pointer hover:bg-[#E0672B]/20 hover:text-[#E0672B] focus:bg-[#E0672B]/20 focus:text-[#E0672B]"
              >
                <FileImage className="size-4 text-emerald-400" />
                <span>Download as PNG Image</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={handleExportSVG}
                className="text-xs flex items-center gap-2 px-2.5 py-2 rounded-lg cursor-pointer hover:bg-[#E0672B]/20 hover:text-[#E0672B] focus:bg-[#E0672B]/20 focus:text-[#E0672B]"
              >
                <FileCode className="size-4 text-[#E0672B]" />
                <span>Download as SVG Vector</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-white/10 my-1" />
              <DropdownMenuItem
                onClick={handleExportJSON}
                className="text-xs flex items-center gap-2 px-2.5 py-2 rounded-lg cursor-pointer hover:bg-[#E0672B]/20 hover:text-[#E0672B] focus:bg-[#E0672B]/20 focus:text-[#E0672B]"
              >
                <Download className="size-4 text-[#E0672B]" />
                <span>Backup Scene (JSON)</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Clear Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl h-9 px-2.5 sm:px-3 text-xs flex items-center gap-1.5 border border-rose-500/20"
            title="Clear canvas for all attendees"
          >
            <Trash2 className="size-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </Button>

          {/* Close Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-slate-400 hover:text-white hover:bg-white/10 rounded-xl size-9 border border-white/5 ml-1"
            title="Close Whiteboard"
          >
            <X className="size-4" />
          </Button>
        </div>
      </div>

      {/* Main Canvas Viewport */}
      <div className="relative flex-1 min-h-0">
        <Excalidraw
          excalidrawAPI={(api: any) => setExcalidrawAPI(api)}
          onChange={handleChange}
          theme="dark"
          initialData={useMemo(() => {
            const saved = loadFromStorage();
            return {
              ...saved,
              appState: {
                viewBackgroundColor: "#1F1711",
                currentItemStrokeColor: "#00e5ff",
                currentItemBackgroundColor: "transparent",
                ...saved.appState,
              },
            };
          }, [loadFromStorage])}
        />
      </div>
    </div>
  );
};

export default Whiteboard;
