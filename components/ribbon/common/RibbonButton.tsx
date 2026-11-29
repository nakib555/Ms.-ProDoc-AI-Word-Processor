import React from 'react';
import { ChevronDown } from 'lucide-react';

interface RibbonButtonProps {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  className?: string;
  iconClassName?: string;
  title?: string;
  command?: string;
  hasArrow?: boolean;
  disabled?: boolean;
  active?: boolean;
  expanded?: boolean;
}

export const RibbonButton: React.FC<RibbonButtonProps> = React.memo(({
  icon: Icon,
  label,
  onClick,
  className,
  iconClassName,
  title,
  hasArrow,
  disabled,
  active,
  expanded
}) => {
  const isHighlighted = Boolean(active ?? expanded);
  return (
    <button
      type="button"
      style={{
        minWidth: 'var(--ds-ribbon-btn-min-w, 70px)',
        height: 'var(--ds-ribbon-btn-h, 82px)',
        paddingLeft: 'var(--ds-ribbon-btn-px, 10px)',
        paddingRight: 'var(--ds-ribbon-btn-px, 10px)',
        paddingTop: 'var(--ds-ribbon-btn-py, 6px)',
        paddingBottom: 'var(--ds-ribbon-btn-py, 6px)',
      }}
      className={`flex flex-col items-center justify-center rounded-lg transition-all duration-150 group relative flex-shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 ${className || ''} ${
        disabled
          ? 'opacity-40 cursor-not-allowed text-slate-700 dark:text-slate-200'
          : isHighlighted
          ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 ring-1 ring-blue-300 dark:ring-blue-700 shadow-xs'
          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 hover:text-slate-900 dark:hover:text-white active:bg-slate-200 dark:active:bg-slate-700'
      }`}
      onClick={disabled ? undefined : onClick}
      onMouseDown={(e) => e.preventDefault()}
      title={title || label}
      aria-pressed={active !== undefined ? active : undefined}
      aria-haspopup={hasArrow ? 'menu' : undefined}
      aria-expanded={expanded !== undefined ? expanded : undefined}
      disabled={disabled}
    >
      <div
        style={{ padding: 'var(--ds-ribbon-btn-icon-pad, 6px)' }}
        className={`rounded-md transition-all mb-0.5 sm:mb-1 ${disabled ? '' : 'group-active:scale-95'}`}
      >
        <Icon
          style={{
            width: 'var(--ds-ribbon-btn-icon, 22px)',
            height: 'var(--ds-ribbon-btn-icon, 22px)',
          }}
          className={`transition-colors ${iconClassName || (isHighlighted ? 'text-blue-600 dark:text-blue-300' : 'text-slate-600 dark:text-slate-300')} ${disabled ? '' : 'group-hover:text-slate-900 dark:group-hover:text-white'}`}
          strokeWidth={1.65}
        />
      </div>
      <div className="flex items-center justify-center w-full gap-0.5 px-0.5">
        <span
          style={{ fontSize: 'var(--ds-ribbon-btn-text, 12px)' }}
          className={`font-medium leading-tight text-center whitespace-nowrap ${disabled ? '' : 'group-hover:text-slate-900 dark:group-hover:text-white'}`}
        >
          {label}
        </span>
        {hasArrow && (
          <ChevronDown
            style={{
              width: 'var(--ds-ribbon-btn-arrow, 11px)',
              height: 'var(--ds-ribbon-btn-arrow, 11px)',
            }}
            className={`opacity-75 shrink-0 transition-transform duration-150 ${isHighlighted ? 'rotate-180 text-blue-600 dark:text-blue-300' : ''} ${disabled ? '' : 'group-hover:text-slate-900 dark:group-hover:text-white'}`}
          />
        )}
      </div>
    </button>
  );
});
