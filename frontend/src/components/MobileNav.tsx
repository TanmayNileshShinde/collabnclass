import { Link, useLocation } from 'react-router-dom';
import { Sheet, SheetClose, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { sidebarLinks } from '@/constants';
import { cn } from '@/lib/utils';
import { Speech, Menu } from 'lucide-react';

const MobileNav = () => {
  const location = useLocation();

  return (
    <section className="w-full max-w-[264px]">
      <Sheet>
        <SheetTrigger asChild>
          <button
            type="button"
            aria-label="Open mobile navigation"
            className="sm:hidden p-2 rounded-lg dark:bg-[#2A1F18] bg-[#DDD3C4] border dark:border-[#3A2B22] border-[#C8B9A3] dark:text-[#EFE6D2] text-[#1F1711] hover:border-[#E0672B] transition-colors cursor-pointer"
          >
            <Menu className="size-6" />
          </button>
        </SheetTrigger>
        <SheetContent
          side="left"
          className="border-r-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:bg-[#1F1711] bg-[#EFE6D2] dark:text-[#EFE6D2] text-[#1F1711] p-6 transition-colors"
        >
          <Link to="/" className="flex items-center gap-2.5 mb-8">
            <div className="size-10 rounded-lg dark:bg-[#2A1F18] bg-[#DDD3C4] border dark:border-[#3A2B22] border-[#C8B9A3] flex items-center justify-center text-[#E0672B]">
              <Speech className="size-5" />
            </div>
            <div>
              <p
                className="text-lg font-bold tracking-tight dark:text-[#EFE6D2] text-[#1F1711]"
                style={{ fontFamily: "'Silkscreen', 'IBM Plex Mono', monospace" }}
              >
                Collab<span className="text-[#E0672B]">Class</span>
              </p>
              <p className="text-[10px] font-mono tracking-widest dark:text-[#B9A791] text-[#5C4938] uppercase font-semibold">
                Virtual Classroom
              </p>
            </div>
          </Link>

          <div className="flex h-[calc(100vh-120px)] flex-col justify-between overflow-y-auto">
            <section className="flex h-full flex-col gap-2.5">
              {sidebarLinks.map((item) => {
                const isActive =
                  location.pathname === item.route ||
                  location.pathname.startsWith(`${item.route}/`);

                return (
                  <SheetClose asChild key={item.route}>
                    <Link
                      to={item.route}
                      className={cn(
                        'flex items-center gap-3.5 px-4 py-3 rounded-lg w-full transition-all duration-200 text-sm font-mono font-semibold border',
                        isActive
                          ? 'bg-[#E0672B] border-[#E0672B] text-[#EFE6D2] shadow-[2px_2px_0px_#1F1711]'
                          : 'dark:text-[#B9A791] text-[#5C4938] dark:hover:text-[#EFE6D2] hover:text-[#1F1711] dark:hover:bg-[#2A1F18] hover:bg-[#DDD3C4] border-transparent'
                      )}
                    >
                      <img
                        src={item.imgURL}
                        alt={item.label}
                        width={18}
                        height={18}
                        className={cn(
                          'transition-opacity',
                          isActive ? 'brightness-0 invert' : 'opacity-75 dark:invert brightness-0'
                        )}
                      />
                      <span>{item.label}</span>
                    </Link>
                  </SheetClose>
                );
              })}
            </section>
          </div>
        </SheetContent>
      </Sheet>
    </section>
  );
};

export default MobileNav;
