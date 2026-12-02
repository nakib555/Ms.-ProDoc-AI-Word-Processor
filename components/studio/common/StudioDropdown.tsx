import React, { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo, useId } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, Search, X } from 'lucide-react';
import { computeAnchoredPopover } from '../../../utils/viewportPosition';
import { announceSmartMenuOpen, subscribeSmartMenuOpen, collectAncestorMenuIds } from '../../../utils/smartMenuCoordinator';

export interface StudioDropdownItem {
  id: string;
  label: string;
  description?: string;
  icon?: React.ElementType;
  preview?: React.ReactNode;
  shortcut?: string;
  badge?: string;
  active?: boolean;
  danger?: boolean;
  divider?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export interface StudioDropdownProps {
  label?: string;
  icon?: React.ElementType;
  indicatorColor?: string;
  items?: StudioDropdownItem[];
  customContent?: (close: () => void) => React.ReactNode;
  active?: boolean;
  disabled?: boolean;
  title?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  className?: string;
  triggerClassName?: string;
  menuClassName?: string;
  align?: 'left' | 'right';
  variant?: 'ghost' | 'segmented' | 'primary' | 'subtle';
  size?: 'sm' | 'md';
}

export const StudioDropdown: React.FC<StudioDropdownProps> = ({
  label,
  icon: Icon,
  indicatorColor,
  items,
  customContent,
  active = false,
  disabled = false,
  title,
  searchable = false,
  searchPlaceholder = 'Search...',
  className = '',
  triggerClassName = '',
  menuClassName = '',
  align = 'left',
  variant = 'ghost',
  size = 'md',
}) => {
  const reactId = useId();
  const smartMenuId = `studio-dropdown-${reactId}`;
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIdx, setHighlightedIdx] = useState<number>(-1);
  const [coords, setCoords] = useState<{ top: number; left: number; maxHeight: string; placement: 'top' | 'bottom' } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [ownerMenuIds, setOwnerMenuIds] = useState<string[]>([]);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const visibleItems = useMemo(() => {
    if (!items) return [];
    const q = query.trim().toLowerCase();
    if (!searchable || !q) return items;
    return items.filter(
      (item) =>
        !item.divider &&
        (item.label.toLowerCase().includes(q) ||
          (item.description && item.description.toLowerCase().includes(q)))
    );
  }, [items, query, searchable]);

  const actionableIndices = useMemo(
    () =>
      visibleItems
        .map((item, idx) => (!item.divider && !item.disabled ? idx : -1))
        .filter((idx) => idx !== -1),
    [visibleItems]
  );

  const updateCoords = useCallback(() => {
    if (!containerRef.current) return;
    const triggerRect = containerRef.current.getBoundingClientRect();
    const computed = computeAnchoredPopover(triggerRect, menuRef.current, {
      align,
      fallbackHeight: 240,
      idealMaxHeight: 360,
      margin: 8,
      gap: 4,
    });

    setCoords((prev) => {
      if (
        prev &&
        prev.top === computed.top &&
        prev.left === computed.left &&
        prev.maxHeight === computed.maxHeight &&
        prev.placement === computed.placement
      ) {
        return prev;
      }
      return { top: computed.top, left: computed.left, maxHeight: computed.maxHeight, placement: computed.placement };
    });
  }, [align]);

  useLayoutEffect(() => {
    if (isOpen) {
      setOwnerMenuIds(collectAncestorMenuIds(triggerRef.current));
      updateCoords();
      let observer: ResizeObserver | null = null;
      if (menuRef.current && typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(() => requestAnimationFrame(updateCoords));
        observer.observe(menuRef.current);
      }
      window.addEventListener('resize', updateCoords);
      window.visualViewport?.addEventListener('resize', updateCoords);
      window.visualViewport?.addEventListener('scroll', updateCoords);
      return () => {
        observer?.disconnect();
        window.removeEventListener('resize', updateCoords);
        window.visualViewport?.removeEventListener('resize', updateCoords);
        window.visualViewport?.removeEventListener('scroll', updateCoords);
      };
    } else {
      setOwnerMenuIds([]);
      setCoords(null);
      setQuery('');
      setHighlightedIdx(-1);
    }
  }, [isOpen, updateCoords]);

  useEffect(() => {
    if (!isOpen) return;
    const activeIdx = visibleItems.findIndex((i) => i.active && !i.disabled && !i.divider);
    setHighlightedIdx(activeIdx >= 0 ? activeIdx : actionableIndices[0] ?? -1);

    if (searchable) {
      requestAnimationFrame(() => searchInputRef.current?.focus());
    }
    const activeEl = menuRef.current?.querySelector<HTMLElement>('[aria-checked="true"], [data-active="true"]');
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [isOpen, searchable]);

  useEffect(() => {
    const handleClickOutside = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest?.('[data-color-modal-portal="true"]')) return;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        (!menuRef.current || !menuRef.current.contains(target))
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.querySelector('[data-color-modal-portal="true"]')) return;
        setIsOpen(false);
        return;
      }

      if (customContent || actionableIndices.length === 0) return;

      const activeEl = document.activeElement as HTMLElement | null;
      const inSearch = activeEl === searchInputRef.current;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const pos = actionableIndices.indexOf(highlightedIdx);
        const nextIdx = pos >= 0 && pos < actionableIndices.length - 1 ? actionableIndices[pos + 1] : actionableIndices[0];
        setHighlightedIdx(nextIdx);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const pos = actionableIndices.indexOf(highlightedIdx);
        const prevIdx = pos > 0 ? actionableIndices[pos - 1] : actionableIndices[actionableIndices.length - 1];
        setHighlightedIdx(prevIdx);
      } else if (e.key === 'Home' && !inSearch) {
        e.preventDefault();
        setHighlightedIdx(actionableIndices[0]);
      } else if (e.key === 'End' && !inSearch) {
        e.preventDefault();
        setHighlightedIdx(actionableIndices[actionableIndices.length - 1]);
      } else if (e.key === 'Enter' && highlightedIdx >= 0) {
        const chosen = visibleItems[highlightedIdx];
        if (chosen && !chosen.disabled && !chosen.divider) {
          e.preventDefault();
          chosen.onClick?.();
          setIsOpen(false);
        }
      } else if (!inSearch && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const ch = e.key.toLowerCase();
        const match = actionableIndices.find(
          (idx) => idx > highlightedIdx && visibleItems[idx].label.toLowerCase().startsWith(ch)
        ) ?? actionableIndices.find((idx) => visibleItems[idx].label.toLowerCase().startsWith(ch));
        if (match !== undefined) setHighlightedIdx(match);
      }
    };

    const handleReposition = (e?: Event) => {
      if (e?.type === 'scroll' && menuRef.current && menuRef.current.contains(e.target as Node)) {
        return;
      }
      requestAnimationFrame(updateCoords);
    };

    let resizeObserver: ResizeObserver | null = null;
    let unsubCoordinator: (() => void) | null = null;
    if (isOpen) {
      announceSmartMenuOpen(smartMenuId, triggerRef.current);
      unsubCoordinator = subscribeSmartMenuOpen(smartMenuId, () => setIsOpen(false), isOpen);
      document.addEventListener('pointerdown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
      window.addEventListener('resize', handleReposition);
      window.addEventListener('scroll', handleReposition, true);
      if (menuRef.current && typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => handleReposition());
        resizeObserver.observe(menuRef.current);
      }
    }
    return () => {
      unsubCoordinator?.();
      document.removeEventListener('pointerdown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
      resizeObserver?.disconnect();
    };
  }, [isOpen, smartMenuId, updateCoords, customContent, actionableIndices, highlightedIdx, visibleItems]);

  const sizeClasses = size === 'sm'
    ? 'h-7 px-2 text-xs gap-1.5'
    : 'h-8 px-2.5 text-xs font-medium gap-1.5';

  const variantClasses = {
    ghost: (active || isOpen)
      ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100 font-semibold'
      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100',
    segmented: (active || isOpen)
      ? 'bg-white text-indigo-600 dark:bg-slate-800 dark:text-indigo-400 font-semibold shadow-sm'
      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200',
    primary: 'bg-indigo-600 text-white hover:bg-indigo-500 font-medium',
    subtle: 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800',
  }[variant];

  return (
    <div ref={containerRef} className={`relative inline-block text-left flex-shrink-0 ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        onMouseDown={(e) => e.preventDefault()}
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        title={title || label}
        className={`
          inline-flex items-center justify-center rounded-md transition-all duration-150 select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40
          ${sizeClasses}
          ${variantClasses}
          ${disabled ? 'opacity-40 cursor-not-allowed pointer-events-none' : ''}
          ${triggerClassName}
        `}
      >
        {Icon && (
          <span className="relative inline-flex flex-col items-center justify-center flex-shrink-0">
            <Icon size={15} strokeWidth={1.8} className="flex-shrink-0" />
            {indicatorColor && (
              <span
                className="w-3.5 h-[3px] rounded-full mt-[1px] border border-slate-300/60 dark:border-slate-600/60"
                style={{ backgroundColor: indicatorColor }}
              />
            )}
          </span>
        )}
        {label && <span className="whitespace-nowrap tracking-tight truncate">{label}</span>}
        <ChevronDown size={12} className={`opacity-60 transition-transform duration-150 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && createPortal(
        isMobile && customContent ? (
          <div
            className="fixed inset-0 z-[9999] bg-slate-950/45 backdrop-blur-[2px] flex items-end justify-center animate-in fade-in duration-150"
            onClick={() => setIsOpen(false)}
          >
            <div
              ref={menuRef}
              role="dialog"
              aria-modal="true"
              data-smart-menu-id={smartMenuId}
              data-owner-menu-id={ownerMenuIds[0] || undefined}
              aria-label={title || label || 'Options'}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 rounded-t-3xl shadow-2xl max-h-[82dvh] flex flex-col overflow-hidden pb-[calc(8px+env(safe-area-inset-bottom))]"
            >
              <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 mx-auto mt-2.5 mb-1 shrink-0" />
              <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {title || label || 'Options'}
                </span>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close"
                  className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="overflow-y-auto overscroll-contain p-1">
                {customContent(() => setIsOpen(false))}
              </div>
            </div>
          </div>
        ) : (
          <div
            ref={menuRef}
            role="menu"
            data-smart-menu-id={smartMenuId}
            data-owner-menu-id={ownerMenuIds[0] || undefined}
            aria-label={title || label || 'Menu'}
            style={{
              position: 'fixed',
              top: coords ? coords.top : -9999,
              left: coords ? coords.left : -9999,
              maxHeight: coords?.maxHeight ?? '75dvh',
              maxWidth: 'calc(100vw - 16px)',
              visibility: coords ? 'visible' : 'hidden',
              opacity: coords ? 1 : 0,
              transform: coords ? 'scale(1)' : 'scale(0.97)',
              transformOrigin: coords?.placement === 'top' ? 'bottom center' : 'top center',
              pointerEvents: coords ? 'auto' : 'none',
              transition: coords ? 'opacity 100ms ease-out, transform 120ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
              zIndex: 9999,
            }}
            className={`
              min-w-[min(205px,calc(100vw-16px))] overflow-y-auto rounded-lg bg-white dark:bg-slate-900 
              border border-slate-200 dark:border-slate-800 shadow-xl py-1 focus:outline-none
              ${menuClassName}
            `}
          >
            {customContent ? (
              customContent(() => setIsOpen(false))
            ) : (
            <div className="py-1">
              {searchable && (
                <div className="px-2 pb-1.5 mb-1 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus-within:border-indigo-500">
                    <Search size={12} className="text-slate-400 shrink-0" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={query}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        setHighlightedIdx(0);
                      }}
                      placeholder={searchPlaceholder}
                      className="w-full bg-transparent text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none"
                    />
                  </div>
                </div>
              )}

              {visibleItems.length === 0 ? (
                <div className="px-3 py-2 text-xs text-slate-400 text-center">No matching options</div>
              ) : (
                visibleItems.map((item, idx) => {
                  if (item.divider) {
                    return <div key={item.id} className="h-[1px] bg-slate-100 dark:bg-slate-800 my-1" />;
                  }
                  const ItemIcon = item.icon;
                  const isHighlighted = idx === highlightedIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={!!item.active}
                      data-active={item.active ? 'true' : undefined}
                      disabled={item.disabled}
                      onMouseEnter={() => setHighlightedIdx(idx)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        if (!item.disabled) {
                          item.onClick?.();
                          setIsOpen(false);
                        }
                      }}
                      className={`
                        w-full flex items-center justify-between px-3 py-2 sm:py-1.5 text-xs text-left transition-colors
                        ${item.disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
                        ${item.danger
                          ? 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                          : item.active
                          ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold'
                          : isHighlighted
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }
                      `}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {item.preview ? item.preview : ItemIcon && <ItemIcon size={14} className="opacity-75 flex-shrink-0" />}
                        <div className="min-w-0">
                          <div className="truncate">{item.label}</div>
                          {item.description && (
                            <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{item.description}</div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-3 shrink-0">
                        {item.shortcut && (
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                            {item.shortcut}
                          </span>
                        )}
                        {item.badge && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-medium">
                            {item.badge}
                          </span>
                        )}
                        {item.active && <Check size={12} className="text-indigo-600 dark:text-indigo-400" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}
          </div>
        ),
        document.body
      )}
    </div>
  );
};
