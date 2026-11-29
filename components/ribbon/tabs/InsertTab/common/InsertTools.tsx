
import React from 'react';
import { ChevronDown } from 'lucide-react';
import { useInsertTab } from '../InsertTabContext';

interface DropdownButtonProps {
  id: string;
  icon: any;
  label: string;
  disabled?: boolean;
  hasArrow?: boolean;
  variant?: 'large' | 'small';
  iconClassName?: string;
}

export const DropdownButton: React.FC<DropdownButtonProps> = React.memo(({ 
  id, icon: Icon, label, disabled = false, hasArrow = true, variant = 'large', iconClassName
}) => {
   const { activeMenu, toggleMenu, registerTrigger } = useInsertTab();

    if (variant === 'small') {
      return (
        <div 
            ref={(el) => registerTrigger(id, el)}
            className={`relative w-full ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
            <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={activeMenu === id}
                disabled={disabled}
                onClick={(e) => { e.stopPropagation(); if (!disabled) toggleMenu(id); }}
                onMouseDown={(e) => e.preventDefault()}
                className={`flex items-center w-full px-1.5 sm:px-2 py-[1px] text-left hover:bg-slate-100 dark:hover:bg-slate-700/60 rounded-sm group transition-colors ${activeMenu === id ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 ring-1 ring-blue-300 dark:ring-blue-700' : ''}`}
            >
                <Icon className={`w-3.5 h-3.5 lg:w-4 lg:h-4 mr-1.5 sm:mr-2 shrink-0 ${iconClassName || ''} ${activeMenu === id ? 'text-blue-600 dark:text-blue-300' : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200'}`} />
                <span className={`text-[10px] sm:text-[11px] lg:text-xs font-medium truncate flex-1 leading-tight ${activeMenu === id ? 'text-blue-700 dark:text-blue-200 font-semibold' : 'text-slate-600 dark:text-slate-300 group-hover:text-slate-800 dark:group-hover:text-slate-100'}`}>{label}</span>
                {hasArrow && <ChevronDown size={10} className={`ml-1 ${activeMenu === id ? 'rotate-180 text-blue-600 dark:text-blue-300' : 'text-slate-400'} transition-transform duration-150`} />}
            </button>
        </div>
      );
   }

   return (
      <div 
          ref={(el) => registerTrigger(id, el)}
          className={`relative h-full ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
          <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={activeMenu === id}
              disabled={disabled}
              onClick={(e) => { e.stopPropagation(); if (!disabled) toggleMenu(id); }}
              onMouseDown={(e) => e.preventDefault()}
              className={`flex flex-col items-center justify-center px-1.5 sm:px-2 py-1 min-w-[52px] sm:min-w-[60px] lg:min-w-[68px] h-full rounded-lg transition-all duration-200 group relative text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/60 ${activeMenu === id ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 shadow-xs ring-1 ring-blue-300 dark:ring-blue-700' : ''}`}
          >
              <div className="p-1 sm:p-1.5 rounded-md transition-all mb-0.5 sm:mb-1">
                  <Icon className={`w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 ${iconClassName || 'text-slate-500 dark:text-slate-400'} ${activeMenu === id ? 'text-blue-600 dark:text-blue-300' : 'group-hover:text-slate-700 dark:group-hover:text-slate-200'}`} strokeWidth={1.5} />
              </div>
              <div className="flex items-center justify-center w-full px-0.5">
                  <span className="text-[10px] sm:text-[11px] lg:text-xs font-medium leading-tight text-center group-hover:text-slate-900 dark:group-hover:text-slate-100 whitespace-nowrap">{label}</span>
                  {hasArrow && <ChevronDown size={12} className={`ml-0.5 ${activeMenu === id ? 'rotate-180 text-blue-600 dark:text-blue-300' : 'text-slate-400 group-hover:text-slate-600'} transition-transform duration-150 shrink-0`} />}
              </div>
          </button>
      </div>
   );
});

export const SmallRibbonButton: React.FC<{ icon: any, label: string, onClick: () => void, className?: string, iconClassName?: string }> = React.memo(({ icon: Icon, label, onClick, className, iconClassName }) => (
  <button 
    type="button"
    onClick={onClick}
    onMouseDown={(e) => e.preventDefault()}
    className={`flex items-center w-full px-1.5 sm:px-2 py-[1px] text-left hover:bg-slate-100 dark:hover:bg-slate-700/60 rounded-sm group transition-colors ${className || ''}`}
    title={label}
  >
    <Icon className={`w-3.5 h-3.5 lg:w-4 lg:h-4 ${iconClassName || 'text-slate-500 dark:text-slate-400'} group-hover:text-slate-700 dark:group-hover:text-slate-200 mr-1.5 sm:mr-2 shrink-0`} />
    <span className="text-[10px] sm:text-[11px] lg:text-xs font-medium text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white truncate leading-tight">{label}</span>
  </button>
));
