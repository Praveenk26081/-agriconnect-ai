import React from 'react';

interface SettingsCardProps {
  title?: string;
  description?: string;
  badge?: string;
  icon?: any;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  id?: string;
}

export const SettingsCard: React.FC<SettingsCardProps> = ({
  title,
  description,
  badge,
  icon: Icon,
  children,
  footer,
  className = '',
  id,
}) => {
  return (
    <div
      id={id}
      className={`bg-white rounded-3xl border border-emerald-900/10 shadow-[0_2px_8px_rgba(0,0,0,0.03)] overflow-hidden transition-all duration-200 ${className}`}
    >
      {(title || Icon) && (
        <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/40">
          <div className="flex items-center space-x-2.5">
            {Icon && (
              <div className="w-7 h-7 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </div>
            )}
            <div>
              <h3 className="text-xs sm:text-sm font-black text-[#263238] tracking-tight flex items-center space-x-2">
                <span>{title}</span>
                {badge && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#E8F5E9] text-[#1B5E20]">
                    {badge}
                  </span>
                )}
              </h3>
              {description && (
                <p className="text-[11px] text-[#546E7A] font-medium mt-0.5">{description}</p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="divide-y divide-stone-100">{children}</div>

      {footer && (
        <div className="px-5 py-3 bg-stone-50/70 border-t border-stone-100 text-[11px] text-[#546E7A] font-medium">
          {footer}
        </div>
      )}
    </div>
  );
};
