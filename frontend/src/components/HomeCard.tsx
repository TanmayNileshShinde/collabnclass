import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface HomeCardProps {
  className?: string;
  img: string;
  title: string;
  description: string;
  badge?: string;
  accent?: 'cyan' | 'blue' | 'amber' | 'purple';
  handleClick?: () => void;
}

const accentConfigs = {
  cyan: {
    border: 'dark:border-[#3A2B22] border-[#C8B9A3] hover:border-[#E0672B] dark:hover:border-[#E0672B]',
    glow: 'hover:shadow-[4px_4px_0px_#E0672B]',
    iconBg: 'bg-[#E0672B]/15 border-[#E0672B]/40',
    tagColor: 'text-[#E0672B]',
    arrowColor: 'border-[#E0672B]/40 text-[#E0672B] group-hover:bg-[#E0672B] group-hover:text-[#EFE6D2]',
    topSweep: '#E0672B',
    orbBg: 'bg-[#E0672B]/15',
  },
  blue: {
    border: 'dark:border-[#3A2B22] border-[#C8B9A3] hover:border-[#245C52] dark:hover:border-[#4EA697]',
    glow: 'hover:shadow-[4px_4px_0px_#245C52]',
    iconBg: 'bg-[#245C52]/15 border-[#245C52]/40',
    tagColor: 'dark:text-[#6EC6B7] text-[#245C52]',
    arrowColor: 'border-[#245C52]/40 dark:text-[#6EC6B7] text-[#245C52] group-hover:bg-[#245C52] group-hover:text-[#EFE6D2]',
    topSweep: '#245C52',
    orbBg: 'bg-[#245C52]/15',
  },
  amber: {
    border: 'dark:border-[#3A2B22] border-[#C8B9A3] hover:border-[#D99B26] dark:hover:border-[#D99B26]',
    glow: 'hover:shadow-[4px_4px_0px_#D99B26]',
    iconBg: 'bg-[#D99B26]/15 border-[#D99B26]/40',
    tagColor: 'dark:text-[#F1C453] text-[#B2770B]',
    arrowColor: 'border-[#D99B26]/40 dark:text-[#F1C453] text-[#B2770B] group-hover:bg-[#D99B26] group-hover:text-[#1F1711]',
    topSweep: '#D99B26',
    orbBg: 'bg-[#D99B26]/15',
  },
  purple: {
    border: 'dark:border-[#3A2B22] border-[#C8B9A3] hover:border-[#8B5E3C] dark:hover:border-[#C28D64]',
    glow: 'hover:shadow-[4px_4px_0px_#8B5E3C]',
    iconBg: 'bg-[#8B5E3C]/15 border-[#8B5E3C]/40',
    tagColor: 'dark:text-[#D5A783] text-[#8B5E3C]',
    arrowColor: 'border-[#8B5E3C]/40 dark:text-[#D5A783] text-[#8B5E3C] group-hover:bg-[#8B5E3C] group-hover:text-[#EFE6D2]',
    topSweep: '#8B5E3C',
    orbBg: 'bg-[#8B5E3C]/15',
  },
};

const HomeCard = ({
  className,
  img,
  title,
  description,
  badge,
  accent = 'cyan',
  handleClick,
}: HomeCardProps) => {
  const config = accentConfigs[accent] || accentConfigs.cyan;

  return (
    <section
      className={cn(
        'p-6 sm:p-7 flex flex-col justify-between w-full min-h-[220px] sm:min-h-[235px] rounded-xl cursor-pointer group relative overflow-hidden transition-all duration-200',
        'dark:bg-[#261C15]/95 bg-[#EFE6D2] border-2',
        'hover:-translate-y-1 active:translate-y-0',
        config.border,
        config.glow,
        className
      )}
      onClick={handleClick}
    >
      {/* Top edge accent bar */}
      <div
        className="absolute inset-x-0 top-0 h-[3px] pointer-events-none transition-opacity duration-300 group-hover:opacity-100 opacity-75"
        style={{ background: config.topSweep }}
      />

      {/* Ambient corner wash */}
      <div
        className={cn(
          'absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none',
          config.orbBg
        )}
      />

      {/* Top row: Icon + Action Arrow */}
      <div className="flex items-center justify-between relative z-10 w-full">
        <div
          className={cn(
            'w-[50px] h-[50px] rounded-lg flex items-center justify-center border transition-all duration-200 group-hover:scale-105 flex-shrink-0',
            config.iconBg
          )}
        >
          <img
            src={img}
            alt="card-icon"
            width={22}
            height={22}
            className="brightness-0 dark:invert opacity-85 dark:opacity-95"
          />
        </div>

        <div
          className={cn(
            'size-9 rounded-lg border flex items-center justify-center opacity-85 group-hover:opacity-100 transition-all duration-200',
            config.arrowColor
          )}
        >
          <ArrowUpRight className="size-4" />
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col gap-1.5 relative z-10 mt-6">
        {badge && (
          <span
            className={cn(
              'text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-widest block leading-none',
              config.tagColor
            )}
          >
            {badge}
          </span>
        )}
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight dark:text-[#EFE6D2] text-[#1F1711] group-hover:text-[#E0672B] dark:group-hover:text-[#E0672B] transition-colors duration-200 font-mono">
          {title}
        </h2>
        <p className="text-xs sm:text-sm font-medium dark:text-[#B9A791] text-[#5C4938] transition-colors duration-200 line-clamp-2 leading-relaxed">
          {description}
        </p>
      </div>
    </section>
  );
};

export default HomeCard;
