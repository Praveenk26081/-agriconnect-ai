import React from 'react';
import { ChevronRight } from 'lucide-react';

interface SettingsRowProps {
  icon?: any;
  iconBg?: string;
  iconColor?: string;
  title: string;
  subtitle?: string;
  badge?: string;
  badgeColor?: string;
  value?: string | React.ReactNode;
  onClick?: () => void;
  rightElement?: React.ReactNode;
  showChevron?: boolean;
  destructive?: boolean;
}

export const SettingsRow: React.FC<SettingsRowProps> = ({
  icon: Icon,
  iconBg = 'bg-[#E8F5E9]',
  iconColor = 'text-[#2E7D32]',
  title,
  subtitle,
  badge,
  badgeColor = 'bg-[#E8F5E9] text-[#1B5E20]',
  value,
  onClick,
  rightElement,
  showChevron = true,
  destructive = false,
}) => {
  const isClickable = Boolean(onClick);

  return (
    <div
      onClick={onClick}
      className={`px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 transition-colors ${
        isClickable ? 'cursor-pointer hover:bg-stone-50/80 active:bg-stone-100' : ''
      }`}
    >
      <div className="flex items-center space-x-3.5 min-w-0 flex-1">
        {Icon && (
          <div
            className={`w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-xs ${
              destructive ? 'bg-rose-50 text-[#C62828]' : `${iconBg} ${iconColor}`
            }`}
          >
            <Icon className="w-4 h-4" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center space-x-2">
            <span
              className={`text-xs sm:text-sm font-bold tracking-tight truncate ${
                destructive ? 'text-[#C62828]' : 'text-[#263238]'
              }`}
            >
              {title}
            </span>
            {badge && (
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${badgeColor}`}>
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-[11px] text-[#546E7A] mt-0.5 leading-snug line-clamp-1 font-medium">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center space-x-2 flex-shrink-0">
        {value && typeof value === 'string' ? (
          <span className="text-xs font-semibold text-[#546E7A] truncate max-w-[140px] sm:max-w-xs">{value}</span>
        ) : (
          value
        )}

        {rightElement}

        {showChevron && isClickable && !rightElement && (
          <ChevronRight className="w-4 h-4 text-stone-400 flex-shrink-0" />
        )}
      </div>
    </div>
  );
};
