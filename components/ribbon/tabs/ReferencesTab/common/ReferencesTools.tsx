
import React from 'react';
import { ChevronDown } from 'lucide-react';
import { useReferencesTab } from '../ReferencesTabContext';

export const SmallRibbonButton: React.FC<{ 
  icon: any, 
  label: string, 
  onClick: () => void, 
  className?: string,
  hasArrow?: boolean,
  disabled?: boolean,
  active?: boolean
}> = React.memo(({ icon: Icon, label, onClick, className, hasArrow, disabled, active }) => (
  <button 
    type="button"
    onClick={onClick}
    onMouseDown={(e) => e.preventDefault()}
    disabled={disabled}
    aria-haspopup={hasArrow ? 'menu' : undefined}
    aria-expanded={hasArrow && active !== undefined ? active : undefined}
    className={`flex items-center w-full px-1.5 sm:px-2 py-[1px] text-left rounded-sm group transition-colors ${active ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 ring-1 ring-blue-300 dark:ring-blue-700' : 'hover:bg-slate-100 dark:hover:bg-slate-700/60'} ${className || ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    title={label}
  >
    <Icon className={`w-3.5 h-3.5 lg:w-4 lg:h-4 ${active ? 'text-blue-600 dark:text-blue-300' : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200'} mr-1.5 sm:mr-2 shrink-0`} />
    <span className={`text-[10px] sm:text-[11px] lg:text-xs font-medium ${active ? 'text-blue-700 dark:text-blue-200 font-semibold' : 'text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white'} truncate leading-tight flex-1`}>{label}</span>
    {hasArrow && <ChevronDown size={8} className={`shrink-0 ml-1 transition-transform duration-150 ${active ? 'rotate-180 text-blue-600 dark:text-blue-300' : 'text-slate-400 group-hover:text-slate-600'}`} />}
  </button>
));

interface DropdownButtonProps {
  id: string;
  icon: any;
  label: string;
  hasArrow?: boolean;
}

export const DropdownRibbonButton: React.FC<DropdownButtonProps> = React.memo(({ 
  id, icon: Icon, label, hasArrow = true 
}) => {
  const { activeMenu, toggleMenu, registerTrigger } = useReferencesTab();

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
      <div className="p-1 sm:p-1.5 rounded-md group-hover:bg-white dark:group-hover:bg-slate-700 group-hover:shadow-sm transition-all mb-0.5 sm:mb-1">
          <Icon className={`w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 ${activeMenu === id ? 'text-blue-600 dark:text-blue-300' : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200'}`} strokeWidth={1.5} />
      </div>
      <div className="flex items-center justify-center w-full px-0.5">
          <span className="text-[10px] sm:text-[11px] lg:text-xs font-medium leading-tight text-center text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white whitespace-nowrap">{label}</span>
          {hasArrow && <ChevronDown size={12} className={`ml-0.5 text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300 shrink-0 transition-transform duration-150 ${activeMenu === id ? 'rotate-180 text-blue-600 dark:text-blue-300' : ''}`} />}
      </div>
    </button>
  );
});
