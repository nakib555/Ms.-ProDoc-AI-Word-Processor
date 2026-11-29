import React, { useEffect, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { 
  Plus, Merge, Split, Trash2, ArrowUpDown, FileText, Settings,
  Scaling, Columns3, Repeat, Calculator, Scissors
} from 'lucide-react';
import { clampPointBox } from '../../utils/viewportPosition';
import { getSelectedTableCells } from '../../utils/tableUtils';
import { announceSmartMenuOpen, subscribeSmartMenuOpen } from '../../utils/smartMenuCoordinator';

interface TableContextMenuProps {
  visible: boolean;
  x: number;
  y: number;
  cell: HTMLTableCellElement | null;
  table: HTMLTableElement | null;
  contextMenuRef: React.RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onAction: (action: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void;
}

export const TableContextMenu: React.FC<TableContextMenuProps> = ({
  visible,
  x,
  y,
  table,
  contextMenuRef,
  onClose,
  onAction,
  onKeyDown,
}) => {
  const [clampedPos, setClampedPos] = useState<{ left: number; top: number; maxWidth: number; maxHeight: number }>({
    left: x,
    top: y,
    maxWidth: 320,
    maxHeight: 480,
  });

  useEffect(() => {
    if (visible) {
      announceSmartMenuOpen('table_context_menu');
    }
  }, [visible]);

  useEffect(() => {
    return subscribeSmartMenuOpen('table_context_menu', () => {
      if (visible) onClose();
    });
  }, [visible, onClose]);

  useLayoutEffect(() => {
    if (!visible) return;
    const update = () => {
      const next = clampPointBox(x, y, contextMenuRef.current, {
        fallbackWidth: 235,
        fallbackHeight: 480,
        margin: 8,
        flipOnOverflow: true,
      });
      setClampedPos(next);
    };
    update();
    let observer: ResizeObserver | null = null;
    if (contextMenuRef.current && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => requestAnimationFrame(update));
      observer.observe(contextMenuRef.current);
    }
    window.addEventListener('resize', update);
    window.visualViewport?.addEventListener('resize', update);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', update);
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, [visible, x, y, contextMenuRef]);

  if (!visible) return null;

  const selectedCount = table ? getSelectedTableCells(table).length : 0;
  const mergeLabel = selectedCount > 1 ? `Merge Cells (${selectedCount})` : 'Merge Cells (Right)';
  const isRepeatHeader = table?.getAttribute('data-repeat-header') === 'true';

  return createPortal(
    <div 
      ref={contextMenuRef}
      tabIndex={-1}
      id="table-context-menu"
      data-smart-menu-id="table_context_menu"
      role="menu"
      aria-label="Table context menu"
      className="fixed z-[99999] bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 min-w-[220px] text-xs sm:text-sm overflow-y-auto outline-none transition-all duration-200 ease-out origin-top-left overscroll-contain"
      style={{
        left: clampedPos.left,
        top: clampedPos.top,
        maxWidth: `${clampedPos.maxWidth}px`,
        maxHeight: `${Math.min(480, clampedPos.maxHeight)}px`,
      }}
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={onKeyDown}
    >
      <div id="table-context-menu-title" className="px-3 py-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider select-none border-b border-slate-100 dark:border-slate-700/50 mb-1">
        Table Actions
      </div>
      
      <button 
        id="tcm-btn-insert-row-above"
        type="button"
        onClick={() => onAction('insertRowAbove')}
        className="w-full text-left px-3 py-2 sm:py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2 text-slate-700 dark:text-slate-200"
      >
        <Plus size={15} className="text-emerald-500 dark:text-emerald-400 shrink-0" />
        <span>Insert Row Above</span>
      </button>
      <button 
        id="tcm-btn-insert-row-below"
        type="button"
        onClick={() => onAction('insertRowBelow')}
        className="w-full text-left px-3 py-2 sm:py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2 text-slate-700 dark:text-slate-200"
      >
        <Plus size={15} className="text-emerald-500 dark:text-emerald-400 shrink-0" />
        <span>Insert Row Below</span>
      </button>
      <button 
        id="tcm-btn-insert-col-left"
        type="button"
        onClick={() => onAction('insertColLeft')}
        className="w-full text-left px-3 py-2 sm:py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2 text-slate-700 dark:text-slate-200"
      >
        <Plus size={15} className="text-emerald-500 dark:text-emerald-400 shrink-0" />
        <span>Insert Column Left</span>
      </button>
      <button 
        id="tcm-btn-insert-col-right"
        type="button"
        onClick={() => onAction('insertColRight')}
        className="w-full text-left px-3 py-2 sm:py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2 text-slate-700 dark:text-slate-200"
      >
        <Plus size={15} className="text-emerald-500 dark:text-emerald-400 shrink-0" />
        <span>Insert Column Right</span>
      </button>
      
      <div className="border-t border-slate-100 dark:border-slate-700/50 my-1" />
      
      <button 
        id="tcm-btn-merge-cells"
        type="button"
        onClick={() => onAction('mergeCells')}
        className="w-full text-left px-3 py-2 sm:py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2 text-slate-700 dark:text-slate-200"
      >
        <Merge size={15} className="text-blue-500 dark:text-blue-400 shrink-0" />
        <span>{mergeLabel}</span>
      </button>
      <button 
        id="tcm-btn-split-cells"
        type="button"
        onClick={() => onAction('splitCells')}
        className="w-full text-left px-3 py-2 sm:py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2 text-slate-700 dark:text-slate-200"
      >
        <Split size={15} className="text-blue-500 dark:text-blue-400 shrink-0" />
        <span>Split Cells...</span>
      </button>
      <button 
        id="tcm-btn-split-table"
        type="button"
        onClick={() => onAction('splitTable')}
        className="w-full text-left px-3 py-2 sm:py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2 text-slate-700 dark:text-slate-200"
      >
        <Scissors size={15} className="text-blue-500 dark:text-blue-400 shrink-0" />
        <span>Split Table</span>
      </button>

      <div className="border-t border-slate-100 dark:border-slate-700/50 my-1" />

      <button
        id="tcm-btn-autofit-contents"
        type="button"
        onClick={() => onAction('autoFitContents')}
        className="w-full text-left px-3 py-2 sm:py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2 text-slate-700 dark:text-slate-200"
      >
        <Scaling size={15} className="text-indigo-500 dark:text-indigo-400 shrink-0" />
        <span>AutoFit to Contents</span>
      </button>
      <button
        id="tcm-btn-autofit-window"
        type="button"
        onClick={() => onAction('autoFitWindow')}
        className="w-full text-left px-3 py-2 sm:py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2 text-slate-700 dark:text-slate-200"
      >
        <Scaling size={15} className="text-indigo-500 dark:text-indigo-400 shrink-0" />
        <span>AutoFit to Window</span>
      </button>
      <button
        id="tcm-btn-distribute-cols"
        type="button"
        onClick={() => onAction('distributeCols')}
        className="w-full text-left px-3 py-2 sm:py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2 text-slate-700 dark:text-slate-200"
      >
        <Columns3 size={15} className="text-indigo-500 dark:text-indigo-400 shrink-0" />
        <span>Distribute Columns Evenly</span>
      </button>
      <button
        id="tcm-btn-distribute-rows"
        type="button"
        onClick={() => onAction('distributeRows')}
        className="w-full text-left px-3 py-2 sm:py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2 text-slate-700 dark:text-slate-200"
      >
        <Columns3 size={15} className="text-indigo-500 dark:text-indigo-400 rotate-90 shrink-0" />
        <span>Distribute Rows Evenly</span>
      </button>
      
      <div className="border-t border-slate-100 dark:border-slate-700/50 my-1" />
      
      <button 
        id="tcm-btn-delete-row"
        type="button"
        onClick={() => onAction('deleteRow')}
        className="w-full text-left px-3 py-2 sm:py-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 flex items-center gap-2 text-red-600 dark:text-red-400"
      >
        <Trash2 size={15} className="text-red-500 dark:text-red-400 shrink-0" />
        <span>Delete Row</span>
      </button>
      <button 
        id="tcm-btn-delete-col"
        type="button"
        onClick={() => onAction('deleteCol')}
        className="w-full text-left px-3 py-2 sm:py-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 flex items-center gap-2 text-red-600 dark:text-red-400"
      >
        <Trash2 size={15} className="text-red-500 dark:text-red-400 shrink-0" />
        <span>Delete Column</span>
      </button>
      <button 
        id="tcm-btn-delete-table"
        type="button"
        onClick={() => onAction('deleteTable')}
        className="w-full text-left px-3 py-2 sm:py-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 flex items-center gap-2 text-red-600 dark:text-red-400"
      >
        <Trash2 size={15} className="text-red-500 dark:text-red-400 shrink-0" />
        <span>Delete Table</span>
      </button>
      
      <div className="border-t border-slate-100 dark:border-slate-700/50 my-1" />
      
      <button 
        id="tcm-btn-sort-col"
        type="button"
        onClick={() => onAction('sortColumn')}
        className="w-full text-left px-3 py-2 sm:py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2 text-slate-700 dark:text-slate-200"
      >
        <ArrowUpDown size={15} className="text-indigo-500 dark:text-indigo-400 shrink-0" />
        <span>Sort...</span>
      </button>

      <button 
        id="tcm-btn-formula"
        type="button"
        onClick={() => onAction('openFormula')}
        className="w-full text-left px-3 py-2 sm:py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2 text-slate-700 dark:text-slate-200"
      >
        <Calculator size={15} className="text-emerald-500 dark:text-emerald-400 shrink-0" />
        <span>Formula...</span>
      </button>

      <button 
        id="tcm-btn-repeat-header"
        type="button"
        onClick={() => onAction('toggleRepeatHeader')}
        className="w-full text-left px-3 py-2 sm:py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center justify-between gap-2 text-slate-700 dark:text-slate-200"
      >
        <span className="flex items-center gap-2">
          <Repeat size={15} className="text-indigo-500 dark:text-indigo-400 shrink-0" />
          <span>Repeat Header Rows</span>
        </span>
        {isRepeatHeader && <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">ON</span>}
      </button>
      
      <button 
        id="tcm-btn-toggle-keep-together"
        type="button"
        onClick={() => onAction('toggleKeepTogether')}
        className="w-full text-left px-3 py-2 sm:py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2 text-slate-700 dark:text-slate-200"
      >
        <FileText size={15} className="text-emerald-500 dark:text-emerald-400 shrink-0" />
        <span>Toggle Row Keep-Together</span>
      </button>
      
      <button 
        id="tcm-btn-properties"
        type="button"
        onClick={() => onAction('properties')}
        className="w-full text-left px-3 py-2 sm:py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2 text-slate-700 dark:text-slate-200"
      >
        <Settings size={15} className="text-slate-500 dark:text-slate-400 shrink-0" />
        <span>Table Properties...</span>
      </button>
    </div>,
    document.body
  );
};

