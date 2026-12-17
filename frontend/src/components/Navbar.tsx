import { Link } from "react-router-dom";
import { SignedIn, UserButton } from "@clerk/clerk-react";
import { Speech, Sun, Moon } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import MobileNav from "./MobileNav";

const Navbar = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <nav
      className="flex-between fixed z-50 w-full px-4 sm:px-6 py-3.5 lg:px-10 backdrop-blur-md transition-all duration-300 dark:bg-[#1F1711]/95 bg-[#EFE6D2]/95 border-b dark:border-[#3A2B22] border-[#C8B9A3] overflow-hidden"
    >
      <Link to="/" className="flex items-center gap-3 group">
        <div className="relative flex items-center justify-center w-9 h-9 rounded-lg border dark:border-[#3A2B22] border-[#C8B9A3] dark:bg-[#2A1F18] bg-[#DDD3C4]">
          <Speech color={theme === 'dark' ? "#EFE6D2" : "#1F1711"} className="w-5 h-5" />
        </div>

        <div className="flex flex-col justify-center max-sm:hidden">
          <div
            className="text-[1.25rem] font-bold tracking-[-0.02em] leading-[1.3] transition-all duration-300 group-hover:tracking-[0.01em]"
            style={{ fontFamily: "'Silkscreen', 'IBM Plex Mono', monospace" }}
          >
            <span className="dark:text-[#EFE6D2] text-[#1F1711]">Collab</span>
            <span className="text-[#E0672B]">Class</span>
          </div>
          <p className="font-mono text-[0.56rem] font-semibold tracking-[0.2em] uppercase leading-none mt-0.5 dark:text-[#B9A791] text-[#6B5744] group-hover:text-[#E0672B] transition-colors">
            Live · Learn · Connect
          </p>
          <div className="h-[2px] w-0 group-hover:w-full mt-[3px] bg-[#E0672B] transition-all duration-300" />
        </div>
      </Link>

      <div className="flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          className="relative flex items-center justify-center w-11 h-11 rounded-lg shrink-0 transition-all duration-200 group cursor-pointer focus:outline-none dark:bg-[#2A1F18] bg-[#DDD3C4] border dark:border-[#3A2B22] border-[#C8B9A3] hover:border-[#E0672B] dark:hover:border-[#E0672B]"
        >
          {theme === "dark" ? (
            <Sun className="w-5 h-5 text-[#F1C453] transition-transform duration-300 group-hover:rotate-45 group-hover:scale-110" />
          ) : (
            <Moon className="w-5 h-5 text-[#1F1711] transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
          )}
        </button>

        <SignedIn>
          <div
            className="w-11 h-11 rounded-lg shrink-0 flex items-center justify-center transition-all duration-200 dark:bg-[#2A1F18] bg-[#DDD3C4] border dark:border-[#3A2B22] border-[#C8B9A3] hover:border-[#E0672B] dark:hover:border-[#E0672B]"
          >
            <UserButton
              afterSignOutUrl="/landing"
              appearance={{
                elements: {
                  avatarBox: "w-8 h-8 ring-2 ring-[#E0672B]/50 transition-all duration-200 hover:ring-[#E0672B]",
                  userButtonPopoverCard: theme === 'dark'
                    ? "!bg-[#261C15] !border !border-[#3A2B22] !rounded-xl !shadow-[0_16px_40px_rgba(0,0,0,0.6)] !text-[#EFE6D2] overflow-hidden"
                    : "!bg-[#EFE6D2] !border !border-[#C8B9A3] !rounded-xl !shadow-[0_16px_35px_rgba(31,23,17,0.16)] !text-[#1F1711] overflow-hidden",
                  userButtonPopoverMain: "!bg-transparent !p-2",
                  userPreview: theme === 'dark'
                    ? "!p-3 !mb-2 !rounded-lg !bg-[#1F1711] !border !border-[#3A2B22]"
                    : "!p-3 !mb-2 !rounded-lg !bg-[#DDD3C4] !border !border-[#C8B9A3]",
                  userPreviewAvatarBox: "!w-10 !h-10 !rounded-lg !ring-2 !ring-[#E0672B]/50",
                  userPreviewMainIdentifier: "!font-bold !text-sm " + (theme === 'dark' ? "!text-[#EFE6D2]" : "!text-[#1F1711]"),
                  userPreviewSecondaryIdentifier: "!text-xs " + (theme === 'dark' ? "!text-[#B9A791]" : "!text-[#5C4938]"),
                  userButtonPopoverActions: "!space-y-1 !p-1",
                  userButtonPopoverActionButton: theme === 'dark'
                    ? "!rounded-lg !px-3 !py-2.5 !text-[#EFE6D2] hover:!text-[#E0672B] hover:!bg-[#3A2B22]/60 !transition-all"
                    : "!rounded-lg !px-3 !py-2.5 !text-[#1F1711] hover:!text-[#E0672B] hover:!bg-[#DDD3C4] !transition-all",
                  userButtonPopoverActionButtonIcon: "!text-[#E0672B]",
                  userButtonPopoverActionButtonText: "!text-xs !font-medium",
                  userButtonPopoverFooter: theme === 'dark'
                    ? "!border-t !border-[#3A2B22] !bg-[#1F1711] !py-2.5 !px-3 !text-[#B9A791]"
                    : "!border-t !border-[#C8B9A3] !bg-[#DDD3C4] !py-2.5 !px-3 !text-[#5C4938]",
                }
              }}
            />
          </div>
        </SignedIn>

        <MobileNav />
      </div>
    </nav>
  );
};

export default Navbar;
