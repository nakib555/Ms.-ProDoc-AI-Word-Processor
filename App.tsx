
import React, { useState, useEffect, useLayoutEffect, useCallback } from 'react';
import Ribbon from './components/Ribbon';
import Editor from './components/Editor';
import StatusBar from './components/StatusBar';
import { ReadModeToolbar } from './components/ribbon/tabs/ViewTab/views/ReadMode/ReadModeToolbar';
import { MobileSelectionToolbar } from './components/MobileSelectionToolbar';
import { CommentsSidebar } from './components/CommentsSidebar';
import { NotesSidebar } from './components/NotesSidebar';
import { JsonDocInspectorSidebar } from './components/JsonDocInspectorSidebar';
import { RibbonTab } from './types';
import { EditorProvider, useEditor } from './contexts/EditorContext';
import { DocumentModelProvider } from './contexts/DocumentModelContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GestureProvider } from './contexts/GestureContext';
import { PageSetupDialog } from './components/ribbon/tabs/LayoutTab/page_setup/Margins/CustomMargin/PageSetupDialog';
import { PageBordersDialog } from './components/ribbon/tabs/DesignTab/page_background/PageBordersDialog';
import { WordCountDialog } from './components/WordCountDialog';
import { SmartArtDialog } from './components/ribbon/tabs/InsertTab/illustrations/SmartArtDialog';
import { FileTabProvider, useFileTab } from './components/ribbon/tabs/FileTab/FileTabContext';
import { FileModal } from './components/ribbon/tabs/FileTab/FileModal';
import { X, CheckCircle2, AlertTriangle, Info, AlertCircle } from 'lucide-react';
import { handleGlobalModalWheel } from './utils/modalScroll';
import { useResponsive } from './hooks/useResponsive';
import { applyDeviceSizingCssVars } from './config/deviceSizing';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<RibbonTab | null>(RibbonTab.HOME);
  const {
    viewMode,
    showPageSetup,
    setShowPageSetup,
    pageSetupInitialTab,
    showPageBordersDialog,
    setShowPageBordersDialog,
    showWordCountDialog,
    setShowWordCountDialog,
    toast,
    dismissToast,
    pageConfig,
    setPageConfig,
    importState,
    importFile,
    undo,
    redo,
    activeEditingArea,
    showDocumentText,
    activeSmartArt,
    showSmartArtDialog,
    smartArtDialogMode,
    closeSmartArtDialog,
  } = useEditor();
  const { setActiveModal } = useFileTab();
  const { deviceType } = useResponsive('print');

  useLayoutEffect(() => {
    applyDeviceSizingCssVars(deviceType);
  }, [deviceType]);

  const handleTabChange = useCallback((tab: RibbonTab) => {
    setActiveTab(prev => prev === tab ? null : tab);
  }, []);

  useEffect(() => {
      const TAB_ALIASES: Record<string, RibbonTab> = {
          'home': RibbonTab.HOME,
          'compose': RibbonTab.HOME,
          'insert': RibbonTab.INSERT,
          'draw': RibbonTab.DRAW,
          'layout': RibbonTab.LAYOUT,
          'page setup': RibbonTab.LAYOUT,
          'design': RibbonTab.DESIGN,
          'styles & themes': RibbonTab.DESIGN,
          'references': RibbonTab.REFERENCES,
          'citations & structure': RibbonTab.REFERENCES,
          'mailings': RibbonTab.MAILINGS,
          'templates & merge': RibbonTab.MAILINGS,
          'review': RibbonTab.REVIEW,
          'review & audit': RibbonTab.REVIEW,
          'view': RibbonTab.VIEW,
          'display': RibbonTab.VIEW,
          'file': RibbonTab.FILE,
          'project': RibbonTab.FILE,
          'equation': RibbonTab.EQUATION,
          'equation studio': RibbonTab.EQUATION,
          'table-design': RibbonTab.TABLE_DESIGN,
          'table studio': RibbonTab.TABLE_DESIGN,
          'table-layout': RibbonTab.TABLE_LAYOUT,
          'table layout': RibbonTab.TABLE_LAYOUT,
          'header-footer': RibbonTab.HEADER_FOOTER,
          'header & footer': RibbonTab.HEADER_FOOTER,
          'smartart-design': RibbonTab.SMARTART_DESIGN,
          'smartart design': RibbonTab.SMARTART_DESIGN,
          'shape-format': RibbonTab.SHAPE_FORMAT,
          'shape format': RibbonTab.SHAPE_FORMAT,
      };
      const validValues = new Set<string>(Object.values(RibbonTab));

      const handleSwitchTab = (e: Event) => {
          const customEvent = e as CustomEvent;
          const raw = customEvent.detail;
          if (typeof raw !== 'string' || !raw.trim()) return;
          const resolved = validValues.has(raw)
              ? (raw as RibbonTab)
              : TAB_ALIASES[raw.trim().toLowerCase()];
          if (resolved) {
              setActiveTab(resolved);
          }
      };
      window.addEventListener('prodoc:switchTab', handleSwitchTab);
      return () => window.removeEventListener('prodoc:switchTab', handleSwitchTab);
  }, []);

  useEffect(() => {
      const handleOpenFile = (e: Event) => {
          const customEvent = e as CustomEvent;
          if (customEvent.detail) {
              importFile(customEvent.detail);
          }
      };
      window.addEventListener('prodoc:open-file', handleOpenFile);
      return () => window.removeEventListener('prodoc:open-file', handleOpenFile);
  }, [importFile]);

  // Intercept Ctrl+P / Cmd+P and global Ctrl+Z / Ctrl+Y / Cmd+Shift+Z shortcuts
  useEffect(() => {
      const handleGlobalKeyDown = (e: KeyboardEvent) => {
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
              e.preventDefault();
              e.stopPropagation();
              setActiveModal('print');
              return;
          }
          if ((e.ctrlKey || e.metaKey) && !e.altKey) {
              const target = e.target as HTMLElement | null;
              const isPlainFormField = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
              if (isPlainFormField) return;

              const key = e.key.toLowerCase();
              if (key === 'z') {
                  e.preventDefault();
                  e.stopPropagation();
                  if (e.shiftKey) {
                      redo();
                  } else {
                      undo();
                  }
              } else if (key === 'y') {
                  e.preventDefault();
                  e.stopPropagation();
                  redo();
              }
          }
      };
      window.addEventListener('keydown', handleGlobalKeyDown, { capture: true });
      window.addEventListener('wheel', handleGlobalModalWheel, { capture: true, passive: false });
      return () => {
        window.removeEventListener('keydown', handleGlobalKeyDown, { capture: true });
        window.removeEventListener('wheel', handleGlobalModalWheel, { capture: true });
      };
  }, [setActiveModal, undo, redo]);

  const isReadMode = viewMode === 'read';

  return (
    <div className="fixed inset-0 flex flex-col bg-[#f8fafc] dark:bg-[#020617] overflow-hidden text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
      
      {isReadMode && <ReadModeToolbar />}

      <div className="flex flex-col flex-1 overflow-hidden relative">
        {/* Top Ribbon */}
        {!isReadMode && (
          <ErrorBoundary>
            <div className="no-print">
              <Ribbon 
                activeTab={activeTab} 
                onTabChange={handleTabChange} 
                placement="top"
              />
            </div>
          </ErrorBoundary>
        )}
        
        <div className={`flex-1 min-h-0 min-w-0 flex overflow-hidden relative z-0 w-full ${(activeEditingArea === 'header' || activeEditingArea === 'footer') && !showDocumentText ? 'hide-document-text-in-hf' : ''}`}>
          <div 
            className="flex-1 min-h-0 min-w-0 flex flex-col overflow-hidden relative bg-[#eef2f6] dark:bg-[#0b1120] transition-[colors,transform] duration-200 ease-out will-change-transform"
            style={{ willChange: 'transform' }}
          >
            <ErrorBoundary>
              <Editor />
            </ErrorBoundary>

            {/* File Import Loading State with Progress Bar and Percentage Indicator */}
            {importState?.active && (
              <div className="absolute inset-0 bg-white/70 dark:bg-slate-900/70 z-50 flex items-center justify-center p-4 sm:p-8 backdrop-blur-md transition-all duration-300 no-print">
                 <div className="flex flex-col items-center w-full max-w-3xl animate-pulse">
                    <h3 className="text-lg sm:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-indigo-500 mb-4 sm:mb-8 animate-pulse text-center">Importing Document...</h3>
                    
                    {/* Ghost Document Effect for Import */}
                    <div className="w-full bg-white/50 dark:bg-slate-800/50 p-5 sm:p-8 rounded-2xl shadow-2xl border border-blue-100/50 dark:border-blue-900/30">
                      <div className="space-y-6">
                        <div className="h-8 bg-slate-200/60 dark:bg-slate-700/60 rounded-md w-2/3"></div>
                        <div className="space-y-3">
                          <div className="h-4 bg-slate-200/60 dark:bg-slate-700/60 rounded w-full overflow-hidden relative">
                             {/* Skeleton progress scanning effect */}
                             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-400/20 to-transparent -translate-x-full animate-[shimmer_2s_infinite]"></div>
                          </div>
                          <div className="h-4 bg-slate-200/60 dark:bg-slate-700/60 rounded w-full overflow-hidden relative">
                             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-400/20 to-transparent -translate-x-full animate-[shimmer_2s_infinite_0.5s]"></div>
                          </div>
                          <div className="h-4 bg-slate-200/60 dark:bg-slate-700/60 rounded w-4/5 overflow-hidden relative">
                             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-400/20 to-transparent -translate-x-full animate-[shimmer_2s_infinite_1s]"></div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-12 w-full max-w-md mx-auto">
                        <p className="text-slate-500 dark:text-slate-400 text-sm text-center leading-relaxed mb-4 min-h-[40px] flex items-center justify-center font-medium">
                          {importState.status || 'Processing file structures...'}
                        </p>
                        
                        {/* Progress Bar Track */}
                        <div className="w-full bg-slate-200/50 dark:bg-slate-700/50 rounded-full h-3 overflow-hidden relative border border-white/50 dark:border-slate-600/50 shadow-inner">
                          <div 
                            className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-full transition-all duration-300 ease-out relative overflow-hidden"
                            style={{ width: `${Math.min(100, Math.max(0, importState.percent))}%` }}
                          >
                             <div className="absolute inset-0 bg-white/20 w-full animate-pulse"></div>
                          </div>
                        </div>
                        <div className="text-center mt-3">
                           <span className="text-sm font-bold font-mono text-indigo-600 dark:text-indigo-400">
                             {Math.round(importState.percent)}% Complete
                           </span>
                        </div>
                      </div>
                    </div>
                 </div>
              </div>
            )}
          </div>
          
          <div className="no-print flex-shrink-0 h-full">
            <CommentsSidebar />
          </div>
          <div className="no-print flex-shrink-0 h-full">
            <NotesSidebar />
          </div>
          <div className="no-print flex-shrink-0 h-full">
            <JsonDocInspectorSidebar />
          </div>
        </div>

      </div>

      <div className="no-print flex-shrink-0">
        <MobileSelectionToolbar />
      </div>

      {/* Bottom Status Bar */}
      {!isReadMode && (
        <div className="no-print flex-shrink-0">
            <StatusBar position="bottom" />
        </div>
      )}


      {/* Global Page Setup Dialog */}
      {showPageSetup && (
        <PageSetupDialog 
            isOpen={showPageSetup}
            initialTab={pageSetupInitialTab}
            onClose={() => setShowPageSetup(false)}
            config={pageConfig}
            onSave={(newConfig) => {
                setPageConfig(newConfig);
                setShowPageSetup(false);
            }}
        />
      )}

      {/* Global Page Borders Dialog */}
      <PageBordersDialog
        isOpen={showPageBordersDialog}
        onClose={() => setShowPageBordersDialog(false)}
      />

      {/* Global Word Count Dialog */}
      <WordCountDialog
        isOpen={showWordCountDialog}
        onClose={() => setShowWordCountDialog(false)}
      />

      {/* Global SmartArt Builder & Hierarchy Editor Dialog */}
      <SmartArtDialog
        isOpen={showSmartArtDialog}
        mode={smartArtDialogMode}
        initialConfig={activeSmartArt}
        onClose={closeSmartArtDialog}
      />

      {/* Non-blocking Accessible Toast Banner */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[calc(var(--ds-status-bar-height,40px)+10px+env(safe-area-inset-bottom))] left-3 right-3 sm:left-auto sm:right-5 z-[120] sm:max-w-sm flex items-center gap-2.5 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl shadow-xl border backdrop-blur-md text-xs font-medium transition-all duration-150 bg-white/95 dark:bg-slate-900/95 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 no-print"
        >
          {toast.type === 'success' && <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />}
          {toast.type === 'warning' && <AlertTriangle size={15} className="text-amber-600 shrink-0" />}
          {toast.type === 'error' && <AlertCircle size={15} className="text-red-600 shrink-0" />}
          {toast.type === 'info' && <Info size={15} className="text-blue-600 shrink-0" />}
          <span className="flex-1 leading-snug">{toast.message}</span>
          <button
            type="button"
            onClick={dismissToast}
            className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            aria-label="Dismiss notification"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Global File Modals (Open, New, Save As, Export, Print, Share) */}
      <FileModal />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ErrorBoundary>
        <ThemeProvider>
          <EditorProvider>
            <DocumentModelProvider>
              <FileTabProvider>
                <GestureProvider>
                  <AppContent />
                </GestureProvider>
              </FileTabProvider>
            </DocumentModelProvider>
          </EditorProvider>
        </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;
