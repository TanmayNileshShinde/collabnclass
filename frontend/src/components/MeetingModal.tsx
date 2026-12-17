import { ReactNode } from "react";
import { Dialog, DialogContent } from "./ui/dialog";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

interface MeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  className?: string;
  children?: ReactNode;
  handleClick?: () => void;
  buttonText?: string;
  instantMeeting?: boolean;
  image?: string;
  buttonClassName?: string;
  buttonIcon?: string;
  isLoading?: boolean;
}

const MeetingModal = ({
  isOpen,
  onClose,
  title,
  className,
  children,
  handleClick,
  buttonText,
  image,
  buttonIcon,
  isLoading = false,
}: MeetingModalProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="flex w-full max-w-[540px] flex-col gap-6 px-7 py-8 outline-none rounded-2xl border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:bg-[#261C15] bg-[#EFE6D2] dark:text-[#EFE6D2] text-[#1F1711] shadow-[6px_6px_0px_#1F1711] dark:shadow-[6px_6px_0px_#0E0A07]"
      >
        <div className="absolute inset-x-0 top-0 h-[3px] bg-[#E0672B] rounded-t-xl" />

        <div className="flex flex-col gap-6 relative z-10">
          {image && (
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-xl bg-[#E0672B]/15 border-2 border-[#E0672B] flex items-center justify-center">
                <img src={image} alt="checked" width={40} height={40} />
              </div>
            </div>
          )}

          <h1
            className={cn("text-2xl sm:text-3xl font-bold leading-tight tracking-tight dark:text-[#EFE6D2] text-[#1F1711]", className)}
            style={{ fontFamily: "'Silkscreen', 'IBM Plex Mono', monospace" }}
          >
            {title}
          </h1>

          {children}

          <Button
            onClick={handleClick}
            disabled={isLoading}
            className="font-mono font-bold uppercase tracking-wider px-6 py-3.5 text-sm rounded-xl transition-all duration-200 bg-[#E0672B] hover:bg-[#c8561f] text-[#EFE6D2] border-2 border-[#1F1711] shadow-[3px_3px_0px_#1F1711] active:translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            <span className="flex items-center justify-center gap-2">
              {buttonIcon && (
                <img
                  src={buttonIcon}
                  alt="button icon"
                  width={16}
                  height={16}
                  style={{ filter: "brightness(0) invert(1)" }}
                />
              )}
              {buttonText || "Schedule Meeting"}
            </span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MeetingModal;
