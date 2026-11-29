import React from 'react';

export interface SmartToggleProps {
  label?: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
  className?: string;
  id?: string;
}

export const SmartToggle: React.FC<SmartToggleProps> = ({
  label,
  description,
  checked,
  onChange,
  disabled = false,
  size = 'sm',
  className = '',
  id,
}) => {
  const isSm = size === 'sm';
  const trackStyle: React.CSSProperties = {
    width: isSm ? 'var(--ds-toggle-sm-w, 32px)' : 'var(--ds-toggle-md-w, 40px)',
    height: isSm ? 'var(--ds-toggle-sm-h, 18px)' : 'var(--ds-toggle-md-h, 20px)',
  };
  const thumbStyle: React.CSSProperties = {
    width: isSm ? 'var(--ds-toggle-sm-thumb, 14px)' : 'var(--ds-toggle-md-thumb, 16px)',
    height: isSm ? 'var(--ds-toggle-sm-thumb, 14px)' : 'var(--ds-toggle-md-thumb, 16px)',
    transform: isSm
      ? `translateX(var(${checked ? '--ds-toggle-sm-x-on' : '--ds-toggle-sm-x-off'}, ${checked ? '15px' : '2px'}))`
      : `translateX(var(${checked ? '--ds-toggle-md-x-on' : '--ds-toggle-md-x-off'}, ${checked ? '21px' : '2px'}))`,
  };

  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => !disabled && onChange(!checked)}
      className={`group inline-flex items-center justify-between gap-2.5 text-left select-none rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      } ${className}`}
    >
      {(label || description) && (
        <span className="flex flex-col min-w-0">
          {label && (
            <span
              style={{ fontSize: 'var(--ds-toggle-label-text, 12.5px)' }}
              className="font-medium text-slate-700 dark:text-slate-200 group-hover:text-slate-900 dark:group-hover:text-white truncate"
            >
              {label}
            </span>
          )}
          {description && (
            <span
              style={{ fontSize: 'var(--ds-toggle-desc-text, 10.5px)' }}
              className="text-slate-400 dark:text-slate-500 truncate"
            >
              {description}
            </span>
          )}
        </span>
      )}
      <span
        aria-hidden="true"
        style={trackStyle}
        className={`relative inline-flex items-center shrink-0 rounded-full transition-colors duration-200 ${
          checked
            ? 'bg-indigo-600 dark:bg-indigo-500 shadow-inner'
            : 'bg-slate-300 dark:bg-slate-600 group-hover:bg-slate-400 dark:group-hover:bg-slate-500'
        }`}
      >
        <span
          style={thumbStyle}
          className="inline-block rounded-full bg-white shadow-sm transform transition-transform duration-200"
        />
      </span>
    </button>
  );
};
