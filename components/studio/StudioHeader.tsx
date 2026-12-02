import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { 
  FileText, FolderOpen, Save, Printer, Sliders, 
  RotateCcw, RotateCw, Sun, Moon, Download, 
  Eye, HardDrive, FileCode, FileDown
} from 'lucide-react';
import { useEditor } from '../../contexts/EditorContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useFileTab } from '../ribbon/tabs/FileTab/FileTabContext';
import { StudioButton } from './common/StudioButton';
import { StudioDivider } from './common/StudioDivider';
import { StudioDropdown, StudioDropdownItem } from './common/StudioDropdown';
import { buildExportArtifact, triggerArtifactDownload } from '../../utils/exportEngine';
import type { ExportType } from '../../types';

export const StudioHeader: React.FC = () => {
  const { setActiveModal } = useFileTab();
  const { 
    documentTitle, 
    setDocumentTitle, 
    saveStatus, 
    undo,
    redo,
    canUndo,
    canRedo,
    content,
    setContent,
    pageConfig,
    headerContent,
    footerContent,
    footnotes,
    endnotes,
    showToast,
    setShowPageSetup, 
    setShowJsonInspector,
    wordCount, 
    zoom, 
    setZoom,
    editor,
    importFile
  } = useEditor();

  const { theme, toggleTheme } = useTheme();
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [tempTitle, setTempTitle] = useState(documentTitle);
  const [showNewConfirm, setShowNewConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTitleSubmit = () => {
    const trimmed = tempTitle.trim();
    if (trimmed) {
      setDocumentTitle(trimmed);
    } else {
      setTempTitle(documentTitle);
    }
    setIsEditingTitle(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await importFile(file);
      // Reset input so re-uploading the same file triggers change
      e.target.value = '';
    }
  };

  const handleDownload = async (format: Exclude<ExportType, 'pdf'>) => {
    const html = editor ? editor.getHTML() : content;
    try {
      const artifact = await buildExportArtifact(format, html, {
        title: documentTitle || 'Document',
        pageConfig,
        headerContent,
        footerContent,
        footnotes,
        endnotes,
      });
      triggerArtifactDownload(artifact);
      showToast(`Exported "${artifact.filename}" successfully.`, 'success');
    } catch (err) {
      console.error('Studio export failed:', err);
      showToast('Failed to export document.', 'error');
    }
  };

  const documentMenuItems: StudioDropdownItem[] = [
    {
      id: 'new',
      label: 'New Blank Document',
      icon: FileText,
      shortcut: 'Ctrl+N',
      onClick: () => setShowNewConfirm(true)
    },
    {
      id: 'open',
      label: 'Open Document...',
      icon: FolderOpen,
      shortcut: 'Ctrl+O',
      onClick: () => fileInputRef.current?.click()
    },
    {
      id: 'save',
      label: 'Save Snapshot',
      icon: Save,
      shortcut: 'Ctrl+S',
      onClick: () => {
        window.dispatchEvent(new CustomEvent('prodoc:manual-save'));
      }
    },
    { id: 'div1', label: '', divider: true },
    {
      id: 'export-docx',
      label: 'Download as Word (.docx)',
      icon: FileDown,
      onClick: () => handleDownload('docx')
    },
    {
      id: 'export-rtf',
      label: 'Download as Rich Text (.rtf)',
      icon: FileText,
      onClick: () => handleDownload('rtf')
    },
    {
      id: 'export-html',
      label: 'Download as HTML Webpage',
      icon: FileCode,
      onClick: () => handleDownload('html')
    },
    {
      id: 'export-md',
      label: 'Download as Markdown (.md)',
      icon: FileDown,
      onClick: () => handleDownload('md')
    },
    {
      id: 'export-json',
      label: 'Download as Document JSON',
      icon: HardDrive,
      onClick: () => handleDownload('json')
    },
    {
      id: 'export-txt',
      label: 'Download as Plain Text (.txt)',
      icon: FileText,
      onClick: () => handleDownload('txt')
    },
    { id: 'div2', label: '', divider: true },
    {
      id: 'page-setup',
      label: 'Page Setup & Margins...',
      icon: Sliders,
      onClick: () => setShowPageSetup(true)
    },
    {
      id: 'print',
      label: 'Print Document',
      icon: Printer,
      shortcut: 'Ctrl+P',
      onClick: () => setActiveModal('print')
    },
    {
      id: 'inspector',
      label: 'Document JSON Inspector',
      icon: Eye,
      onClick: () => setShowJsonInspector(prev => !prev)
    }
  ];

  return (
    <header className="relative flex items-center justify-between px-3 py-1.5 bg-white dark:bg-[#090d16] border-b border-slate-200/90 dark:border-slate-800/90 select-none flex-shrink-0 z-30">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept=".docx,.html,.htm,.txt,.json,.md" 
        className="hidden" 
      />

      {/* Left: Brand Identity & Document Menu */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="flex items-center gap-2 mr-1">
          {/* Distinctive ProDoc Studio mark */}
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-xs">
            <span className="font-bold text-xs tracking-wider">P</span>
          </div>
          <div className="hidden sm:flex flex-col">
            <div className="flex items-center gap-1.5 leading-none">
              <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                ProDoc
              </span>
              <span className="text-[10px] font-medium tracking-wide uppercase px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
                Studio
              </span>
            </div>
          </div>
        </div>

        {/* Document Action Menu (replaces Office File ribbon) */}
        <StudioDropdown
          label="Document"
          items={documentMenuItems}
          variant="subtle"
          size="sm"
          className="font-medium"
        />

        <StudioDivider />

        {/* Inline Editable Document Title */}
        <div className="flex items-center gap-2 max-w-xs md:max-w-sm">
          {isEditingTitle ? (
            <input
              type="text"
              value={tempTitle}
              onChange={(e) => setTempTitle(e.target.value)}
              onBlur={handleTitleSubmit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleTitleSubmit();
                if (e.key === 'Escape') {
                  setTempTitle(documentTitle);
                  setIsEditingTitle(false);
                }
              }}
              autoFocus
              className="text-xs font-semibold px-2 py-1 rounded border border-indigo-500 dark:border-indigo-400 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none ring-2 ring-indigo-500/20"
            />
          ) : (
            <button
              onClick={() => {
                setTempTitle(documentTitle);
                setIsEditingTitle(true);
              }}
              title="Click to rename document"
              className="text-xs font-semibold px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 truncate transition-colors text-left"
            >
              {documentTitle}
            </button>
          )}

          {/* Auto-save status (anti-pill, subtle typography) */}
          <div className="hidden lg:flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 font-medium">
            <span className={`w-1.5 h-1.5 rounded-full ${saveStatus === 'saved' ? 'bg-emerald-500' : saveStatus === 'saving' ? 'bg-amber-500 animate-pulse' : 'bg-slate-400'}`} />
            <span>{saveStatus === 'saved' ? 'Saved' : saveStatus === 'saving' ? 'Saving...' : 'Unsaved'}</span>
          </div>
        </div>
      </div>

      {/* Middle: Undo / Redo / Print Quick Tools */}
      <div className="hidden md:flex items-center gap-1">
        <StudioButton
          icon={RotateCcw}
          onClick={undo}
          disabled={!canUndo}
          title="Undo"
          shortcut="Ctrl+Z"
          size="sm"
        />
        <StudioButton
          icon={RotateCw}
          onClick={redo}
          disabled={!canRedo}
          title="Redo"
          shortcut="Ctrl+Y"
          size="sm"
        />
        <StudioButton
          icon={Printer}
          onClick={() => setActiveModal('print')}
          title="Print Document"
          shortcut="Ctrl+P"
          size="sm"
        />
      </div>

      {/* Right: Metrics, Zoom, Theme & Quick Export */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        {/* Document Stats Counter */}
        <div className="hidden xl:flex items-center text-[11px] text-slate-500 dark:text-slate-400 px-2 font-mono">
          <span>{wordCount} words</span>
        </div>

        <StudioDivider className="hidden xl:block" />

        {/* Zoom Controls */}
        <div className="hidden sm:flex items-center bg-slate-100 dark:bg-slate-800/70 rounded-md p-0.5 border border-slate-200/80 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
            className="w-5 h-6 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-xs font-semibold cursor-pointer"
            title="Zoom Out"
          >
            -
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="px-1.5 text-[11px] font-mono font-medium text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
            title="Reset Zoom (100%)"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setZoom(Math.min(2.5, zoom + 0.1))}
            className="w-5 h-6 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-xs font-semibold cursor-pointer"
            title="Zoom In"
          >
            +
          </button>
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          title={`Current theme: ${theme}. Click to toggle.`}
          className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
        >
          {theme === 'dark' || theme === 'ocean' ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        {/* Primary Action Button */}
        <StudioButton
          icon={Download}
          label="Export"
          onClick={() => handleDownload('docx')}
          variant="primary"
          size="sm"
          title="Quick Export Word Document (.docx)"
        />
      </div>
      {showNewConfirm && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in overscroll-contain"
          role="dialog"
          aria-modal="true"
          data-modal-backdrop="true"
          onClick={() => setShowNewConfirm(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl p-4 sm:p-5 w-full max-w-xs max-h-[90dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-2">New Blank Document</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mb-4">
              Create a new blank document? Any unsaved edits will be lost.
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowNewConfirm(false)} className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setContent('<p></p>', true, { historyMode: 'immediate' });
                  setDocumentTitle('Untitled Document');
                  setShowNewConfirm(false);
                }}
                className="px-3 py-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white rounded-md font-medium"
              >
                Create New
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </header>
  );
};
