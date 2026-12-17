import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { Menu, X, ChevronLeft, LogOut } from 'lucide-react';
import { useClerk } from '@clerk/clerk-react';
import { sidebarLinks } from '@/constants';
import { cn } from '@/lib/utils';
import { useTheme } from '@/contexts/ThemeContext';

const Sidebar = () => {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { signOut } = useClerk();
  const { theme } = useTheme();

  const handleLogout = async () => {
    await signOut();
  };

  return (
    <>
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        className={cn(
          "fixed top-24 z-50 max-sm:hidden lg:hidden p-3 rounded-lg transition-all duration-200 dark:bg-[#2A1F18] bg-[#EFE6D2] border dark:border-[#3A2B22] border-[#C8B9A3] dark:text-[#EFE6D2] text-[#1F1711]",
          isCollapsed ? "left-24" : "left-[272px]"
        )}
      >
        {isCollapsed ? <Menu size={20} /> : <X size={20} />}
      </button>

      <section
        className={cn(
          "sticky left-0 top-0 flex h-screen flex-shrink-0 flex-col justify-between p-5 pt-28 transition-all duration-300 ease-in-out max-sm:hidden lg:flex relative overflow-hidden dark:bg-[#1F1711] bg-[#EFE6D2] border-r dark:border-[#3A2B22] border-[#C8B9A3]",
          isCollapsed ? "w-20" : "w-64",
          isCollapsed && "max-sm:w-20"
        )}
      >
        <div className="flex flex-1 flex-col gap-2 relative z-10">
          {sidebarLinks.map((item) => {
            const isActive = location.pathname === item.route || location.pathname.startsWith(`${item.route}/`);

            return (
              <Link
                to={item.route}
                key={item.label}
                title={isCollapsed ? item.label : undefined}
                className={cn(
                  'flex gap-3 items-center p-3 rounded-lg justify-start transition-all duration-200 relative overflow-hidden group border',
                  isActive
                    ? 'bg-[#E0672B] border-[#E0672B] shadow-[3px_3px_0px_#1F1711] dark:shadow-[3px_3px_0px_#0E0A07]'
                    : 'border-transparent hover:bg-[#DDD3C4] dark:hover:bg-[#2A1F18] hover:border-[#C8B9A3] dark:hover:border-[#3A2B22]'
                )}
              >
                {isActive && (
                  <div className="absolute left-0 inset-y-2 w-1 rounded-r bg-[#EFE6D2]" />
                )}

                <img
                  src={item.imgURL}
                  alt={item.label}
                  width={20}
                  height={20}
                  className={cn(
                    "transition-all duration-200 relative z-10 flex-shrink-0",
                    isActive
                      ? 'brightness-0 invert'
                      : theme === 'dark'
                        ? 'opacity-75 invert group-hover:opacity-100'
                        : 'opacity-75 brightness-0 group-hover:opacity-100'
                  )}
                />
                {!isCollapsed && (
                  <p
                    className={cn(
                      "text-sm font-mono font-semibold transition-all duration-200 relative z-10",
                      isActive
                        ? 'text-[#EFE6D2]'
                        : 'dark:text-[#B9A791] text-[#5C4938] group-hover:text-[#1F1711] dark:group-hover:text-[#EFE6D2]'
                    )}
                  >
                    {item.label}
                  </p>
                )}
              </Link>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 relative z-10">
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-mono font-semibold transition-all duration-200 cursor-pointer border border-[#B83227]/40 bg-[#B83227]/10 text-[#B83227] dark:text-[#FF8A7A] hover:bg-[#B83227]/20"
          >
            <LogOut size={16} className="shrink-0" />
            {!isCollapsed && <span>Logout</span>}
          </button>

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex p-2.5 rounded-lg transition-all duration-200 items-center justify-center cursor-pointer dark:bg-[#2A1F18] bg-[#DDD3C4] border dark:border-[#3A2B22] border-[#C8B9A3] dark:text-[#B9A791] text-[#5C4938] hover:border-[#E0672B] hover:text-[#E0672B]"
          >
            <ChevronLeft
              size={16}
              className={cn('transition-transform duration-300', isCollapsed ? 'rotate-180' : '')}
            />
          </button>
        </div>
      </section>
    </>
  );
};

export default Sidebar;
