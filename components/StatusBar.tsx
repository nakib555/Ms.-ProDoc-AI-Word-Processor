
import React, { useRef, useEffect, useLayoutEffect, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Minus, Plus, FileText, Globe, Type, Layout, Sun, Moon, Lock, Unlock, ScanText, Droplets } from 'lucide-react';
import { useEditor } from '../contexts/EditorContext';
import { useTheme } from '../contexts/ThemeContext';
import { useGestureContext } from '../contexts/GestureContext';
import { isAnyModalOpen, isEventInsideModal } from '../utils/modalScroll';
import { computeAnchoredPopover } from '../utils/viewportPosition';
import { announceSmartMenuOpen, subscribeSmartMenuOpen } from '../utils/smartMenuCoordinator';

interface StatusBarProps {
  position?: 'top' | 'bottom';
}

const StatusBar: React.FC<StatusBarProps> = ({ position = 'bottom' }) => {

  const {
    wordCount,
    zoom,
    viewMode,
    setViewMode,
    currentPage,
    goToPage,
    totalPages,
    setZoom,
    isKeyboardLocked,
    setIsKeyboardLocked,
    isTableResizerEnabled,
    setIsTableResizerEnabled,
    selectionMode,
    setSelectionMode,
    zoomMode,
    setZoomMode,
    setZoomLayout,
    setPageMovement,
    setShowWordCountDialog,
  } = useEditor();
  const { theme, toggleTheme } = useTheme();
  const { setHudZoom, triggerGestureLock } = useGestureContext();
  const zoomControlsRef = useRef<HTMLDivElement>(null);
  const mobileToolsBtnRef = useRef<HTMLButtonElement>(null);
  const mobileToolsMenuRef = useRef<HTMLDivElement>(null);
  const [showMobileTools, setShowMobileTools] = useState(false);
  const [mobileToolsCoords, setMobileToolsCoords] = useState<{ top: number; left: number; maxHeight: string; maxWidth: string } | null>(null);
  const [showJumpDialog, setShowJumpDialog] = useState(false);
  const [jumpPageInput, setJumpPageInput] = useState('');

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseInt(jumpPageInput, 10);
    if (!isNaN(target) && target >= 1 && target <= totalPages) {
      goToPage(target, { behavior: 'smooth' });
      setShowJumpDialog(false);
      setJumpPageInput('');
    }
  };

  // Double-tap / double-click zoom number to auto-fit page to screen
  const lastZoomTapRef = useRef<number>(0);
  const handleZoomAutoFit = useCallback((e?: React.SyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    triggerGestureLock(350);
    setPageMovement?.('vertical');
    setZoomLayout?.('single');
    setZoomMode('fit-width');
  }, [triggerGestureLock, setPageMovement, setZoomLayout, setZoomMode]);

  const handleZoomTouchEnd = useCallback((e: React.TouchEvent) => {
    const now = Date.now();
    if (now - lastZoomTapRef.current < 320) {
      handleZoomAutoFit(e);
      lastZoomTapRef.current = 0;
    } else {
      lastZoomTapRef.current = now;
    }
  }, [handleZoomAutoFit]);


  useEffect(() => {
    const el = zoomControlsRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (isEventInsideModal(e.target) || isAnyModalOpen()) return;
      e.preventDefault();
      triggerGestureLock(350);
      if (zoomMode !== 'custom') setZoomMode('custom');
      const direction = e.deltaY > 0 ? -1 : 1;
      const next = Math.min(500, Math.max(10, zoom + (direction * 5)));
      setZoom(next);
      setHudZoom(next);
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    
    return () => {
      el.removeEventListener('wheel', handleWheel);
    };
  }, [viewMode, setZoom, zoomMode, setZoomMode, zoom, triggerGestureLock, setHudZoom]);

  const updateMobileToolsCoords = useCallback(() => {
    if (!mobileToolsBtnRef.current) return;
    const rect = mobileToolsBtnRef.current.getBoundingClientRect();
    const pos = computeAnchoredPopover(rect, mobileToolsMenuRef.current, {
      preferredSide: position === 'top' || rect.top < 80 ? 'bottom' : 'top',
      align: 'right',
      margin: 8,
      gap: 8,
      maxWidthPadding: 16,
    });
    setMobileToolsCoords({
      top: pos.top,
      left: pos.left,
      maxHeight: pos.maxHeight,
      maxWidth: pos.maxWidth,
    });
  }, [position]);

  useLayoutEffect(() => {
    if (!showMobileTools) {
      setMobileToolsCoords(null);
      return;
    }
    updateMobileToolsCoords();
    const menuEl = mobileToolsMenuRef.current;
    if (!menuEl || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => updateMobileToolsCoords());
    observer.observe(menuEl);
    return () => observer.disconnect();
  }, [showMobileTools, updateMobileToolsCoords]);

  useEffect(() => {
    if (!showMobileTools) return;
    announceSmartMenuOpen('statusbar-mobile-tools', mobileToolsBtnRef.current);
    const unsub = subscribeSmartMenuOpen('statusbar-mobile-tools', () => setShowMobileTools(false), true);
    let lastInnerWidth = window.innerWidth;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowMobileTools(false);
    };
    const handleOutsidePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (mobileToolsBtnRef.current?.contains(target)) return;
      if (mobileToolsMenuRef.current?.contains(target)) return;
      setShowMobileTools(false);
    };
    const handleWindowResize = () => {
      if (Math.abs(window.innerWidth - lastInnerWidth) >= 2) {
        lastInnerWidth = window.innerWidth;
        setShowMobileTools(false);
      } else {
        requestAnimationFrame(updateMobileToolsCoords);
      }
    };
    const handleScroll = (e: Event) => {
      if (mobileToolsMenuRef.current?.contains(e.target as Node)) return;
      requestAnimationFrame(updateMobileToolsCoords);
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('pointerdown', handleOutsidePointerDown);
    window.addEventListener('resize', handleWindowResize);
    window.visualViewport?.addEventListener('resize', updateMobileToolsCoords);
    window.visualViewport?.addEventListener('scroll', updateMobileToolsCoords);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      unsub();
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('pointerdown', handleOutsidePointerDown);
      window.removeEventListener('resize', handleWindowResize);
      window.visualViewport?.removeEventListener('resize', updateMobileToolsCoords);
      window.visualViewport?.removeEventListener('scroll', updateMobileToolsCoords);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [showMobileTools, updateMobileToolsCoords]);

  const handleMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable) {
      return;
    }
    e.preventDefault();
  };

  return (
    <>
        <div 
          onMouseDown={handleMouseDown}
          data-testid="prodoc-status-bar"
          className={`w-full max-w-full box-border overflow-x-hidden bg-[#f1f5f9] dark:bg-[#0f172a] text-slate-700 dark:text-slate-300 flex items-center justify-between select-none z-30 no-print flex-shrink-0 transition-colors duration-300 ${
            position === 'top'
              ? 'border-b border-slate-300/80 dark:border-slate-800 shadow-[0_1px_3px_rgba(15,23,42,0.05)]'
              : 'border-t border-slate-300/80 dark:border-slate-800 shadow-[0_-1px_3px_rgba(15,23,42,0.05)]'
          }`}
          style={{
            minHeight: 'var(--ds-status-bar-height, 40px)',
            paddingLeft: 'clamp(6px, 2vw, var(--ds-status-bar-px, 16px))',
            paddingRight: 'clamp(6px, 2vw, var(--ds-status-bar-px, 16px))',
            fontSize: 'var(--ds-status-bar-text, 13px)',
            ...(position === 'top' ? { paddingTop: 'env(safe-area-inset-top)' } : { paddingBottom: 'env(safe-area-inset-bottom)' }),
          }}
        >

          <div
            className="flex items-center font-medium min-w-0 shrink h-full"
            style={{ gap: 'clamp(2px, 1.4vw, var(--ds-status-bar-gap, 16px))' }}
          >
            <div 
                className="flex items-center gap-1 sm:gap-1.5 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/80 dark:hover:bg-slate-800 px-1 sm:px-2 py-0.5 rounded cursor-pointer transition-colors whitespace-nowrap active:bg-slate-300 dark:active:bg-slate-700 min-w-0"
                style={{ minHeight: 'clamp(24px, 7.2vw, var(--ds-status-bar-touch, 28px))' }}
                title="Click to jump to page"
                onClick={() => setShowJumpDialog(true)}
            >
                <Layout
                  style={{
                    width: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))',
                    height: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))',
                  }}
                  className="shrink-0 text-indigo-600 dark:text-indigo-400"
                />
                <span className="hidden sm:inline tabular-nums">{viewMode === 'print' ? `Page ${currentPage} of ${totalPages}` : 'Web Layout'}</span>
                <span className="sm:hidden font-semibold tabular-nums" style={{ fontSize: 'clamp(11px, 3.2vw, var(--ds-status-bar-compact-text, 12px))' }}>{viewMode === 'print' ? `${currentPage}/${totalPages}` : 'Web'}</span>
            </div>

            
            <div 
                className="flex items-center gap-1 sm:gap-1.5 hover:bg-slate-200/80 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-all px-1 sm:px-2 py-0.5 rounded active:bg-slate-300 dark:active:bg-slate-700 whitespace-nowrap min-w-0"
                style={{ minHeight: 'clamp(24px, 7.2vw, var(--ds-status-bar-touch, 28px))' }}
                title="Click for detailed statistics"
                onClick={() => setShowWordCountDialog?.(true)}
            >
                <Type
                  style={{
                    width: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))',
                    height: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))',
                  }}
                  className="shrink-0"
                />
                <span className="hidden sm:inline tabular-nums">{wordCount} words</span>
                <span className="sm:hidden font-semibold tabular-nums" style={{ fontSize: 'clamp(11px, 3.2vw, var(--ds-status-bar-compact-text, 12px))' }}>{wordCount}w</span>
            </div>
            
            <span className="hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer transition-colors hidden md:inline whitespace-nowrap">English (US)</span>
          </div>
          
          <div
            className="flex items-center shrink-0 ml-auto pl-1 sm:pl-2"
            style={{ gap: 'clamp(2px, 1.1vw, var(--ds-status-bar-gap, 16px))' }}
          >
            
            {/* Smart Selection Toggle (Mobile Helper) - Only visible on mobile */}
            <button 
                type="button"
                aria-pressed={selectionMode}
                aria-label={selectionMode ? "Disable Smart Select Mode" : "Enable Smart Select Mode"}
                onClick={() => {
                    const newState = !selectionMode;
                    setSelectionMode(newState);
                    setIsKeyboardLocked(newState);
                }}
                style={{
                  minWidth: 'clamp(24px, 7.2vw, var(--ds-status-bar-touch, 28px))',
                  minHeight: 'clamp(24px, 7.2vw, var(--ds-status-bar-touch, 28px))',
                }}
                className={`md:hidden p-1 sm:p-1.5 rounded transition-all flex items-center justify-center gap-1 shrink-0 ${selectionMode ? 'text-indigo-400 bg-indigo-900/20 ring-1 ring-indigo-500/50' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/80 dark:hover:bg-slate-800'}`}
                title={selectionMode ? "Disable Smart Select Mode" : "Enable Smart Select Mode (Tap to Extend Selection)"}
            >
                <ScanText style={{ width: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))', height: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))' }} />
                <span className="hidden sm:inline font-medium" style={{ fontSize: 'var(--ds-status-bar-compact-text, 12px)' }}>{selectionMode ? 'Selecting' : 'Select'}</span>
            </button>

            {/* Keyboard & Table Resize Lock - Only visible on mobile */}
            <div className="relative md:hidden flex items-center shrink-0">
              <button
                  ref={mobileToolsBtnRef}
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={showMobileTools}
                  aria-label="Mobile Tools"
                  onClick={() => setShowMobileTools(prev => !prev)}
                  style={{
                    minWidth: 'clamp(24px, 7.2vw, var(--ds-status-bar-touch, 28px))',
                    minHeight: 'clamp(24px, 7.2vw, var(--ds-status-bar-touch, 28px))',
                  }}
                  className={`p-1 sm:p-1.5 rounded transition-all flex items-center justify-center gap-1 ${showMobileTools || isKeyboardLocked || isTableResizerEnabled ? 'text-blue-500 dark:text-blue-400 bg-blue-100/70 dark:bg-blue-900/20 ring-1 ring-blue-500/30' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800'}`}
                  title="Mobile Tools"
              >
                  {(isKeyboardLocked || isTableResizerEnabled) ? (
                    <Lock style={{ width: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))', height: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))' }} />
                  ) : (
                    <Unlock style={{ width: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))', height: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))' }} />
                  )}
              </button>
              {showMobileTools && createPortal(
                  <div
                    ref={mobileToolsMenuRef}
                    role="menu"
                    data-smart-menu-id="statusbar-mobile-tools"
                    aria-label="Mobile Tools"
                    className="fixed z-[9999] p-1.5 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-xl flex flex-wrap items-center gap-1.5 sm:gap-2 whitespace-nowrap overflow-x-auto"
                    style={{
                      top: mobileToolsCoords ? mobileToolsCoords.top : -9999,
                      left: mobileToolsCoords ? mobileToolsCoords.left : -9999,
                      maxWidth: mobileToolsCoords?.maxWidth ?? 'calc(100vw - 16px)',
                      maxHeight: mobileToolsCoords?.maxHeight ?? '60dvh',
                      visibility: mobileToolsCoords ? 'visible' : 'hidden',
                      opacity: mobileToolsCoords ? 1 : 0,
                      pointerEvents: mobileToolsCoords ? 'auto' : 'none',
                      transition: mobileToolsCoords ? 'opacity 100ms ease-out' : 'none',
                    }}
                  >
                    <button
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={isKeyboardLocked}
                      onClick={() => { setIsKeyboardLocked(!isKeyboardLocked); setShowMobileTools(false); }}
                      className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-medium transition-all active:scale-95 shrink-0 ${isKeyboardLocked ? 'bg-red-500/20 text-red-600 dark:text-red-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600'}`}
                    >
                      {isKeyboardLocked ? <Lock size={12} /> : <Unlock size={12} />}
                      Keyboard
                    </button>
                    <button
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={isTableResizerEnabled}
                      onClick={() => { setIsTableResizerEnabled(!isTableResizerEnabled); setShowMobileTools(false); }}
                      className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-medium transition-all active:scale-95 shrink-0 ${isTableResizerEnabled ? 'bg-blue-500/20 text-blue-600 dark:text-blue-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600'}`}
                    >
                      {isTableResizerEnabled ? <Lock size={12} /> : <Unlock size={12} />}
                      {isTableResizerEnabled ? 'Table Resize Locked' : 'Lock Table Resize'}
                    </button>
                  </div>,
                document.body
              )}
            </div>

            <button 
                type="button"
                aria-label={theme === 'light' ? "Switch to Dark Mode" : theme === 'dark' ? "Switch to Ocean Mode" : "Switch to Light Mode"}
                onClick={toggleTheme}
                style={{
                  minWidth: 'clamp(24px, 7.2vw, var(--ds-status-bar-touch, 28px))',
                  minHeight: 'clamp(24px, 7.2vw, var(--ds-status-bar-touch, 28px))',
                }}
                className={`transition-colors p-1 rounded flex items-center justify-center shrink-0 ${theme === 'ocean' ? 'text-blue-500 hover:text-blue-400' : 'text-slate-500 dark:text-slate-400 hover:text-amber-500 dark:hover:text-yellow-400'}`}
                title={theme === 'light' ? "Switch to Dark Mode" : theme === 'dark' ? "Switch to Ocean Mode" : "Switch to Light Mode"}
            >
                {theme === 'light' ? (
                  <Moon style={{ width: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))', height: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))' }} />
                ) : theme === 'dark' ? (
                  <Droplets style={{ width: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))', height: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))' }} />
                ) : (
                  <Sun style={{ width: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))', height: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))' }} />
                )}
            </button>

            {/* View Modes - Desktop (Grouped) */}
            <div className="hidden sm:flex items-center bg-slate-200/80 dark:bg-slate-800 rounded-md p-0.5 border border-slate-300/80 dark:border-slate-700 shrink-0" role="group" aria-label="View Mode">
                 <button 
                    type="button"
                    aria-pressed={viewMode === 'print'}
                    aria-label="Print Layout"
                    onClick={() => setViewMode('print')} 
                    className={`p-1 rounded flex items-center justify-center transition-all ${viewMode === 'print' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                    title="Print Layout"
                 >
                    <FileText style={{ width: 'var(--ds-status-bar-icon, 16px)', height: 'var(--ds-status-bar-icon, 16px)' }} />
                 </button>
                 <button 
                    type="button"
                    aria-pressed={viewMode === 'web'}
                    aria-label="Web Layout"
                    onClick={() => setViewMode('web')} 
                    className={`p-1 rounded flex items-center justify-center transition-all ${viewMode === 'web' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                    title="Web Layout"
                 >
                    <Globe style={{ width: 'var(--ds-status-bar-icon, 16px)', height: 'var(--ds-status-bar-icon, 16px)' }} />
                 </button>
            </div>

            {/* View Mode Toggle - Mobile (Single Button) */}
            <button 
                type="button"
                aria-pressed={viewMode === 'web'}
                aria-label={viewMode === 'print' ? "Switch to Web Layout" : "Switch to Print Layout"}
                onClick={() => setViewMode(prev => prev === 'print' ? 'web' : 'print')}
                style={{
                  minWidth: 'clamp(24px, 7.2vw, var(--ds-status-bar-touch, 28px))',
                  minHeight: 'clamp(24px, 7.2vw, var(--ds-status-bar-touch, 28px))',
                }}
                className={`sm:hidden p-1 sm:p-1.5 rounded transition-all flex items-center justify-center shrink-0 ${viewMode === 'web' ? 'text-blue-600 dark:text-blue-400 bg-blue-100/60 dark:bg-blue-900/20 ring-1 ring-blue-500/30' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/80 dark:hover:bg-slate-800'}`}
                title={viewMode === 'print' ? "Switch to Web Layout" : "Switch to Print Layout"}
            >
                {viewMode === 'print' ? (
                  <FileText style={{ width: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))', height: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))' }} />
                ) : (
                  <Globe style={{ width: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))', height: 'clamp(13px, 3.8vw, var(--ds-status-bar-icon, 16px))' }} />
                )}
            </button>

            {/* Zoom Controls - Fluid across 320px to 4K */}
            <div 
                ref={zoomControlsRef}
                className="flex items-center gap-0.5 sm:gap-2 lg:gap-3 cursor-ew-resize hover:bg-slate-200/70 dark:hover:bg-slate-800/50 rounded-lg px-0.5 sm:px-1 transition-colors select-none shrink-0"
                title="Scroll to Zoom · Double-click zoom percentage to auto-fit screen"
            >
                <div className="h-4 w-[1px] bg-slate-300 dark:bg-slate-700 mx-1 hidden sm:block"></div>
                <button 
                    type="button"
                    aria-label="Zoom Out"
                    onClick={() => {
                        triggerGestureLock(350);
                        if (zoomMode !== 'custom') setZoomMode('custom');
                        const next = Math.max(10, zoom - 10);
                        setZoom(next);
                        setHudZoom(next);
                    }}
                    style={{
                      minWidth: 'clamp(22px, 6.8vw, var(--ds-status-bar-touch, 28px))',
                      minHeight: 'clamp(24px, 7.2vw, var(--ds-status-bar-touch, 28px))',
                    }}
                    className="hover:bg-slate-200 dark:hover:bg-slate-800 p-0.5 sm:p-1 rounded-full text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors flex items-center justify-center" 
                    title="Zoom Out"
                >
                    <Minus style={{ width: 'clamp(12px, 3.6vw, var(--ds-status-bar-icon, 16px))', height: 'clamp(12px, 3.6vw, var(--ds-status-bar-icon, 16px))' }} />
                </button>
                
                <div className="items-center gap-2 group relative hidden md:flex">
                    <input 
                        type="range" 
                        min="10" 
                        max="500" 
                        value={zoom} 
                        aria-label="Zoom Level"
                        onChange={(e) => {
                            triggerGestureLock(350);
                            if (zoomMode !== 'custom') setZoomMode('custom');
                            const next = Number(e.target.value);
                            setZoom(next);
                            setHudZoom(next);
                        }}
                        className="w-16 lg:w-24 h-1 bg-slate-300 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600 hover:accent-indigo-500"
                        title="Zoom Level"
                    />
                </div>
                
                <button 
                    type="button"
                    onDoubleClick={handleZoomAutoFit}
                    onTouchEnd={handleZoomTouchEnd}
                    aria-label="Zoom percentage, double-click to auto-fit page width"
                    style={{
                      minWidth: 'clamp(34px, 10.5vw, var(--ds-status-bar-zoom-w, 54px))',
                      minHeight: 'clamp(24px, 7.2vw, var(--ds-status-bar-touch, 28px))',
                      fontSize: 'clamp(11px, 3.2vw, var(--ds-status-bar-compact-text, 12px))',
                    }}
                    className="text-center sm:text-right font-semibold tabular-nums text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center justify-center sm:justify-end gap-1 cursor-pointer"
                    title="Double-click zoom percentage to auto-fit screen"
                >
                    <span className="text-slate-500 dark:text-slate-400 font-semibold text-[9px] uppercase tracking-tighter hidden sm:inline">
                        {zoomMode === 'fit-width' ? 'Fit' : zoomMode === 'fit-page' ? 'Page' : ''}
                    </span>
                    <span>{Number(zoom).toFixed(0)}%</span>
                </button>
                
                <button 
                    type="button"
                    aria-label="Zoom In"
                    onClick={() => {
                        triggerGestureLock(350);
                        if (zoomMode !== 'custom') setZoomMode('custom');
                        const next = Math.min(500, zoom + 10);
                        setZoom(next);
                        setHudZoom(next);
                    }}
                    style={{
                      minWidth: 'clamp(22px, 6.8vw, var(--ds-status-bar-touch, 28px))',
                      minHeight: 'clamp(24px, 7.2vw, var(--ds-status-bar-touch, 28px))',
                    }}
                    className="hover:bg-slate-200 dark:hover:bg-slate-800 p-0.5 sm:p-1 rounded-full text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors flex items-center justify-center" 
                    title="Zoom In"
                >
                    <Plus style={{ width: 'clamp(12px, 3.6vw, var(--ds-status-bar-icon, 16px))', height: 'clamp(12px, 3.6vw, var(--ds-status-bar-icon, 16px))' }} />
                </button>
            </div>
          </div>
        </div>

        {showJumpDialog && createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-3 sm:p-4 animate-in fade-in duration-150 overscroll-contain"
            role="dialog"
            aria-modal="true"
            data-modal-backdrop="true"
            onClick={() => { setShowJumpDialog(false); setJumpPageInput(''); }}
          >
            <div
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-2xl max-w-xs w-full max-h-[90dvh] overflow-y-auto text-slate-900 dark:text-slate-100"
              onClick={(e) => e.stopPropagation()}
            >
              <h4 className="text-sm font-bold mb-1">Go to Page</h4>
              <p className="text-xs text-slate-500 mb-3">Enter page number (1 to {totalPages}):</p>
              <form onSubmit={handleJumpSubmit} className="flex flex-col gap-3">
                <input
                  type="number"
                  min="1"
                  max={totalPages}
                  autoFocus
                  value={jumpPageInput}
                  onChange={(e) => setJumpPageInput(e.target.value)}
                  placeholder={`1 - ${totalPages}`}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono text-center focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => { setShowJumpDialog(false); setJumpPageInput(''); }}
                    className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm"
                  >
                    Jump
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};


export { StatusBar };
export default React.memo(StatusBar);
