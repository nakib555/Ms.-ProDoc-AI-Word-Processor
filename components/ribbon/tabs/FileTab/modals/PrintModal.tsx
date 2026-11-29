
import React, { useState, useRef, useEffect, useLayoutEffect, useId } from 'react';
import { createPortal } from 'react-dom';
import { 
  FileText, FileType, Printer, ChevronDown, 
  LayoutTemplate, Check, ArrowLeft, Sliders, Eye, Ruler, Download,
  Image as ImageIcon,
  Monitor,
  Sparkles, Calendar, AlertCircle, FolderOpen, Database
} from 'lucide-react';
import { useEditor } from '../../../../../contexts/EditorContext';
import { useFileTab } from '../FileTabContext';
import { paginateContent } from '../../../../../utils/layoutEngine';
import { MARGIN_PRESETS, PAPER_FORMATS } from '../../../../../constants';
import { getPhysicalDimensions } from '../../../../../utils/measurement';
import { PageConfig, ExportType } from '../../../../../types';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { generatePdfPrint, calculatePrintMargins } from '../../../../../utils/printUtils';
import TurndownService from 'turndown';
import { htmlToJSONDocument } from '../../../../../utils/documentModel';
import { computeAnchoredPopover } from '../../../../../utils/viewportPosition';
import { announceSmartMenuOpen, subscribeSmartMenuOpen } from '../../../../../utils/smartMenuCoordinator';

// --- UI Components ---

export const PrintSelect = ({ label, value, onChange, options, icon: Icon, disabled, className = "" }: any) => {
    const uid = useId();
    const menuId = `print-select-${uid}`;
    const [isOpen, setIsOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
    const [animateClass, setAnimateClass] = useState('');

    const updateLayout = React.useCallback(() => {
        if (triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            const computed = computeAnchoredPopover(rect, dropdownRef.current, {
                preferredWidth: Math.max(120, rect.width),
                fallbackHeight: Math.min(300, options.length * 40 + 16),
                idealMaxHeight: 300,
                margin: 8,
                gap: 4,
            });

            setDropdownStyle({
                top: computed.top,
                left: computed.left,
                width: computed.width ?? rect.width,
                maxWidth: computed.maxWidth,
                maxHeight: computed.maxHeight,
                opacity: 1
            });
            setAnimateClass(
                computed.placement === 'top'
                    ? 'zoom-in-95 origin-bottom'
                    : 'zoom-in-95 origin-top'
            );
        }
    }, [options.length]);

    useLayoutEffect(() => {
        if (isOpen) {
            updateLayout();
            let observer: ResizeObserver | null = null;
            if (dropdownRef.current && typeof ResizeObserver !== 'undefined') {
                observer = new ResizeObserver(() => requestAnimationFrame(updateLayout));
                observer.observe(dropdownRef.current);
            }
            window.addEventListener('scroll', updateLayout, true); 
            window.addEventListener('resize', updateLayout);
            window.visualViewport?.addEventListener('resize', updateLayout);
            return () => {
                observer?.disconnect();
                window.removeEventListener('scroll', updateLayout, true);
                window.removeEventListener('resize', updateLayout);
                window.visualViewport?.removeEventListener('resize', updateLayout);
            };
        }
    }, [isOpen, updateLayout]);

    const toggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (disabled) return;
        setIsOpen((prev) => !prev);
    };

    const close = () => setIsOpen(false);

    useEffect(() => {
        if (!isOpen) return;
        const idx = options.findIndex((o: any) => o.value === value);
        setHighlightedIndex(idx >= 0 ? idx : 0);
        announceSmartMenuOpen(menuId, triggerRef.current);
        const unsub = subscribeSmartMenuOpen(menuId, close, true);
        const handleOutsideClick = (e: PointerEvent) => {
            const target = e.target as Node;
            if (triggerRef.current?.contains(target)) return;
            if (dropdownRef.current?.contains(target)) return;
            close();
        };
        document.addEventListener('pointerdown', handleOutsideClick);
        return () => {
            unsub();
            document.removeEventListener('pointerdown', handleOutsideClick);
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
            close();
            triggerRef.current?.focus();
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
            onChange(options[highlightedIndex].value);
            close();
            triggerRef.current?.focus();
        }
    };

    const selectedLabel = options.find((o: any) => o.value === value)?.label || value;

    return (
        <div className={`relative ${className}`}>
            <button
                ref={triggerRef}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-label={label}
                onClick={toggle}
                onKeyDown={handleKeyDown}
                disabled={disabled}
                className={`w-full text-left px-4 py-3 bg-white dark:bg-slate-800 border rounded-xl transition-all shadow-sm flex items-center justify-between group ${isOpen ? 'border-blue-500 ring-2 ring-blue-500/10' : 'border-slate-200 dark:border-slate-700 hover:border-blue-400'} ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
                <div className="flex items-center gap-3 overflow-hidden">
                    {Icon && <Icon size={18} className="text-slate-400 group-hover:text-blue-500 transition-colors shrink-0"/>}
                    <div className="flex flex-col min-w-0">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">{label}</span>
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{selectedLabel}</span>
                    </div>
                </div>
                <ChevronDown size={16} className={`text-slate-400 transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180 text-blue-500' : ''}`}/>
            </button>

            {isOpen && createPortal(
                <div 
                    ref={dropdownRef}
                    role="listbox"
                    data-smart-menu-id={menuId}
                    aria-label={label}
                    onKeyDown={handleKeyDown}
                    className={`fixed z-[10060] bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 overflow-hidden animate-in fade-in duration-100 flex flex-col ${animateClass}`}
                    style={{ 
                        ...dropdownStyle,
                        opacity: dropdownStyle.top || dropdownStyle.bottom ? 1 : 0
                    }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="overflow-y-auto p-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700">
                        {options.map((opt: any, idx: number) => (
                            <button
                                key={opt.value}
                                type="button"
                                role="option"
                                aria-selected={opt.value === value}
                                onMouseEnter={() => setHighlightedIndex(idx)}
                                onClick={() => { onChange(opt.value); setIsOpen(false); triggerRef.current?.focus(); }}
                                className={`w-full text-left px-3 py-2.5 text-sm rounded-lg transition-colors flex items-center justify-between ${
                                    opt.value === value
                                        ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 font-medium'
                                        : idx === highlightedIndex
                                        ? 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white'
                                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                                }`}
                            >
                                <span className="truncate">{opt.label}</span>
                                {opt.value === value && <Check size={14} className="shrink-0 text-blue-600 dark:text-blue-400"/>}
                            </button>
                        ))}
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
};

const getVerticalAlignStyle = (align: string): React.CSSProperties => {
  const style: React.CSSProperties = { display: 'flex', flexDirection: 'column' };
  let justifyContent: 'center' | 'flex-end' | 'space-between' | 'flex-start' = 'flex-start';
  if (align === 'center') justifyContent = 'center';
  else if (align === 'bottom') justifyContent = 'flex-end';
  else if (align === 'justify') justifyContent = 'space-between';
  return { ...style, justifyContent };
};

const renderPageContent = (
    index: number, 
    page: { html: string, config: PageConfig }, 
    headerContent: string, 
    footerContent: string, 
    scale: number
) => {
    const cfg = page.config;
    
    const phys = getPhysicalDimensions(
        cfg.size as string,
        cfg.orientation,
        cfg.customWidth,
        cfg.customHeight
    );
    const widthIn = phys.widthInches;
    const heightIn = phys.heightInches;

    const margins = calculatePrintMargins(cfg, index + 1);
    const defaultHeaderDist = cfg.headerDistance || 0.5;
    const effectiveHeaderDist = Math.min(defaultHeaderDist, margins.top / 2);
    const defaultFooterDist = cfg.footerDistance || 0.5;
    const effectiveFooterDist = Math.min(defaultFooterDist, margins.bottom / 2);

    const pNum = index + 1;
    const showHeader = !cfg.differentFirstPage || pNum > 1;

    let printHeader = (page as any).headerHtml !== undefined ? (page as any).headerHtml : headerContent;
    if (printHeader && printHeader.includes('[Header]')) {
        printHeader = printHeader.replace('[Header]', '');
    }
    
    let printFooter = (page as any).footerHtml !== undefined ? (page as any).footerHtml : footerContent;
    if (printFooter) {
        printFooter = printFooter
            .replace(/\[Page \d+\]/g, `[Page ${pNum}]`)
            .replace(/<span class="page-number-placeholder">.*?<\/span>/g, `${pNum}`)
            .replace(/#pageNumber/g, String(pNum));
    }

    const scaledWidth = widthIn * 96 * scale;
    const scaledHeight = heightIn * 96 * scale;
    const verticalAlignStyle = getVerticalAlignStyle(cfg.verticalAlign);

    const baseColor = cfg.pageColor || '#ffffff';
    const backgroundStyle: React.CSSProperties = { backgroundColor: baseColor };
    if (cfg.background === 'ruled') {
        backgroundStyle.backgroundImage = 'linear-gradient(#e2e8f0 1px, transparent 1px)';
        backgroundStyle.backgroundSize = '100% 0.33in';
    } else if (cfg.background === 'grid') {
        backgroundStyle.backgroundImage = 'linear-gradient(#e2e8f0 1px, transparent 1px), linear-gradient(90deg, #e2e8f0 1px, transparent 1px)';
        backgroundStyle.backgroundSize = '0.2in 0.2in';
    }

    return (
        <div 
            key={index}
            style={{ 
                width: scaledWidth, 
                height: scaledHeight,
            }}
            className="relative shrink-0 select-none shadow-[0_10px_30px_rgba(0,0,0,0.15)] rounded-sm overflow-hidden bg-white"
        >
            <div 
                className="prodoc-page-sheet absolute top-0 left-0 overflow-hidden"
                style={{
                    width: `${widthIn}in`,
                    height: `${heightIn}in`,
                    zoom: scale,
                    paddingTop: `${margins.top}in`,
                    paddingBottom: `${margins.bottom}in`,
                    paddingLeft: `${margins.left}in`,
                    paddingRight: `${margins.right}in`,
                    boxSizing: 'border-box',
                    ...backgroundStyle
                }}
            >
                {/* Optional Watermark */}
                {cfg.watermark && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden z-0 select-none">
                        <div 
                            className="transform -rotate-45 font-bold whitespace-nowrap select-none"
                            style={{ 
                                fontSize: `${Math.min(widthIn, heightIn) * 0.18}in`,
                                color: 'rgba(0, 0, 0, 0.08)' 
                            }}
                        >
                            {cfg.watermark}
                        </div>
                    </div>
                )}

                {/* Header Area */}
                {showHeader && (
                    <div 
                        className="absolute left-0 right-0 z-20 pointer-events-none"
                        style={{ 
                            top: 0, 
                            height: `${margins.top}in`, 
                            paddingTop: `${effectiveHeaderDist}in`, 
                            paddingLeft: `${margins.left}in`, 
                            paddingRight: `${margins.right}in` 
                        }}
                    >
                        <div 
                            className="prodoc-header w-full h-full text-slate-500 font-sans"
                            style={{ fontSize: '9pt', lineHeight: '1.2' }}
                            dangerouslySetInnerHTML={{__html: printHeader || ''}}
                        />
                    </div>
                )}
                
                {/* Body Content with exact MS Word typography */}
                <div 
                    className="relative w-full h-full overflow-hidden z-10"
                    style={{ ...verticalAlignStyle }}
                >
                    <div 
                        className="prodoc-editor w-full outline-none break-words"
                        style={{
                            fontFamily: 'Calibri, Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                            fontSize: '11pt',
                            lineHeight: '1.35',
                            color: cfg.pageColor ? '#000000' : '#0f172a',
                            flex: cfg.verticalAlign === 'justify' ? '1 1 auto' : undefined,
                            minHeight: '100%',
                            columnCount: cfg.columns || 1,
                            columnGap: `${cfg.columnGap || 0.5}in`,
                            columnFill: 'auto',
                            hyphens: cfg.hyphenation ? 'auto' : 'none',
                            WebkitHyphens: cfg.hyphenation ? 'auto' : 'none',
                        }}
                        dangerouslySetInnerHTML={{__html: page.html}}
                    />
                </div>

                {/* Footer Area */}
                <div 
                    className="absolute left-0 right-0 z-20 pointer-events-none flex flex-col justify-end"
                    style={{ 
                        bottom: 0, 
                        height: `${margins.bottom}in`, 
                        paddingBottom: `${effectiveFooterDist}in`, 
                        paddingLeft: `${margins.left}in`, 
                        paddingRight: `${margins.right}in`,
                    }}
                >
                    <div 
                        className="prodoc-footer w-full text-slate-500 font-sans"
                        style={{ fontSize: '9pt', lineHeight: '1.2' }}
                        dangerouslySetInnerHTML={{__html: printFooter || `<span style="margin-left: auto;">Page ${pNum}</span>`}}
                    />
                </div>
            </div>
        </div>
    );
};

const DesktopPrintPreview: React.FC<{
    pages: { html: string, config: PageConfig }[];
    headerContent: string;
    footerContent: string;
    isPreparing: boolean;
}> = ({ pages, headerContent, footerContent, isPreparing }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);

    useLayoutEffect(() => {
        const updateScale = () => {
            if (containerRef.current && pages.length > 0) {
                const containerWidth = containerRef.current.clientWidth;
                const padding = 64; 
                const availableWidth = containerWidth - padding;
                
                const firstPageConfig = pages[0].config;
                const phys = getPhysicalDimensions(
                    firstPageConfig.size as string,
                    firstPageConfig.orientation,
                    firstPageConfig.customWidth,
                    firstPageConfig.customHeight
                );
                const widthPx = phys.widthPx;
                
                const newScale = Math.min(1.2, Math.max(0.4, availableWidth / widthPx));
                setScale(newScale);
            }
        };

        updateScale();
        window.addEventListener('resize', updateScale);
        return () => window.removeEventListener('resize', updateScale);
    }, [pages]);

    return (
        <div 
            ref={containerRef}
            className="flex-1 min-h-0 bg-[#525659] dark:bg-slate-950/70 relative overflow-y-auto overscroll-contain scrollbar-thin scrollbar-thumb-slate-600 flex flex-col items-center p-8"
        >
             {pages.length === 0 || isPreparing ? (
                 <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-3">
                     <LoadingSpinner className="w-8 h-8" />
                     <span className="text-sm font-medium">{isPreparing ? 'Preparing document...' : 'Generating Preview...'}</span>
                 </div>
             ) : (
                 <div className="flex flex-col gap-8 items-center w-full pb-24">
                     {pages.map((page: any, index) => (
                         <React.Fragment key={index}>
                             {page.isFirstPageOfDoc && (
                                 <div className="w-full max-w-[8.5in] flex items-center justify-between px-5 py-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl mb-4 text-xs font-semibold text-indigo-600 dark:text-indigo-400 select-none no-print">
                                     <span className="flex items-center gap-2 uppercase tracking-wider">
                                         <FileText size={14} /> Document Start: {page.docTitle}
                                     </span>
                                     <span className="text-slate-400 font-mono text-[10px]">{page.config.size} • {page.config.orientation}</span>
                                 </div>
                             )}
                             {renderPageContent(index, page, headerContent, footerContent, scale)}
                         </React.Fragment>
                     ))}
                 </div>
             )}
        </div>
    );
};

const MobilePrintPreview: React.FC<{
    pages: { html: string, config: PageConfig }[];
    headerContent: string;
    footerContent: string;
    isPreparing: boolean;
    onPrint: () => void;
    isVisible: boolean;
}> = ({ pages, headerContent, footerContent, isPreparing, onPrint, isVisible }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(0);

    useLayoutEffect(() => {
        if (!isVisible) return;

        const updateScale = () => {
            if (containerRef.current && pages.length > 0) {
                const containerWidth = containerRef.current.clientWidth;
                if (containerWidth === 0) return;

                const padding = 32; 
                const availableWidth = Math.max(0, containerWidth - padding);
                
                const firstPageConfig = pages[0].config;
                const phys = getPhysicalDimensions(
                    firstPageConfig.size as string,
                    firstPageConfig.orientation,
                    firstPageConfig.customWidth,
                    firstPageConfig.customHeight
                );
                const docWidthPx = phys.widthPx;
                
                const newScale = Math.min(0.85, availableWidth / docWidthPx);
                if (newScale > 0) setScale(newScale);
            }
        };

        updateScale();
        const t1 = setTimeout(updateScale, 50);
        window.addEventListener('resize', updateScale);
        return () => {
            window.removeEventListener('resize', updateScale);
            clearTimeout(t1);
        };
    }, [pages, isVisible]);

    return (
        <div className="flex-1 min-h-0 relative overflow-hidden flex flex-col bg-[#f0f2f5] dark:bg-slate-950">
            <div 
                ref={containerRef}
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain overflow-x-hidden flex flex-col items-center p-4 pb-32"
            >
                {pages.length === 0 || isPreparing ? (
                     <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-3">
                         <LoadingSpinner className="w-8 h-8" />
                         <span className="text-xs font-medium">{isPreparing ? 'Preparing...' : 'Loading...'}</span>
                     </div>
                 ) : (
                     <div className="flex flex-col gap-4 items-center w-full transition-opacity duration-300" style={{ opacity: scale > 0 ? 1 : 0 }}>
                         {pages.map((page: any, index) => (
                              <React.Fragment key={index}>
                                  {page.isFirstPageOfDoc && (
                                      <div className="w-full flex items-center justify-between px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl mb-2 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 select-none no-print">
                                          <span className="flex items-center gap-1.5 uppercase tracking-wider">
                                              <FileText size={12} /> Start: {page.docTitle}
                                          </span>
                                      </div>
                                  )}
                                  {renderPageContent(index, page, headerContent, footerContent, scale)}
                              </React.Fragment>
                          ))}
                     </div>
                 )}
            </div>
            
            <div className="absolute bottom-6 right-6 z-30 flex flex-col gap-3">
                 <button 
                    onClick={onPrint}
                    disabled={isPreparing}
                    className="w-14 h-14 bg-blue-600 text-white rounded-full shadow-[0_8px_20px_rgba(37,99,235,0.4)] flex items-center justify-center hover:bg-blue-700 active:scale-90 transition-all border-2 border-white/20 backdrop-blur-sm"
                 >
                    {isPreparing ? <LoadingSpinner className="w-6 h-6 text-white"/> : <Download size={24} />}
                 </button>
             </div>
        </div>
    );
};

const SmartFileNameInput: React.FC<{
    exportType: ExportType;
}> = ({ exportType }) => {
    const { documentTitle, setDocumentTitle, content } = useEditor();
    const [showWarning, setShowWarning] = useState(false);
    const [warningChar, setWarningChar] = useState('');

    const suggestTitleFromContent = (htmlContent: string): string => {
        if (!htmlContent) return '';
        const temp = document.createElement('div');
        temp.innerHTML = htmlContent;
        
        // Look for headings first: h1, h2, h3
        const headings = temp.querySelectorAll('h1, h2, h3');
        for (let i = 0; i < headings.length; i++) {
            const text = headings[i].textContent?.trim();
            if (text) {
                return text.substring(0, 50).replace(/[\s\n]+/g, ' ');
            }
        }
        
        // Look for strong or p tags with actual content
        const paragraphs = temp.querySelectorAll('p, strong, div');
        for (let i = 0; i < paragraphs.length; i++) {
            const text = paragraphs[i].textContent?.trim();
            if (text && text.length > 3) {
                return text.substring(0, 50).replace(/[\s\n]+/g, ' ');
            }
        }
        
        return '';
    };

    const handleSuggest = () => {
        const suggestion = suggestTitleFromContent(content);
        if (suggestion) {
            const sanitized = suggestion.replace(/[\\/:*?"<>|]/g, '');
            setDocumentTitle(sanitized);
        } else {
            setDocumentTitle("Untitled Document");
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let val = e.target.value;
        const invalidChars = /[\\/:*?"<>|]/g;
        if (invalidChars.test(val)) {
            const matched = val.match(invalidChars);
            if (matched) {
                setWarningChar(Array.from(new Set(matched)).join(' '));
                setShowWarning(true);
                setTimeout(() => setShowWarning(false), 4000);
            }
            val = val.replace(invalidChars, '');
        }
        
        if (val.length > 80) {
            val = val.substring(0, 80);
        }
        setDocumentTitle(val);
    };

    const handleBlur = () => {
        if (!documentTitle.trim()) {
            setDocumentTitle("Untitled Document");
        } else {
            setDocumentTitle(documentTitle.trim());
        }
    };

    const toTitleCase = (str: string) => {
        return str
            .replace(/[_-]+/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');
    };

    const toSnakeCase = (str: string) => {
        return str
            .replace(/[\s-]+/g, '_')
            .replace(/_+/g, '_')
            .toLowerCase()
            .trim();
    };

    const toKebabCase = (str: string) => {
        return str
            .replace(/[\s_]+/g, '-')
            .replace(/-+/g, '-')
            .toLowerCase()
            .trim();
    };

    const toggleDateSuffix = (name: string) => {
        const dateRegex = /_?\d{4}-\d{2}-\d{2}$/;
        if (dateRegex.test(name)) {
            return name.replace(dateRegex, '').trim();
        } else {
            const today = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"
            const cleaned = name.trim();
            return `${cleaned}_${today}`;
        }
    };

    const ext = exportType === 'pdf' ? 'pdf'
              : exportType === 'doc' ? 'doc'
              : exportType === 'rtf' ? 'rtf'
              : exportType === 'html' ? 'html'
              : exportType === 'txt' ? 'txt'
              : exportType === 'md' ? 'md'
              : 'json';

    return (
        <div className="space-y-2">
            <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">File Name</label>
                <button
                    type="button"
                    onClick={handleSuggest}
                    className="flex items-center gap-1 text-[10px] font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                    title="Extract smart name from the content"
                >
                    <Sparkles size={11} className="text-blue-500 animate-pulse shrink-0" />
                    Auto Suggest
                </button>
            </div>
            
            <div className="relative">
                <input 
                    type="text" 
                    value={documentTitle}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Document Title"
                    className="w-full pl-4 pr-16 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all placeholder:text-slate-400 shadow-sm"
                    maxLength={80}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 text-[10px] font-bold font-mono tracking-wider text-slate-400 bg-slate-100 dark:bg-slate-700 dark:text-slate-300 rounded-md border border-slate-200/50 dark:border-slate-600 pointer-events-none select-none">
                    .{ext}
                </span>
            </div>

            {showWarning && (
                <div className="flex items-center gap-1.5 text-[10px] text-amber-600 dark:text-amber-400 font-medium animate-in fade-in slide-in-from-top-1">
                    <AlertCircle size={12} className="shrink-0 text-amber-500" />
                    <span>Special character "{warningChar}" omitted for file safety.</span>
                </div>
            )}

            {/* Smart Format Toolbar */}
            <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                    type="button"
                    onClick={() => setDocumentTitle(toTitleCase(documentTitle))}
                    className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/50 dark:border-slate-700/50 rounded-lg text-[10px] font-medium text-slate-500 dark:text-slate-400 transition-colors"
                    title="Convert filename to Title Case"
                >
                    Aa Title Case
                </button>
                <button
                    type="button"
                    onClick={() => setDocumentTitle(toSnakeCase(documentTitle))}
                    className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/50 dark:border-slate-700/50 rounded-lg text-[10px] font-medium text-slate-500 dark:text-slate-400 transition-colors"
                    title="Convert filename to snake_case"
                >
                    a_b snake_case
                </button>
                <button
                    type="button"
                    onClick={() => setDocumentTitle(toKebabCase(documentTitle))}
                    className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/50 dark:border-slate-700/50 rounded-lg text-[10px] font-medium text-slate-500 dark:text-slate-400 transition-colors"
                    title="Convert filename to kebab-case"
                >
                    a-b kebab-case
                </button>
                <button
                    type="button"
                    onClick={() => setDocumentTitle(toggleDateSuffix(documentTitle))}
                    className={`px-2.5 py-1 border rounded-lg text-[10px] font-medium transition-all flex items-center gap-1 ${
                        /_?\d{4}-\d{2}-\d{2}$/.test(documentTitle)
                            ? 'bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 font-semibold'
                            : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-200/50 dark:border-slate-700/50 text-slate-500 dark:text-slate-400'
                    }`}
                    title="Toggle current date suffix"
                >
                    <Calendar size={10} />
                    {/_?\d{4}-\d{2}-\d{2}$/.test(documentTitle) ? 'Remove Date' : 'Add Date'}
                </button>
            </div>
            
            {documentTitle.length >= 60 && (
                <div className="text-[9px] text-right text-slate-400 font-mono animate-in fade-in">
                    {documentTitle.length}/80 chars
                </div>
            )}
        </div>
    );
};

const PrintSettingsPanel: React.FC<{
    localConfig: PageConfig;
    setLocalConfig: (fn: (prev: PageConfig) => PageConfig) => void;
    copies: number;
    setCopies: (c: number) => void;
    onPrint: () => void;
    isPreparing: boolean;
    pdfProgress?: { percent: number; current: number; total: number } | null;
    closeModal: () => void;
    isMobile?: boolean;
    printRange: 'all' | 'current' | 'custom';
    setPrintRange: (range: 'all' | 'current' | 'custom') => void;
    customPages: string;
    setCustomPages: (pages: string) => void;
    exportType: ExportType;
    setExportType: (type: ExportType) => void;
    documentScope: 'current' | 'all';
    setDocumentScope: (scope: 'current' | 'all') => void;
}> = ({ localConfig, setLocalConfig, onPrint, isPreparing, pdfProgress, closeModal, isMobile, printRange, setPrintRange, customPages, setCustomPages, exportType, setExportType, documentScope, setDocumentScope }) => {
    
    const { documentTitle, setDocumentTitle } = useEditor();

    const handleSettingChange = (key: keyof PageConfig | 'marginPreset', value: any) => {
      setLocalConfig(prev => {
          const next = { ...prev, [key]: value };
          if (key === 'marginPreset' && value !== 'custom') {
              next.margins = MARGIN_PRESETS[value as string];
          }
          return next;
      });
    };

    const formatPresetLabel = (preset: string) => {
        if (preset === 'classic') return 'Classic Default';
        if (preset === 'apa') return 'APA Style';
        if (preset === 'mla') return 'MLA Style';
        if (preset === 'chicago') return 'Chicago Style';
        const label = preset.replace(/([A-Z])/g, ' $1').trim();
        return label.charAt(0).toUpperCase() + label.slice(1) + " Margins";
    };

    const getDimensionsDisplay = () => {
        if (localConfig.size === 'Custom') {
             return `${localConfig.customWidth || 0} x ${localConfig.customHeight || 0} in`;
        }
        const format = PAPER_FORMATS.find(f => f.id === localConfig.size);
        if (format) {
            if (localConfig.orientation === 'landscape') {
                return `${format.height} x ${format.width}`;
            }
            return `${format.width} x ${format.height}`;
        }
        return "";
    };

    return (
        <div className="flex flex-col flex-1 min-h-0 h-full bg-white dark:bg-slate-900">
            {!isMobile && (
                <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100 dark:border-slate-800 shrink-0">
                     <button 
                        onClick={closeModal}
                        className="p-2 -ml-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                     >
                          <ArrowLeft size={20} />
                     </button>
                     <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                          Print & Export
                     </h2>
                </div>
            )}

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-6 space-y-6 custom-scrollbar">
                {/* File Details Section */}
                <div className="space-y-4">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">File Details</h3>
                    
                    <PrintSelect
                        label="Document Scope"
                        value={documentScope}
                        onChange={(v: any) => setDocumentScope(v)}
                        options={[
                            { value: 'current', label: 'Current Document' },
                            { value: 'all', label: 'All Saved Documents (Batch)' }
                        ]}
                        icon={FolderOpen}
                    />

                    {documentScope === 'current' && <SmartFileNameInput exportType={exportType} />}
                    
                    <PrintSelect
                        label="Save as Type"
                        value={exportType}
                        onChange={(v: any) => setExportType(v)}
                        options={[
                            { value: 'pdf', label: 'PDF Document (.pdf)' },
                            { value: 'doc', label: 'Word Document (.doc)' },
                            { value: 'rtf', label: 'Rich Text Format (.rtf)' },
                            { value: 'html', label: 'Web Page (.html)' },
                            { value: 'txt', label: 'Plain Text (.txt)' },
                            { value: 'md', label: 'Markdown (.md)' },
                            { value: 'json', label: 'JSON Data (.json)' }
                        ]}
                        icon={Download}
                    />
                </div>

                <div className="w-full h-px bg-slate-100 dark:bg-slate-800"></div>

                {documentScope === 'all' ? (
                    <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/50 rounded-xl space-y-1.5 animate-in fade-in slide-in-from-top-1 duration-200">
                        <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 flex items-center gap-1.5">
                            <Database size={13} /> Batch Export Mode Active
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                            {exportType === 'pdf' 
                                ? "All saved documents will be combined into a single continuous print stream, keeping each file's page settings separate."
                                : `All saved documents will be generated and downloaded as individual .${exportType} files consecutively.`
                            }
                        </p>
                    </div>
                ) : exportType === 'pdf' ? (
                    <>
                        {/* Pages section - PDF only */}
                        <div className="space-y-4">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pages</h3>
                            <PrintSelect
                                label="Print Range"
                                value={printRange}
                                onChange={(v: any) => setPrintRange(v)}
                                options={[
                                    { value: 'all', label: 'Print All Pages' },
                                    { value: 'current', label: 'Print Current Page' },
                                    { value: 'custom', label: 'Custom Range' }
                                ]}
                                icon={FileText}
                            />
                            
                            {printRange === 'custom' && (
                                <div className="animate-in slide-in-from-top-2 duration-200">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">Pages (e.g., 1-3, 5)</label>
                                    <input 
                                        type="text" 
                                        value={customPages}
                                        onChange={(e) => setCustomPages(e.target.value)}
                                        placeholder="e.g. 1-5, 8, 11-13"
                                        className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all placeholder:text-slate-400"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="w-full h-px bg-slate-100 dark:bg-slate-800"></div>

                        {/* Page Settings section - PDF only */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Page Settings</h3>
                                <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                                    <Ruler size={10} /> {getDimensionsDisplay()}
                                </span>
                            </div>
                            
                            <PrintSelect
                                label="Orientation"
                                value={localConfig.orientation}
                                onChange={(v: any) => handleSettingChange('orientation', v)}
                                options={[
                                    { value: 'portrait', label: 'Portrait Orientation' },
                                    { value: 'landscape', label: 'Landscape Orientation' }
                                ]}
                                icon={FileType}
                            />

                            <PrintSelect
                                label="Paper Size"
                                value={localConfig.size}
                                onChange={(v: any) => handleSettingChange('size', v)}
                                options={PAPER_FORMATS.map(f => ({ 
                                    value: f.id, 
                                    label: `${f.label} (${f.width} x ${f.height})` 
                                }))}
                                icon={FileText}
                            />

                            <PrintSelect
                                label="Margins"
                                value={localConfig.marginPreset}
                                onChange={(v: any) => handleSettingChange('marginPreset', v)}
                                options={Object.keys(MARGIN_PRESETS).map(m => ({ 
                                    value: m, 
                                    label: formatPresetLabel(m) 
                                }))}
                                icon={LayoutTemplate}
                            />
                        </div>
                    </>
                ) : (
                    <div className="p-4 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/50 rounded-xl space-y-1.5 animate-in fade-in slide-in-from-top-1 duration-200">
                        <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">Flowable Format Info</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                            Formats like <strong>{exportType.toUpperCase()}</strong> do not have pagination, margins, or orientation parameters. They will export your document text and structure directly to your computer.
                        </p>
                    </div>
                )}
                
                {isMobile && <div className="h-20"></div>}
            </div>

            {!isMobile && (
                <div className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 shrink-0 flex flex-col gap-3">
                    <button 
                        onClick={onPrint}
                        disabled={isPreparing}
                        className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-base shadow-lg shadow-blue-200/50 dark:shadow-none transition-all flex items-center justify-center gap-3 disabled:opacity-70 active:scale-[0.98]"
                    >
                        {isPreparing ? (
                            <LoadingSpinner className="w-5 h-5 text-white"/>
                        ) : (
                            <Download size={20}/>
                        )}
                        <span>
                            {isPreparing ? (
                                exportType === 'pdf' ? (
                                    pdfProgress && pdfProgress.total > 0
                                        ? `Generating PDF (${pdfProgress.percent}% - Page ${pdfProgress.current}/${pdfProgress.total})...`
                                        : 'Preparing Fast PDF...'
                                ) : 'Preparing Export...'
                            ) : exportType === 'pdf' ? (
                                'Export / Download PDF (.pdf)'
                            ) : exportType === 'doc' ? (
                                'Export Word Document (.doc)'
                            ) : exportType === 'rtf' ? (
                                'Export Rich Text Format (.rtf)'
                            ) : exportType === 'html' ? (
                                'Export Web Page (.html)'
                            ) : exportType === 'txt' ? (
                                'Export Plain Text (.txt)'
                            ) : exportType === 'md' ? (
                                'Export Markdown (.md)'
                            ) : (
                                'Export JSON (.json)'
                            )}
                        </span>
                    </button>

                    {isPreparing && exportType === 'pdf' && pdfProgress && (
                        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                            <div 
                                className="bg-blue-600 h-full rounded-full transition-all duration-300 ease-out"
                                style={{ width: `${Math.min(100, Math.max(5, pdfProgress.percent))}%` }}
                            />
                        </div>
                    )}

                    <p className="text-[10px] text-center text-slate-400">
                        {exportType === 'pdf' ? 'Direct high-speed PDF generation & download' : 'Downloads directly to your system'}
                    </p>
                </div>
            )}
        </div>
    );
};

export const PrintModal: React.FC = () => {
  const { content, pageConfig: globalConfig, headerContent, footerContent, documentTitle, setPageConfig, currentPage, viewMode, setViewMode, showToast } = useEditor();
  const { closeModal } = useFileTab();
  
  const [mobileTab, setMobileTab] = useState<'settings' | 'preview'>('settings');
  const [localConfig, setLocalConfig] = useState<PageConfig>({ ...globalConfig });
  const [previewPages, setPreviewPages] = useState<{ html: string, config: PageConfig }[]>([]);
  const [isPreparingPrint, setIsPreparingPrint] = useState(false);
  const [copies, setCopies] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<{ percent: number; current: number; total: number } | null>(null);
  
  // Print Range State
  const [printRange, setPrintRange] = useState<'all' | 'current' | 'custom'>('all');
  const [customPages, setCustomPages] = useState('');
  const [exportType, setExportType] = useState<ExportType>('pdf');
  const [documentScope, setDocumentScope] = useState<'current' | 'all'>('current');
  const [allSavedDocsPages, setAllSavedDocsPages] = useState<any[]>([]);

  useEffect(() => {
      const checkMobile = () => setIsMobile(window.innerWidth < 768);
      checkMobile();
      window.addEventListener('resize', checkMobile);
      return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
        const result = paginateContent(content, localConfig);
        setPreviewPages(result.pages);
    }, 50); 
    return () => clearTimeout(timer);
  }, [content, localConfig]);

  useEffect(() => {
    if (documentScope === 'all') {
      try {
        const savedDocs = JSON.parse(localStorage.getItem('saved_documents') || '{}');
        const pages: any[] = [];
        
        Object.keys(savedDocs).forEach(docName => {
          const doc = savedDocs[docName];
          const docConfig = doc.documentModel?.pageConfig || localConfig;
          const result = paginateContent(doc.content || '', docConfig);
          
          const docHeader = doc.documentModel?.headerContent || headerContent;
          const docFooter = doc.documentModel?.footerContent || footerContent;
          
          result.pages.forEach((page, pageIdx) => {
            let pageHeader = docHeader || '';
            if (pageHeader.includes('[Header]')) {
              pageHeader = pageHeader.replace('[Header]', '');
            }
            
            let pageFooter = docFooter || '';
            pageFooter = pageFooter.replace(/\[Page \d+\]/g, `[Page ${pageIdx + 1}]`)
                                   .replace(/<span class="page-number-placeholder">.*?<\/span>/g, `${pageIdx + 1}`);
            
            const phys = getPhysicalDimensions(
              docConfig.size as string,
              docConfig.orientation,
              docConfig.customWidth,
              docConfig.customHeight
            );
            const wIn = phys.widthInches;
            const hIn = phys.heightInches;
            
            pages.push({
              html: page.html,
              config: docConfig,
              docTitle: docName,
              isFirstPageOfDoc: pageIdx === 0,
              headerHtml: pageHeader,
              footerHtml: pageFooter,
              widthIn: wIn,
              heightIn: hIn,
              margins: {
                top: docConfig.margins.top + (docConfig.gutterPosition === 'top' ? (docConfig.margins.gutter || 0) : 0),
                bottom: docConfig.margins.bottom,
                left: docConfig.margins.left + (docConfig.gutterPosition === 'left' ? (docConfig.margins.gutter || 0) : 0),
                right: docConfig.margins.right
              },
              headerDistance: docConfig.headerDistance || 0.5,
              footerDistance: docConfig.footerDistance || 0.5
            });
          });
        });
        
        setAllSavedDocsPages(pages);
      } catch (e) {
        console.error("Error paginating all saved docs:", e);
      }
    }
  }, [documentScope, localConfig, headerContent, footerContent]);

  const handleBatchExport = async () => {
    const savedDocs = JSON.parse(localStorage.getItem('saved_documents') || '{}');
    const docNames = Object.keys(savedDocs);
    if (docNames.length === 0) {
      showToast('No saved documents found to export.', 'warning');
      return;
    }

    setIsPreparingPrint(true);
    try {
      for (let i = 0; i < docNames.length; i++) {
        const name = docNames[i];
        const doc = savedDocs[name];
        const currentContent = doc.content || '';
        const currentTitle = name;
        const currentConfig = doc.documentModel?.pageConfig || localConfig;

        let data = currentContent;
        let mime = 'text/html';
        let fileExt = 'html';

        if (exportType === 'html') {
          data = `<!DOCTYPE html><html><head>    <meta charset="utf-8">    <title>${currentTitle}</title>    <style>        body { font-family: Inter, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; line-height: 1.6; }        table { border-collapse: collapse; width: 100%; margin-bottom: 1rem; }        th, td { border: 1px solid #ddd; padding: 8px; }        img { max-width: 100%; height: auto; }        blockquote { border-left: 4px solid #ccc; margin: 0; padding-left: 16px; color: #666; }    </style></head><body>    ${currentContent}</body></html>`;
        } else if (exportType === 'doc') {
          data = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>${currentTitle}</title></head><body>${currentContent}</body></html>`;
          mime = 'application/msword';
          fileExt = 'doc';
        } else if (exportType === 'txt') {
          const temp = document.createElement('div');
          temp.innerHTML = currentContent;
          data = temp.innerText;
          mime = 'text/plain';
          fileExt = 'txt';
        } else if (exportType === 'md') {
          const turndownService = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced' });
          data = turndownService.turndown(currentContent);
          mime = 'text/markdown';
          fileExt = 'md';
        } else if (exportType === 'json') {
          const docModel = doc.documentModel || htmlToJSONDocument(currentContent, currentTitle, currentConfig);
          data = JSON.stringify(docModel, null, 2);
          mime = 'application/json';
          fileExt = 'json';
        } else if (exportType === 'rtf') {
          const temp = document.createElement('div');
          temp.innerHTML = currentContent;
          data = `{\\rtf1\\ansi\\ansicpg1252\\deff0{\\fonttbl{\\f0\\fnil\\fcharset0 Arial;}}\r\n\\viewkind4\\uc1\\pard\\lang1033\\f0\\fs22 ${temp.innerText.replace(/\n/g, '\\par\r\n')}}`;
          mime = 'application/rtf';
          fileExt = 'rtf';
        }

        const blob = new Blob([data], { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${currentTitle}.${fileExt}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        if (i < docNames.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 600));
        }
      }
    } catch (e) {
      console.error("Batch export error:", e);
    } finally {
      setIsPreparingPrint(false);
    }
  };

  const handleDownloadPDF = async () => {
      setIsPreparingPrint(true);
      setPdfProgress({ percent: 0, current: 0, total: 1 });
      try {
          if (exportType === 'pdf') {
              if (documentScope === 'all') {
                  await generatePdfPrint(
                      content, 
                      localConfig, 
                      headerContent, 
                      footerContent, 
                      { 
                          range: 'all',
                          batchPrintContainerId: 'prodoc-batch-print-container',
                          documentTitle: 'All_Documents',
                          onProgress: (percent, current, total) => {
                              setPdfProgress({ percent, current, total });
                          }
                      }
                  );
                  closeModal();
              } else {
                  // Update global config to match local print settings
                  setPageConfig(localConfig);
     
                  await generatePdfPrint(
                      content, 
                      localConfig, 
                      headerContent, 
                      footerContent, 
                      { 
                          range: printRange, 
                          pages: customPages,
                          currentPage: currentPage,
                          documentTitle: documentTitle || 'document',
                          onProgress: (percent, current, total) => {
                              setPdfProgress({ percent, current, total });
                          }
                      }
                  );
                  closeModal();
              }
          } else {
              if (documentScope === 'all') {
                  await handleBatchExport();
                  closeModal();
              } else {
                  let data = content;
                  let mime = 'text/html';
                  let ext = 'html';
                  if (exportType === 'html') {
                      data = `<!DOCTYPE html><html><head>    <meta charset="utf-8">    <title>${documentTitle}</title>    <style>        body { font-family: Inter, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; line-height: 1.6; }        table { border-collapse: collapse; width: 100%; margin-bottom: 1rem; }        th, td { border: 1px solid #ddd; padding: 8px; }        img { max-width: 100%; height: auto; }        blockquote { border-left: 4px solid #ccc; margin: 0; padding-left: 16px; color: #666; }    </style></head><body>    ${content}</body></html>`;
                  } else if (exportType === 'doc') {
                      data = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>${documentTitle}</title></head><body>${content}</body></html>`;
                      mime = 'application/msword';
                      ext = 'doc';
                  } else if (exportType === 'txt') {
                      const temp = document.createElement('div');
                      temp.innerHTML = content;
                      data = temp.innerText;
                      mime = 'text/plain';
                      ext = 'txt';
                  } else if (exportType === 'md') {
                      const turndownService = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced' });
                      data = turndownService.turndown(content);
                      mime = 'text/markdown';
                      ext = 'md';
                  } else if (exportType === 'json') {
                      const docModel = htmlToJSONDocument(content, documentTitle, pageConfig);
                      data = JSON.stringify(docModel, null, 2);
                      mime = 'application/json';
                      ext = 'json';
                  } else if (exportType === 'rtf') {
                      const temp = document.createElement('div');
                      temp.innerHTML = content;
                      data = `{\\rtf1\\ansi\\ansicpg1252\\deff0{\\fonttbl{\\f0\\fnil\\fcharset0 Arial;}}\r\n\\viewkind4\\uc1\\pard\\lang1033\\f0\\fs22 ${temp.innerText.replace(/\n/g, '\\par\r\n')}}`;
                      mime = 'application/rtf';
                      ext = 'rtf';
                  }
                  const blob = new Blob([data], { type: mime });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${documentTitle || 'document'}.${ext}`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                  closeModal();
              }
          }
      } catch (e) {
          console.error("Export error:", e);
      } finally {
          setIsPreparingPrint(false);
          setPdfProgress(null);
      }
  };

  // Filter pages for preview
  const getFilteredPages = () => {
      if (printRange === 'all') return previewPages;
      
      if (printRange === 'current') {
          // currentPage is 1-based
          const pageIndex = (currentPage || 1) - 1;
          return previewPages.filter((_, i) => i === pageIndex);
      }
      
      if (printRange === 'custom') {
          const pagesToShow = new Set<number>();
          const parts = customPages.split(',').map(p => p.trim());
          
          parts.forEach(part => {
              if (part.includes('-')) {
                  const [start, end] = part.split('-').map(n => parseInt(n, 10));
                  if (!isNaN(start) && !isNaN(end)) {
                      for (let i = start; i <= end; i++) pagesToShow.add(i - 1);
                  }
              } else {
                  const page = parseInt(part, 10);
                  if (!isNaN(page)) pagesToShow.add(page - 1);
              }
          });
          
          return previewPages.filter((_, i) => pagesToShow.has(i));
      }
      
      return previewPages;
  };

  const filteredPreviewPages = getFilteredPages();

  return (
    <div 
        className="flex flex-col md:flex-row flex-1 min-h-0 w-full h-full bg-white dark:bg-slate-950 overflow-hidden md:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
    >
        {isMobile && (
            <div className="flex flex-col bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0 z-30">
                <div className="flex items-center justify-between px-4 py-3">
                    <button 
                        onClick={closeModal}
                        className="p-2 -ml-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">Print / Download</h2>
                    <div className="w-8"></div>
                </div>
                <div className="px-4 pb-3">
                    <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                        <button 
                            onClick={() => setMobileTab('settings')}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${mobileTab === 'settings' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}
                        >
                            <Sliders size={14} /> Settings
                        </button>
                        <button 
                            onClick={() => setMobileTab('preview')}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${mobileTab === 'preview' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}
                        >
                            <Eye size={14} /> Preview
                        </button>
                    </div>
                </div>
            </div>
        )}

        <div className={`
            w-full md:w-[360px] flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 z-20 shadow-[4px_0_24px_rgba(0,0,0,0.02)] h-full min-h-0 flex-1 md:flex-none
            ${isMobile ? (mobileTab === 'settings' ? 'flex' : 'hidden') : 'flex'}
        `}>
            <PrintSettingsPanel 
                localConfig={localConfig}
                setLocalConfig={setLocalConfig}
                copies={copies}
                setCopies={setCopies}
                onPrint={handleDownloadPDF}
                isPreparing={isPreparingPrint}
                pdfProgress={pdfProgress}
                closeModal={closeModal}
                isMobile={isMobile}
                printRange={printRange}
                setPrintRange={setPrintRange}
                customPages={customPages}
                setCustomPages={setCustomPages}
                exportType={exportType}
                setExportType={setExportType}
                documentScope={documentScope}
                setDocumentScope={setDocumentScope}
            />
        </div>

        <div className={`
            flex-1 min-h-0 bg-[#525659] dark:bg-slate-950 relative overflow-hidden flex flex-col
            ${isMobile ? (mobileTab === 'preview' ? 'flex' : 'hidden') : 'flex'}
        `}>
            {isMobile ? (
                <MobilePrintPreview 
                    pages={documentScope === 'all' ? allSavedDocsPages : filteredPreviewPages}
                    headerContent={headerContent}
                    footerContent={footerContent}
                    isPreparing={isPreparingPrint}
                    onPrint={handleDownloadPDF}
                    isVisible={mobileTab === 'preview'}
                />
            ) : (
                <DesktopPrintPreview 
                    pages={documentScope === 'all' ? allSavedDocsPages : filteredPreviewPages}
                    headerContent={headerContent}
                    footerContent={footerContent}
                    isPreparing={isPreparingPrint}
                />
            )}
        </div>

        {documentScope === 'all' && createPortal(
            <div id="prodoc-batch-print-container" className="hidden">
                {allSavedDocsPages.map((page, index) => (
                    <div 
                        key={index} 
                        className="prodoc-page-wrapper"
                        style={{
                            pageBreakAfter: 'always',
                            breakAfter: 'page'
                        }}
                    >
                        <div 
                            className="prodoc-page-sheet"
                            style={{
                                width: `${page.widthIn}in`,
                                height: `${page.heightIn}in`,
                                paddingTop: `${page.margins.top}in`,
                                paddingBottom: `${page.margins.bottom}in`,
                                paddingLeft: `${page.margins.left}in`,
                                paddingRight: `${page.margins.right}in`,
                                boxSizing: 'border-box',
                                position: 'relative'
                            }}
                        >
                            <div 
                                className="absolute left-0 right-0 z-30"
                                style={{ 
                                    top: 0, 
                                    height: `${page.margins.top}in`, 
                                    paddingTop: `${page.headerDistance}in`, 
                                    paddingLeft: `${page.margins.left}in`, 
                                    paddingRight: `${page.margins.right}in` 
                                }}
                            >
                                <div 
                                    className="prodoc-header w-full h-full"
                                    dangerouslySetInnerHTML={{ __html: page.headerHtml }}
                                />
                            </div>
                            
                            <div className="relative w-full h-full overflow-hidden z-10">
                                <div 
                                    className="prodoc-editor w-full h-full text-lg leading-loose break-words"
                                    style={{ fontFamily: 'Inter, sans-serif' }}
                                    dangerouslySetInnerHTML={{ __html: page.html }}
                                />
                            </div>

                            <div 
                                className="absolute left-0 right-0 z-30"
                                style={{ 
                                    bottom: 0, 
                                    height: `${page.margins.bottom}in`, 
                                    paddingBottom: `${page.footerDistance}in`, 
                                    paddingLeft: `${page.margins.left}in`, 
                                    paddingRight: `${page.margins.right}in`,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'flex-end'
                                }}
                            >
                                <div 
                                    className="prodoc-footer w-full"
                                    dangerouslySetInnerHTML={{ __html: page.footerHtml }}
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>,
            document.body
        )}
    </div>
  );
};
