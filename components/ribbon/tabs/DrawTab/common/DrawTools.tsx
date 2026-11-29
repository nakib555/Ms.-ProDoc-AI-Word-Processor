
import React from 'react';
import { ChevronDown } from 'lucide-react';
import { useDrawTab } from '../DrawTabContext';

interface DropdownButtonProps {
  id: string;
  icon: any;
  label: string;
  hasArrow?: boolean;
}

export const DropdownRibbonButton: React.FC<DropdownButtonProps> = ({ 
  id, icon: Icon, label, hasArrow = true 
}) => {
  const { activeMenu, toggleMenu, registerTrigger } = useDrawTab();

  return (
    <button
      ref={(el) => registerTrigger(id, el)}
      type="button"
      aria-haspopup="menu"
      aria-expanded={activeMenu === id}
      className={`flex flex-col items-center justify-center px-1.5 sm:px-2 py-1 min-w-[52px] sm:min-w-[60px] lg:min-w-[68px] h-full rounded-lg transition-all duration-200 group relative text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/60 flex-shrink-0 ${activeMenu === id ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 ring-1 ring-blue-300 dark:ring-blue-700' : ''}`}
      onClick={(e) => { e.stopPropagation(); toggleMenu(id); }}
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="p-1 sm:p-1.5 rounded-md transition-all mb-0.5 sm:mb-1">
          <Icon className={`w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 ${activeMenu === id ? 'text-blue-600 dark:text-blue-300' : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200'}`} strokeWidth={1.5} />
      </div>
      <div className="flex items-center justify-center w-full px-0.5">
          <span className="text-[10px] sm:text-[11px] lg:text-xs font-medium leading-tight text-center text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white whitespace-nowrap">{label}</span>
          {hasArrow && <ChevronDown size={12} className={`ml-0.5 text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300 shrink-0 transition-transform duration-150 ${activeMenu === id ? 'rotate-180 text-blue-600 dark:text-blue-300' : ''}`} />}
      </div>
    </button>
  );
};
