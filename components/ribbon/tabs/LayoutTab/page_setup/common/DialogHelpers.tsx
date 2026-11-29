import React, { useState, useRef, useEffect, useLayoutEffect, useId } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check } from 'lucide-react';
import { PageConfig, ApplyToType, MeasurementUnit } from '../../../../../../types';
import { formatUnitNumber, unitToInches, getUnitSuffix } from '../../../../../../utils/measurement';
import { computeAnchoredPopover } from '../../../../../../utils/viewportPosition';
import { announceSmartMenuOpen, subscribeSmartMenuOpen, collectAncestorMenuIds } from '../../../../../../utils/smartMenuCoordinator';

export const CompactInput = ({ label, value, onChange, suffix = '"' }: any) => (
    <div className="flex items-center justify-between bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 px-3 py-2 focus-within:border-blue-500 dark:focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all group shadow-sm">
        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide group-focus-within:text-blue-600 dark:group-focus-within:text-blue-400 transition-colors">{label}</span>
        <div className="flex items-center gap-1">
            <input 
                type="number" 
                step="0.1"
                className="w-14 text-right bg-transparent text-xs font-semibold font-mono tabular-nums text-slate-700 dark:text-slate-200 outline-none p-0"
                value={value}
                onChange={onChange}
                onFocus={(e) => e.target.select()}
                onBlur={(e) => { 
                    const val = parseFloat(e.target.value);
                    if (isNaN(val) || val < 0) onChange({target: {value: '0'}});
                }}
            />
            <span className="text-[10px] text-slate-400 font-medium">{suffix}</span>
        </div>
    </div>
);

interface CompactUnitInputProps {
    label: string;
    inchesValue: number;
    unit: MeasurementUnit;
    onChangeInches: (nextInches: number) => void;
    minInches?: number;
    maxInches?: number;
}

export const CompactUnitInput: React.FC<CompactUnitInputProps> = ({
    label,
    inchesValue,
    unit,
    onChangeInches,
    minInches = 0,
    maxInches = 50,
}) => {
    const formatted = formatUnitNumber(inchesValue, unit);
    const [draft, setDraft] = useState<string>(String(formatted));

    useEffect(() => {
        setDraft(String(formatted));
    }, [formatted, unit]);

    const step = unit === 'mm' ? 1 : unit === 'cm' ? 0.1 : 0.05;

    const commitValue = (rawStr: string) => {
        const parsed = parseFloat(rawStr);
        if (isNaN(parsed)) {
            setDraft(String(formatted));
            return;
        }
        const rawInches = unitToInches(Math.max(0, parsed), unit);
        const clamped = Math.max(minInches, Math.min(maxInches, rawInches));
        onChangeInches(Math.round(clamped * 1000) / 1000);
    };

    return (
        <div className="flex items-center justify-between bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 px-3 py-2 focus-within:border-blue-500 dark:focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all group shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide group-focus-within:text-blue-600 dark:group-focus-within:text-blue-400 transition-colors">{label}</span>
            <div className="flex items-center gap-1">
                <input
                    type="number"
                    step={step}
                    min={0}
                    className="w-14 text-right bg-transparent text-xs font-semibold font-mono tabular-nums text-slate-700 dark:text-slate-200 outline-none p-0"
                    value={draft}
                    onChange={(e) => {
                        setDraft(e.target.value);
                        const parsed = parseFloat(e.target.value);
                        if (!isNaN(parsed) && parsed >= 0) {
                            const nextIn = Math.max(minInches, Math.min(maxInches, unitToInches(parsed, unit)));
                            onChangeInches(Math.round(nextIn * 1000) / 1000);
                        }
                    }}
                    onFocus={(e) => e.target.select()}
                    onBlur={(e) => commitValue(e.target.value)}
                />
                <span className="text-[10px] text-slate-400 font-medium">{getUnitSuffix(unit)}</span>
            </div>
        </div>
    );
};

export const CompactSelect = ({ label, value, onChange, options, disabled = false }: any) => {
    const uid = useId();
    const menuId = `compact-select-${uid}`;
    const [isOpen, setIsOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
    const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
    const [animateClass, setAnimateClass] = useState('');
    const buttonRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const [ownerMenuIds, setOwnerMenuIds] = useState<string[]>([]);

    const updateLayout = React.useCallback(() => {
        if (buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            const computed = computeAnchoredPopover(rect, menuRef.current, {
                preferredWidth: Math.max(120, rect.width),
                fallbackHeight: Math.min(280, options.length * 32 + 10),
                idealMaxHeight: 280,
                margin: 8,
                gap: 4,
            });
            setDropdownStyle({
                top: computed.top,
                left: computed.left,
                width: computed.width ?? rect.width,
                maxWidth: computed.maxWidth,
                maxHeight: computed.maxHeight,
            });
            setAnimateClass(
                computed.placement === 'top'
                    ? 'slide-in-from-bottom-1 origin-bottom'
                    : 'slide-in-from-top-1 origin-top'
            );
        }
    }, [options.length]);

    const toggleOpen = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (disabled) return;
        setIsOpen((prev) => !prev);
    };

    useLayoutEffect(() => {
        if (!isOpen) {
            setOwnerMenuIds([]);
            return;
        }
        setOwnerMenuIds(collectAncestorMenuIds(buttonRef.current));
        updateLayout();
        let observer: ResizeObserver | null = null;
        if (menuRef.current && typeof ResizeObserver !== 'undefined') {
            observer = new ResizeObserver(() => requestAnimationFrame(updateLayout));
            observer.observe(menuRef.current);
        }
        window.addEventListener('resize', updateLayout);
        window.visualViewport?.addEventListener('resize', updateLayout);
        window.addEventListener('scroll', updateLayout, true);
        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', updateLayout);
            window.visualViewport?.removeEventListener('resize', updateLayout);
            window.removeEventListener('scroll', updateLayout, true);
        };
    }, [isOpen, updateLayout]);

    useEffect(() => {
        if (!isOpen) return;
        const currentIdx = options.findIndex((o: any) => o.value === value);
        setHighlightedIndex(currentIdx >= 0 ? currentIdx : 0);
        announceSmartMenuOpen(menuId, buttonRef.current);
        const unsub = subscribeSmartMenuOpen(menuId, () => setIsOpen(false), true);
        const handleOutsidePointerDown = (e: PointerEvent) => {
            const target = e.target as Node | null;
            if (!target) return;
            if (buttonRef.current?.contains(target)) return;
            if (menuRef.current?.contains(target)) return;
            setIsOpen(false);
        };
        document.addEventListener('pointerdown', handleOutsidePointerDown);
        return () => {
            unsub();
            document.removeEventListener('pointerdown', handleOutsidePointerDown);
        };
    }, [isOpen, menuId, options, value]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (disabled) return;
        if (!isOpen) {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsOpen(true);
            }
            return;
        }
        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            setIsOpen(false);
            buttonRef.current?.focus();
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlightedIndex((prev) => (prev + 1) % Math.max(1, options.length));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlightedIndex((prev) => (prev - 1 + options.length) % Math.max(1, options.length));
        } else if (e.key === 'Home') {
            e.preventDefault();
            setHighlightedIndex(0);
        } else if (e.key === 'End') {
            e.preventDefault();
            setHighlightedIndex(Math.max(0, options.length - 1));
        } else if (e.key === 'Enter' && highlightedIndex >= 0 && options[highlightedIndex]) {
            e.preventDefault();
            onChange({ target: { value: options[highlightedIndex].value } });
            setIsOpen(false);
            buttonRef.current?.focus();
        }
    };

    return (
        <div className={`flex flex-col gap-1.5 ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide ml-1">{label}</span>
            <button
                ref={buttonRef}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-label={label}
                onClick={toggleOpen}
                onKeyDown={handleKeyDown}
                className={`w-full flex items-center justify-between bg-white dark:bg-slate-800 border transition-all rounded-lg pl-3 pr-2 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 outline-none shadow-sm ${isOpen ? 'border-blue-500 ring-2 ring-blue-500/10' : 'border-slate-200 dark:border-slate-700 hover:border-blue-400'}`}
            >
                <span className="truncate mr-2 text-left flex-1">{options.find((o: any) => o.value === value)?.label || value}</span>
                <ChevronDown size={14} className={`text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-blue-500' : ''}`} />
            </button>

            {isOpen && createPortal(
                <div 
                    ref={menuRef}
                    role="listbox"
                    data-smart-menu-id={menuId}
                    data-owner-menu-id={ownerMenuIds[0] || undefined}
                    aria-label={label}
                    onKeyDown={handleKeyDown}
                    className={`fixed z-[10060] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-600 animate-in fade-in duration-100 flex flex-col py-1 ${animateClass}`}
                    style={dropdownStyle}
                    onClick={(e) => e.stopPropagation()}
                >
                    {options.map((opt: any, idx: number) => (
                        <button
                            key={opt.value}
                            type="button"
                            role="option"
                            aria-selected={opt.value === value}
                            onMouseEnter={() => setHighlightedIndex(idx)}
                            onClick={() => {
                                onChange({ target: { value: opt.value } });
                                setIsOpen(false);
                                buttonRef.current?.focus();
                            }}
                            className={`text-left px-3 py-2 text-xs flex items-center justify-between transition-colors shrink-0 ${
                                opt.value === value
                                    ? 'bg-blue-50 dark:bg-slate-700/50 text-blue-600 dark:text-blue-400 font-semibold'
                                    : idx === highlightedIndex
                                    ? 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white'
                                    : 'text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-700'
                            }`}
                        >
                            <span className="truncate">{opt.label}</span>
                            {opt.value === value && <Check size={12} className="shrink-0 ml-2" />}
                        </button>
                    ))}
                </div>,
                document.body
            )}
        </div>
    );
};

export const ApplyToSection = ({ localConfig, setLocalConfig }: { localConfig: PageConfig, setLocalConfig: (c: any) => void }) => (
    <div className="flex flex-col gap-4 pt-2">
        <CompactSelect 
            label="Apply to" 
            value={localConfig.applyTo || 'wholeDocument'} 
            onChange={(e: any) => setLocalConfig((prev: PageConfig) => ({ ...prev, applyTo: e.target.value as ApplyToType }))}
            options={[
                { value: 'wholeDocument', label: 'Whole document' },
                { value: 'thisSection', label: 'This section' },
                { value: 'thisPointForward', label: 'This point forward' },
            ]}
        />
        <div className="p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-800 rounded-lg text-xs text-blue-800 dark:text-blue-200 leading-relaxed">
            Apply changes to the entire document or from this point onward.
        </div>
    </div>
);

export const RenderSubTabs = ({ tabs, active, setActive }: { tabs: string[], active: string, setActive: (t: any) => void }) => (
    <div className="px-5 pb-2 shrink-0">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-1 overflow-x-auto no-scrollbar">
            {tabs.map((sub) => (
                <button
                    key={sub}
                    type="button"
                    onClick={() => setActive(sub)}
                    className={`pb-2 px-1 text-xs font-medium transition-all relative capitalize whitespace-nowrap ${active === sub ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
                >
                    {sub.replace(/([A-Z])/g, ' $1').trim()}
                    {active === sub && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400 rounded-t-full" />
                    )}
                </button>
            ))}
        </div>
    </div>
);
