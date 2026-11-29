
import React, { useRef, useState, useEffect, useMemo } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { useEquationTab } from '../EquationTabContext';
import { MenuPortal } from '../../../../../common/MenuPortal';
import { insertMathStructure, insertSymbolAtSelection, renderEquationPreviewMarkup } from './mathUtils';
import { isAnyModalOpen, isEventInsideModal } from '../../../../../../../utils/modalScroll';

const getMathComplexity = (latex: string) => {
    const normalizedLatex = latex
        .replace(/\\placeholder\{\}/g, 'x')
        .replace(/\\placeholder(?![a-zA-Z])/g, 'x');
    const rowCount = (latex.match(/\\\\/g)?.length ?? 0) + 1;
    const isMatrixOrCases = /\\begin\{(?:matrix|pmatrix|bmatrix|Bmatrix|vmatrix|Vmatrix|cases|smallmatrix)\}/.test(latex);
    const hasStackedLimits = /\\limits_/.test(latex);
    const hasFractionOrBinom = /\\(?:frac|tfrac|binom)\b/.test(latex);
    const isTall =
        (isMatrixOrCases && rowCount >= 3) ||
        (/\\begin\{(?:pmatrix|bmatrix|Bmatrix|vmatrix|Vmatrix)\}/.test(latex) && rowCount >= 2) ||
        hasStackedLimits ||
        /\\begin\{cases\}/.test(latex) ||
        (hasFractionOrBinom && /\\(?:sqrt|sum|lim|prod|frac)/.test(latex));
    const isVeryDense =
        (isMatrixOrCases && rowCount >= 3) ||
        latex.includes('\\begin{smallmatrix}') ||
        normalizedLatex.length > 72;
    const isDense =
        (isMatrixOrCases && rowCount >= 2) ||
        hasStackedLimits ||
        normalizedLatex.length > 34;
    const isWide =
        (isMatrixOrCases && (rowCount >= 3 || (latex.includes('&') && latex.split('&').length >= 3))) ||
        latex.includes('\\begin{cases}') ||
        latex.includes('\\begin{smallmatrix}') ||
        /\\(?:iiint|oiiint)\\limits/.test(latex) ||
        /\\x(?:leftrightarrow|Leftrightarrow)/.test(latex) ||
        normalizedLatex.length > 34;

    return { rowCount, isMatrixOrCases, isTall, isVeryDense, isDense, isWide };
};

export const StaticMathPreview: React.FC<{
    latex: string;
    className?: string;
    align?: 'center' | 'start';
}> = ({ latex, className = '', align = 'center' }) => {
    const markup = useMemo(() => renderEquationPreviewMarkup(latex), [latex]);
    const { isVeryDense, isDense } = useMemo(() => getMathComplexity(latex), [latex]);
    const outerRef = useRef<HTMLDivElement>(null);
    const innerRef = useRef<HTMLSpanElement>(null);
    const [layoutState, setLayoutState] = useState<{
        scale: number;
        boxWidth?: number;
        boxHeight?: number;
        needsScrollX: boolean;
    }>({ scale: 1, needsScrollX: false });

    useEffect(() => {
        const outer = outerRef.current;
        const inner = innerRef.current;
        if (!outer || !inner) return;

        const updateScale = () => {
            const availableWidth = outer.clientWidth;
            if (!availableWidth) return;

            inner.style.transform = 'none';
            const neededWidth = Math.max(inner.scrollWidth, inner.offsetWidth);
            const latexEl = inner.querySelector('.ML__latex') as HTMLElement | null;
            const naturalHeight = Math.max(
                inner.scrollHeight,
                inner.offsetHeight,
                latexEl ? latexEl.scrollHeight : 0
            );

            if (neededWidth > availableWidth - 2 && neededWidth > 0) {
                const rawScale = (availableWidth - 4) / neededWidth;
                const clampedScale = Math.max(0.64, Math.min(1, rawScale));
                const scaledWidth = Math.ceil(neededWidth * clampedScale);
                setLayoutState({
                    scale: clampedScale,
                    boxWidth: scaledWidth,
                    boxHeight: naturalHeight ? Math.ceil(naturalHeight * clampedScale) + 6 : undefined,
                    needsScrollX: scaledWidth > availableWidth + 1,
                });
            } else {
                setLayoutState({ scale: 1, needsScrollX: false });
            }
        };

        updateScale();
        const rafId = requestAnimationFrame(updateScale);
        let observer: ResizeObserver | null = null;
        if (typeof ResizeObserver !== 'undefined') {
            observer = new ResizeObserver(updateScale);
            observer.observe(outer);
        }
        return () => {
            cancelAnimationFrame(rafId);
            observer?.disconnect();
        };
    }, [markup]);

    return (
        <div
            ref={outerRef}
            className={`w-full flex items-center ${
                layoutState.needsScrollX ? 'overflow-x-auto no-scrollbar py-2' : 'overflow-visible py-1'
            } ${className}`}
        >
            <div
                className={`flex items-center justify-center shrink-0 overflow-visible ${align === 'center' ? 'mx-auto' : ''}`}
                style={
                    layoutState.scale < 1
                        ? {
                              width: layoutState.boxWidth ? `${layoutState.boxWidth}px` : undefined,
                              height: layoutState.boxHeight ? `${layoutState.boxHeight}px` : undefined,
                          }
                        : undefined
                }
            >
                <span
                    ref={innerRef}
                    className={`prodoc-struct-preview select-none whitespace-nowrap ${
                        isVeryDense
                            ? 'text-[12px] leading-snug'
                            : isDense
                            ? 'text-[13.5px] leading-snug'
                            : 'text-[15.5px]'
                    }`}
                    style={
                        layoutState.scale < 1
                            ? {
                                  transform: `scale(${layoutState.scale})`,
                                  transformOrigin: 'center center',
                              }
                            : undefined
                    }
                    aria-hidden="true"
                    dangerouslySetInnerHTML={{ __html: markup }}
                />
            </div>
        </div>
    );
};

export const StructureButton: React.FC<{
  icon: any;
  label: string;
  onClick: () => void;
  className?: string;
  hasArrow?: boolean;
}> = ({ icon: Icon, label, onClick, className, hasArrow }) => (
  <button
    type="button"
    className={`flex flex-col items-center justify-center px-2 sm:px-2.5 py-1 min-w-[56px] sm:min-w-[64px] lg:min-w-[72px] h-full rounded-lg transition-all duration-200 group relative text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-700/60 flex-shrink-0 ${className || ''}`}
    onClick={onClick}
    onMouseDown={(e) => e.preventDefault()}
    title={label}
  >
    <div className="p-1 sm:p-1.5 rounded-md transition-all mb-0.5 sm:mb-1 bg-transparent">
        <Icon className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" strokeWidth={1.5} />
    </div>
    <div className="flex items-center justify-center gap-0.5 px-0.5">
        <span className="text-[10px] sm:text-[11px] lg:text-xs font-medium leading-tight text-center text-slate-500 dark:text-slate-400 group-hover:text-blue-700 dark:group-hover:text-blue-400 whitespace-nowrap">{label}</span>
        {hasArrow && <ChevronDown size={12} className="text-slate-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0" />}
    </div>
  </button>
);

const SymbolBtn: React.FC<{ symbol: string, onClick: () => void }> = ({ symbol, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        onMouseDown={(e) => e.preventDefault()}
        className="h-9 w-9 flex items-center justify-center text-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 hover:text-blue-600 dark:hover:text-blue-400 hover:shadow-sm rounded border border-transparent hover:border-slate-200 dark:hover:border-slate-600 transition-all font-serif select-none"
        title={symbol}
    >
        {symbol}
    </button>
);

const TabButton: React.FC<{ label: string, active: boolean, onClick: () => void, className?: string }> = ({ label, active, onClick, className = '' }) => (
    <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        onMouseDown={(e) => e.preventDefault()}
        className={`px-2.5 sm:px-3 py-1.5 text-[11px] font-bold tracking-wide transition-all whitespace-nowrap rounded-lg flex-shrink-0 outline-none select-none border ${
            active 
            ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm border-slate-200 dark:border-slate-600 ring-1 ring-black/[0.02]' 
            : 'text-slate-500 dark:text-slate-400 border-transparent hover:bg-slate-200/50 dark:hover:bg-slate-700/60 hover:text-slate-700 dark:hover:text-slate-200'
        } ${className}`}
    >
        {label}
    </button>
);

const HorizontalScrollContainer: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => {
    const ref = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
        const el = ref.current;
        if (el) {
            const onWheel = (e: WheelEvent) => {
                if (isEventInsideModal(e.target) || isAnyModalOpen()) return;
                if (e.deltaY === 0) return;
                if (el.scrollWidth > el.clientWidth) {
                    e.preventDefault();
                    el.scrollLeft += e.deltaY;
                }
            };
            el.addEventListener('wheel', onWheel, { passive: false });
            return () => el.removeEventListener('wheel', onWheel);
        }
    }, []);

    return (
        <div ref={ref} className={className}>
            {children}
        </div>
    );
};

export const SymbolCategoryDropdown: React.FC<{ category: string, icon: any, symbols: string[] }> = ({ category, icon: Icon, symbols }) => {
    const { activeMenu, toggleMenu, registerTrigger, closeMenu, menuPos, triggerElement } = useEquationTab();
    
    const [greekTab, setGreekTab] = useState<'Lowercase' | 'Uppercase'>('Lowercase');
    const [scriptTab, setScriptTab] = useState<'Scripts' | 'Frakturs' | 'Double-Struck'>('Scripts');
    const [opTab, setOpTab] = useState<'Binary' | 'Relational' | 'N-ary' | 'Adv. Binary' | 'Adv. Relational'>('Binary');

    const menuId = `sym-${category}`;
    const isOpen = activeMenu === menuId;
    const isGreek = category === 'Greek Letters';
    const isScripts = category === 'Scripts';
    const isOperators = category === 'Operators';

    const getMenuWidth = () => {
        if (isOperators || isScripts || isGreek) return 'min(480px, calc(100vw - 24px))';
        return 'min(340px, calc(100vw - 24px))';
    };

    const insertSymbol = (symbol: string) => {
        insertSymbolAtSelection(symbol);
    };

    return (
        <>
            <button
                type="button"
                ref={(el) => registerTrigger(menuId, el)}
                onClick={(e) => { e.stopPropagation(); toggleMenu(menuId); }}
                aria-expanded={isOpen}
                className={`flex items-center gap-1.5 px-2 py-1 text-[11px] rounded-md hover:bg-slate-200 dark:hover:bg-slate-700/50 border border-transparent transition-all w-full text-left group ${isOpen ? 'bg-slate-200 dark:bg-slate-700 text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-300'}`}
                title={category}
                onMouseDown={(e) => e.preventDefault()}
            >
                <Icon size={13} className={`shrink-0 ${isOpen ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400'}`}/>
                <span className="whitespace-nowrap font-medium flex-1">{category}</span>
                <ChevronDown size={10} className={`shrink-0 transition-transform text-slate-400 ${isOpen ? 'rotate-180 text-blue-600' : ''}`} />
            </button>

            <MenuPortal 
                id={menuId}
                activeMenu={activeMenu}
                triggerElement={triggerElement}
                menuPos={menuPos}
                closeMenu={closeMenu}
                width={getMenuWidth()}
                title={category}
            >
                <div className="p-2 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-1 flex justify-between items-center">
                        <span>{category}</span>
                        <div className="flex items-center gap-1.5">
                            <span className="text-[9px] bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-slate-500 dark:text-slate-300">{symbols.length}</span>
                            <button
                                type="button"
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={closeMenu}
                                className="p-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                                title="Close Symbol Gallery"
                            >
                                <X size={12} />
                            </button>
                        </div>
                    </div>
                    
                    {isOperators ? (
                        <div className="flex flex-col max-h-[calc(85dvh-10.25rem)] md:max-h-[min(440px,68dvh)] overflow-hidden">
                            <HorizontalScrollContainer className="flex flex-wrap bg-slate-100 dark:bg-slate-700/50 p-1 rounded-lg mb-2 gap-1 shrink-0">
                                {['Binary', 'Relational', 'N-ary', 'Adv. Binary', 'Adv. Relational'].map(tab => (
                                    <TabButton 
                                        key={tab} 
                                        label={tab} 
                                        active={opTab === tab} 
                                        onClick={() => setOpTab(tab as any)} 
                                        className="grow"
                                    />
                                ))}
                            </HorizontalScrollContainer>
                            <div className="overflow-y-auto overscroll-contain scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-600 flex-1 min-h-0 md:max-h-[min(280px,48dvh)] p-1">
                                <div className="grid grid-cols-[repeat(auto-fill,minmax(2.25rem,1fr))] gap-1">
                                    {opTab === 'Binary' && symbols.slice(0, 18).map((s, i) => <SymbolBtn key={i} symbol={s} onClick={() => insertSymbol(s)} />)}
                                    {opTab === 'Relational' && symbols.slice(18, 61).map((s, i) => <SymbolBtn key={i} symbol={s} onClick={() => insertSymbol(s)} />)}
                                    {opTab === 'N-ary' && symbols.slice(61, 82).map((s, i) => <SymbolBtn key={i} symbol={s} onClick={() => insertSymbol(s)} />)}
                                    {opTab === 'Adv. Binary' && symbols.slice(82, 114).map((s, i) => <SymbolBtn key={i} symbol={s} onClick={() => insertSymbol(s)} />)}
                                    {opTab === 'Adv. Relational' && symbols.slice(114).map((s, i) => <SymbolBtn key={i} symbol={s} onClick={() => insertSymbol(s)} />)}
                                </div>
                            </div>
                        </div>
                    ) : isGreek ? (
                        <div className="flex flex-col max-h-[calc(85dvh-10.25rem)] md:max-h-[min(440px,68dvh)] overflow-hidden">
                            <HorizontalScrollContainer className="flex flex-wrap bg-slate-100 dark:bg-slate-700/50 p-1 rounded-lg mb-2 gap-1 shrink-0">
                                <TabButton label="Lowercase" active={greekTab === 'Lowercase'} onClick={() => setGreekTab('Lowercase')} className="flex-1 min-w-[80px]" />
                                <TabButton label="Uppercase" active={greekTab === 'Uppercase'} onClick={() => setGreekTab('Uppercase')} className="flex-1 min-w-[80px]" />
                            </HorizontalScrollContainer>
                            <div className="overflow-y-auto overscroll-contain scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-600 flex-1 min-h-0 md:max-h-[min(280px,48dvh)] p-1">
                                <div className="grid grid-cols-[repeat(auto-fill,minmax(2.25rem,1fr))] gap-1">
                                    {(greekTab === 'Lowercase' ? symbols.slice(0, 30) : symbols.slice(30)).map((s, i) => (
                                        <SymbolBtn 
                                            key={i} 
                                            symbol={s} 
                                            onClick={() => insertSymbol(s)} 
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : isScripts ? (
                        <div className="flex flex-col max-h-[calc(85dvh-10.25rem)] md:max-h-[min(440px,68dvh)] overflow-hidden">
                            <HorizontalScrollContainer className="flex flex-wrap bg-slate-100 dark:bg-slate-700/50 p-1 rounded-lg mb-2 gap-1 shrink-0">
                                <TabButton label="Scripts" active={scriptTab === 'Scripts'} onClick={() => setScriptTab('Scripts')} className="flex-1 min-w-[70px]" />
                                <TabButton label="Frakturs" active={scriptTab === 'Frakturs'} onClick={() => setScriptTab('Frakturs')} className="flex-1 min-w-[70px]" />
                                <TabButton label="Double-Struck" active={scriptTab === 'Double-Struck'} onClick={() => setScriptTab('Double-Struck')} className="flex-1 min-w-[90px]" />
                            </HorizontalScrollContainer>
                            <div className="overflow-y-auto overscroll-contain scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-600 flex-1 min-h-0 md:max-h-[min(280px,48dvh)] p-1">
                                <div className="grid grid-cols-[repeat(auto-fill,minmax(2.25rem,1fr))] gap-1">
                                    {scriptTab === 'Scripts' && symbols.slice(0, 52).map((s, i) => <SymbolBtn key={i} symbol={s} onClick={() => insertSymbol(s)} />)}
                                    {scriptTab === 'Frakturs' && symbols.slice(52, 104).map((s, i) => <SymbolBtn key={i} symbol={s} onClick={() => insertSymbol(s)} />)}
                                    {scriptTab === 'Double-Struck' && symbols.slice(104, 156).map((s, i) => <SymbolBtn key={i} symbol={s} onClick={() => insertSymbol(s)} />)}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="overflow-y-auto overscroll-contain scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-600 max-h-[calc(85dvh-10.25rem)] md:max-h-[min(280px,48dvh)] p-1">
                            <div className="grid grid-cols-[repeat(auto-fill,minmax(2.25rem,1fr))] gap-1">
                                {symbols.map((s, i) => (
                                    <SymbolBtn key={i} symbol={s} onClick={() => insertSymbol(s)} />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </MenuPortal>
        </>
    );
};

export interface StructureOption {
    label?: string;
    latex: string;
    insertValue: string;
}

export interface StructureSection {
    title?: string;
    items: StructureOption[];
    cols?: number; 
}

export const StructureDropdown: React.FC<{
    id: string;
    icon: any;
    label: string;
    sections: StructureSection[];
    width?: string | number;
}> = ({ id, icon: Icon, label, sections, width = 'min(680px, calc(100vw - 24px))' }) => {
    const { activeMenu, toggleMenu, closeMenu, registerTrigger, menuPos, triggerElement } = useEquationTab();
    const isOpen = activeMenu === id;
    const [activeSectionIndex, setActiveSectionIndex] = useState(0);
    const safeSectionIndex = activeSectionIndex < sections.length ? activeSectionIndex : 0;

    return (
        <>
            <button
                type="button"
                ref={(el) => registerTrigger(id, el)}
                onClick={(e) => { e.stopPropagation(); toggleMenu(id); }}
                onMouseDown={(e) => e.preventDefault()}
                aria-expanded={isOpen}
                className={`flex flex-col items-center justify-center px-2 sm:px-2.5 py-1 min-w-[56px] sm:min-w-[64px] lg:min-w-[72px] h-full rounded-lg transition-all duration-200 group relative text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-700/60 flex-shrink-0 ${isOpen ? 'bg-slate-100 dark:bg-slate-700 text-blue-700 dark:text-blue-400' : ''}`}
                title={label}
            >
                <div className="p-1 sm:p-1.5 rounded-md transition-all mb-0.5 sm:mb-1 bg-transparent">
                    <Icon className={`w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 transition-colors ${isOpen ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400'}`} strokeWidth={1.5} />
                </div>
                <div className="flex items-center justify-center gap-0.5 px-0.5">
                    <span className="text-[10px] sm:text-[11px] lg:text-xs font-medium leading-tight text-center text-slate-500 dark:text-slate-400 group-hover:text-blue-700 dark:group-hover:text-blue-400 whitespace-nowrap">{label}</span>
                    <ChevronDown size={12} className={`transition-transform ${isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400'} shrink-0`} />
                </div>
            </button>

            <MenuPortal 
                id={id}
                activeMenu={activeMenu}
                triggerElement={triggerElement}
                menuPos={menuPos}
                closeMenu={closeMenu}
                width={width}
                title={label}
            >
                <div className="bg-slate-50 dark:bg-slate-900 rounded-lg shadow-sm flex flex-col max-h-[calc(85dvh-8.25rem)] md:max-h-[min(560px,74dvh)] overflow-hidden">
                    {sections.length > 1 && (
                        <div className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-2 shrink-0">
                            <HorizontalScrollContainer className="flex flex-wrap gap-1.5">
                                {sections.map((section, i) => (
                                    <TabButton 
                                        key={`${id}-sec-${i}`}
                                        label={section.title || `Set ${i + 1}`}
                                        active={safeSectionIndex === i}
                                        onClick={() => setActiveSectionIndex(i)}
                                        className="flex-1 min-w-fit"
                                    />
                                ))}
                            </HorizontalScrollContainer>
                        </div>
                    )}

                    <div className="overflow-y-auto overscroll-contain p-1.5 sm:p-2.5 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700 flex-1 min-h-0 bg-white dark:bg-slate-900">
                        {(() => {
                            const section = sections[safeSectionIndex];
                            if (!section) return null;
                            return (
                                <div>
                                    {sections.length === 1 && section.title && (
                                        <div className="px-1 mb-2 pb-1 border-b border-slate-100 dark:border-slate-800">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{section.title}</span>
                                        </div>
                                    )}
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-2.5 p-0.5 sm:p-1">
                                        {section.items.map((item, j) => {
                                            const { isWide, isTall } = getMathComplexity(item.latex);
                                            const spanWide = isWide || (section.items.length === 1);
                                            return (
                                                <button 
                                                    type="button"
                                                    key={`${id}-${safeSectionIndex}-${j}-${item.latex}`}
                                                    onClick={(e) => { 
                                                        e.stopPropagation(); 
                                                        insertMathStructure(item.insertValue); 
                                                        closeMenu(); 
                                                    }}
                                                    onMouseDown={(e) => e.preventDefault()}
                                                    className={`
                                                        group relative flex flex-col items-stretch justify-between
                                                        ${isTall ? 'min-h-[126px] sm:min-h-[132px]' : 'min-h-[102px] sm:min-h-[108px]'}
                                                        rounded-xl transition-all duration-150 ease-out
                                                        bg-white dark:bg-slate-800 
                                                        border border-slate-200 dark:border-slate-700
                                                        hover:border-blue-500 hover:ring-1 hover:ring-blue-500
                                                        hover:shadow-md
                                                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
                                                        text-slate-800 dark:text-slate-100 hover:text-slate-950 dark:hover:text-white
                                                        ${spanWide ? 'col-span-2' : ''}
                                                    `}
                                                    title={item.label}
                                                    aria-label={item.label || item.latex}
                                                >
                                                    <div className={`flex-1 w-full flex items-center justify-center px-2.5 py-3 overflow-visible ${isTall ? 'min-h-[82px]' : 'min-h-[62px]'}`}>
                                                        <StaticMathPreview latex={item.latex} />
                                                    </div>
                                                    
                                                    {item.label && (
                                                        <div className="w-full py-1.5 px-2 bg-slate-50/95 dark:bg-slate-800/95 border-t border-slate-100 dark:border-slate-700/70 rounded-b-xl flex items-center justify-center pointer-events-none">
                                                            <span className="text-[10.5px] sm:text-[11px] font-medium leading-snug text-center text-slate-600 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 break-words whitespace-normal">
                                                                {item.label}
                                                            </span>
                                                        </div>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                </div>
            </MenuPortal>
        </>
    );
};
