
import React, { useState, useEffect } from 'react';
import { MousePointer2, ArrowLeft, ArrowUp, ArrowDown, ArrowRight, X, Check, Copy, Scissors, ClipboardPaste } from 'lucide-react';
import { useEditor } from '../contexts/EditorContext';

export const MobileSelectionToolbar: React.FC = () => {
    const { 
        selectionMode,
        setSelectionMode,
        setIsKeyboardLocked,
        selectionAction,
        setSelectionAction,
        executeCommand,
        handlePasteSpecial
    } = useEditor();
    
    // Local state for "Extend" mode (Shift key behavior)
    const [isExtending, setIsExtending] = useState(false);

    // Clear selection when mode is deactivated
    useEffect(() => {
        if (!selectionMode) {
            setTimeout(() => {
                setIsExtending(false);
                setSelectionAction(null);
            }, 0);
            window.getSelection()?.removeAllRanges();
        }
    }, [selectionMode, setSelectionAction]);

    if (!selectionMode) return null;

    const handleMove = (e: React.MouseEvent | React.TouchEvent, direction: 'left' | 'right' | 'up' | 'down') => {
        e.preventDefault(); // Prevent focus loss
        e.stopPropagation();
        
        const sel = window.getSelection();
        // @ts-expect-error - 'modify' is standard in WebKit/Blink/Gecko for caret movement
        if (sel && sel.modify) {
            const type = isExtending ? 'extend' : 'move';
            const granularity = (direction === 'left' || direction === 'right') ? 'character' : 'line';
            const dir = (direction === 'left' || direction === 'up') ? 'backward' : 'forward';
            
            try {
                // @ts-expect-error - 'modify' is standard in WebKit/Blink/Gecko for caret movement
                sel.modify(type, dir, granularity);
            } catch (err) {
                console.warn("Cursor movement not supported", err);
            }
        }
    };

    const handleAction = () => {
        if (selectionAction) {
            selectionAction.onComplete();
            setSelectionAction(null);
            setSelectionMode(false);
            setIsKeyboardLocked(false);
        }
    };

    // Common button styles for the navigation pad
    const navBtnClass = "flex items-center justify-center shrink-0 rounded-full bg-slate-100/50 dark:bg-slate-700/50 hover:bg-white dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 shadow-sm border border-slate-200/50 dark:border-slate-600 active:scale-90 transition-all touch-manipulation active:bg-blue-50 dark:active:bg-blue-900/30 active:text-blue-600 dark:active:text-blue-400";
    const btnSizeStyle = { width: 'var(--ds-selection-btn-size, 40px)', height: 'var(--ds-selection-btn-size, 40px)' };
    const iconSizeStyle = { width: 'var(--ds-selection-icon-size, 19px)', height: 'var(--ds-selection-icon-size, 19px)' };

    return (
        <div
            style={{
                gap: 'var(--ds-selection-bar-gap, 6px)',
                paddingLeft: 'var(--ds-selection-bar-px, 10px)',
                paddingRight: 'var(--ds-selection-bar-px, 10px)',
                paddingTop: 'var(--ds-selection-bar-py, 8px)',
                paddingBottom: 'var(--ds-selection-bar-py, 8px)',
            }}
            className="fixed bottom-[calc(var(--ds-status-bar-height,40px)+14px+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-[45] flex items-center rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-white/50 dark:border-slate-700/50 ring-1 ring-black/5 animate-in slide-in-from-bottom-10 fade-in duration-300 select-none max-w-[calc(100vw-16px)] overflow-x-auto no-scrollbar"
        >
            
            {/* Selection Toggle (Shift Behavior) */}
            <button 
                onClick={() => setIsExtending(!isExtending)}
                style={btnSizeStyle}
                className={`flex items-center justify-center shrink-0 rounded-full transition-all active:scale-95 shadow-sm border ${
                    isExtending 
                        ? 'bg-blue-600 text-white border-blue-500 shadow-blue-500/30' 
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
                title={isExtending ? "Selection Mode ON" : "Selection Mode OFF"}
            >
                <MousePointer2 style={iconSizeStyle} className={isExtending ? "fill-current" : ""} strokeWidth={2} />
            </button>

            <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-0.5"></div>

            {/* Navigation Arrows Cluster - Single Line */}
            <div className="flex items-center" style={{ gap: 'var(--ds-selection-bar-gap, 6px)' }}>
                <button 
                    onMouseDown={(e) => handleMove(e, 'left')}
                    onTouchStart={(e) => handleMove(e, 'left')}
                    style={btnSizeStyle}
                    className={navBtnClass}
                >
                    <ArrowLeft style={iconSizeStyle} strokeWidth={2.5} />
                </button>
                
                <button 
                    onMouseDown={(e) => handleMove(e, 'up')}
                    onTouchStart={(e) => handleMove(e, 'up')}
                    style={btnSizeStyle}
                    className={navBtnClass}
                >
                    <ArrowUp style={iconSizeStyle} strokeWidth={2.5} />
                </button>

                <button 
                    onMouseDown={(e) => handleMove(e, 'down')}
                    onTouchStart={(e) => handleMove(e, 'down')}
                    style={btnSizeStyle}
                    className={navBtnClass}
                >
                    <ArrowDown style={iconSizeStyle} strokeWidth={2.5} />
                </button>
                
                <button 
                    onMouseDown={(e) => handleMove(e, 'right')}
                    onTouchStart={(e) => handleMove(e, 'right')}
                    style={btnSizeStyle}
                    className={navBtnClass}
                >
                    <ArrowRight style={iconSizeStyle} strokeWidth={2.5} />
                </button>
            </div>

            <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-0.5"></div>
            
            {/* Clipboard Actions */}
            <div className="flex items-center" style={{ gap: 'var(--ds-selection-bar-gap, 6px)' }}>
                <button 
                    onClick={() => { executeCommand('cut'); setSelectionMode(false); }}
                    style={btnSizeStyle}
                    className={navBtnClass}
                    title="Cut"
                >
                    <Scissors style={iconSizeStyle} strokeWidth={2} />
                </button>
                <button 
                    onClick={() => { executeCommand('copy'); setSelectionMode(false); }}
                    style={btnSizeStyle}
                    className={navBtnClass}
                    title="Copy"
                >
                    <Copy style={iconSizeStyle} strokeWidth={2} />
                </button>
                <button 
                    onClick={() => { handlePasteSpecial('keep-source'); setSelectionMode(false); }}
                    style={btnSizeStyle}
                    className={navBtnClass}
                    title="Paste"
                >
                    <ClipboardPaste style={iconSizeStyle} strokeWidth={2} />
                </button>
            </div>

            <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-0.5"></div>
            
            {/* Action Button (if set) */}
            {selectionAction && (
                <>
                    <button 
                        onClick={handleAction}
                        style={btnSizeStyle}
                        className="flex items-center justify-center shrink-0 rounded-full bg-green-500 hover:bg-green-600 text-white shadow-md shadow-green-500/30 transition-colors active:scale-95 border border-green-600"
                        title={selectionAction.label || "Done"}
                    >
                        <Check style={iconSizeStyle} strokeWidth={3} />
                    </button>
                    <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-0.5"></div>
                </>
            )}

            {/* Close Button */}
            <button 
                onClick={() => {
                    setSelectionMode(false);
                    setIsKeyboardLocked(false);
                    setSelectionAction(null);
                }}
                style={btnSizeStyle}
                className="flex items-center justify-center shrink-0 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors"
                aria-label="Close selection toolbar"
            >
                <X style={iconSizeStyle} strokeWidth={2.5} />
            </button>
        </div>
    );
};
