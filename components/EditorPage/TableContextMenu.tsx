import React, { useEffect, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Plus, Merge, Split, Trash2, ArrowUpDown, FileText, Settings,
  Scaling, Columns3, Repeat, Calculator, Scissors, X, Table2
} from 'lucide-react';
import { clampPointBox } from '../../utils/viewportPosition';
import { buildTableGrid, getSelectedTableCells } from '../../utils/tableUtils';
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
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [clampedPos, setClampedPos] = useState<{ left: number; top: number; maxWidth: number; maxHeight: number }>({
    left: x,
    top: y,
    maxWidth: 320,
    maxHeight: 480,
  });

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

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
    if (!visible || isMobile) return;
    const update = () => {
      const next = clampPointBox(x, y, contextMenuRef.current, {
        fallbackWidth: 244,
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
  }, [visible, isMobile, x, y, contextMenuRef]);

  if (!visible) return null;

  const selectedCount = table ? getSelectedTableCells(table).length : 0;
  const mergeLabel = selectedCount > 1 ? `Merge Cells (${selectedCount})` : 'Merge Cells (Right)';
  const isRepeatHeader = table?.getAttribute('data-repeat-header') === 'true';
  const grid = table ? buildTableGrid(table) : null;
  const dimensionsLabel = grid ? `${grid.rows.length}×${grid.colCount}` : '';

  const itemClass = isMobile
    ? 'w-full text-left px-3.5 py-2.5 min-h-[44px] rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 active:scale-[0.99] flex items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors'
    : 'w-full text-left px-3 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2 text-slate-700 dark:text-slate-200 transition-colors';

  const dangerItemClass = isMobile
    ? 'w-full text-left px-3.5 py-2.5 min-h-[44px] rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 active:scale-[0.99] flex items-center gap-3 text-sm font-medium text-red-600 dark:text-red-400 transition-colors'
    : 'w-full text-left px-3 py-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 flex items-center gap-2 text-red-600 dark:text-red-400 transition-colors';

  const menuActions = (
    <>
      <div className={isMobile ? 'grid grid-cols-2 gap-1.5 px-1' : ''}>
        <button id="tcm-btn-insert-row-above" type="button" onClick={() => onAction('insertRowAbove')} className={itemClass}>
          <Plus size={15} className="text-emerald-500 dark:text-emerald-400 shrink-0" />
          <span>{isMobile ? 'Row Above' : 'Insert Row Above'}</span>
        </button>
        <button id="tcm-btn-insert-row-below" type="button" onClick={() => onAction('insertRowBelow')} className={itemClass}>
          <Plus size={15} className="text-emerald-500 dark:text-emerald-400 shrink-0" />
          <span>{isMobile ? 'Row Below' : 'Insert Row Below'}</span>
        </button>
        <button id="tcm-btn-insert-col-left" type="button" onClick={() => onAction('insertColLeft')} className={itemClass}>
          <Plus size={15} className="text-emerald-500 dark:text-emerald-400 shrink-0" />
          <span>{isMobile ? 'Col Left' : 'Insert Column Left'}</span>
        </button>
        <button id="tcm-btn-insert-col-right" type="button" onClick={() => onAction('insertColRight')} className={itemClass}>
          <Plus size={15} className="text-emerald-500 dark:text-emerald-400 shrink-0" />
          <span>{isMobile ? 'Col Right' : 'Insert Column Right'}</span>
        </button>
      </div>

      <div className="border-t border-slate-100 dark:border-slate-700/50 my-1.5" />

      <div className={isMobile ? 'space-y-0.5 px-1' : ''}>
        <button id="tcm-btn-merge-cells" type="button" onClick={() => onAction('mergeCells')} className={itemClass}>
          <Merge size={15} className="text-blue-500 dark:text-blue-400 shrink-0" />
          <span>{mergeLabel}</span>
        </button>
        <button id="tcm-btn-split-cells" type="button" onClick={() => onAction('splitCells')} className={itemClass}>
          <Split size={15} className="text-blue-500 dark:text-blue-400 shrink-0" />
          <span>Split Cells...</span>
        </button>
        <button id="tcm-btn-split-table" type="button" onClick={() => onAction('splitTable')} className={itemClass}>
          <Scissors size={15} className="text-blue-500 dark:text-blue-400 shrink-0" />
          <span>Split Table</span>
        </button>
      </div>

      <div className="border-t border-slate-100 dark:border-slate-700/50 my-1.5" />

      <div className={isMobile ? 'space-y-0.5 px-1' : ''}>
        <button id="tcm-btn-autofit-contents" type="button" onClick={() => onAction('autoFitContents')} className={itemClass}>
          <Scaling size={15} className="text-indigo-500 dark:text-indigo-400 shrink-0" />
          <span>AutoFit to Contents</span>
        </button>
        <button id="tcm-btn-autofit-window" type="button" onClick={() => onAction('autoFitWindow')} className={itemClass}>
          <Scaling size={15} className="text-indigo-500 dark:text-indigo-400 shrink-0" />
          <span>AutoFit to Window</span>
        </button>
        <button id="tcm-btn-distribute-cols" type="button" onClick={() => onAction('distributeCols')} className={itemClass}>
          <Columns3 size={15} className="text-indigo-500 dark:text-indigo-400 shrink-0" />
          <span>Distribute Columns Evenly</span>
        </button>
        <button id="tcm-btn-distribute-rows" type="button" onClick={() => onAction('distributeRows')} className={itemClass}>
          <Columns3 size={15} className="text-indigo-500 dark:text-indigo-400 rotate-90 shrink-0" />
          <span>Distribute Rows Evenly</span>
        </button>
      </div>

      <div className="border-t border-slate-100 dark:border-slate-700/50 my-1.5" />

      <div className={isMobile ? 'space-y-0.5 px-1' : ''}>
        <button id="tcm-btn-sort-col" type="button" onClick={() => onAction('sortColumn')} className={itemClass}>
          <ArrowUpDown size={15} className="text-indigo-500 dark:text-indigo-400 shrink-0" />
          <span>Sort...</span>
        </button>
        <button id="tcm-btn-formula" type="button" onClick={() => onAction('openFormula')} className={itemClass}>
          <Calculator size={15} className="text-emerald-500 dark:text-emerald-400 shrink-0" />
          <span>Formula...</span>
        </button>
        <button
          id="tcm-btn-repeat-header"
          type="button"
          onClick={() => onAction('toggleRepeatHeader')}
          className={`${itemClass} justify-between`}
        >
          <span className="flex items-center gap-2 sm:gap-3">
            <Repeat size={15} className="text-indigo-500 dark:text-indigo-400 shrink-0" />
            <span>Repeat Header Rows</span>
          </span>
          {isRepeatHeader && <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">ON</span>}
        </button>
        <button id="tcm-btn-toggle-keep-together" type="button" onClick={() => onAction('toggleKeepTogether')} className={itemClass}>
          <FileText size={15} className="text-emerald-500 dark:text-emerald-400 shrink-0" />
          <span>Toggle Row Keep-Together</span>
        </button>
        <button id="tcm-btn-properties" type="button" onClick={() => onAction('properties')} className={itemClass}>
          <Settings size={15} className="text-slate-500 dark:text-slate-400 shrink-0" />
          <span>Table Properties...</span>
        </button>
      </div>

      <div className="border-t border-slate-100 dark:border-slate-700/50 my-1.5" />

      <div className={isMobile ? 'grid grid-cols-3 gap-1.5 px-1' : ''}>
        <button id="tcm-btn-delete-row" type="button" onClick={() => onAction('deleteRow')} className={dangerItemClass}>
          <Trash2 size={15} className="text-red-500 dark:text-red-400 shrink-0" />
          <span>{isMobile ? 'Del Row' : 'Delete Row'}</span>
        </button>
        <button id="tcm-btn-delete-col" type="button" onClick={() => onAction('deleteCol')} className={dangerItemClass}>
          <Trash2 size={15} className="text-red-500 dark:text-red-400 shrink-0" />
          <span>{isMobile ? 'Del Col' : 'Delete Column'}</span>
        </button>
        <button id="tcm-btn-delete-table" type="button" onClick={() => onAction('deleteTable')} className={dangerItemClass}>
          <Trash2 size={15} className="text-red-500 dark:text-red-400 shrink-0" />
          <span>{isMobile ? 'Del Table' : 'Delete Table'}</span>
        </button>
      </div>
    </>
  );

  if (isMobile) {
    return createPortal(
      <div
        className="fixed inset-0 z-[99999] bg-slate-950/45 backdrop-blur-[2px] flex items-end justify-center animate-in fade-in duration-150"
        onClick={onClose}
      >
        <div
          ref={contextMenuRef}
          tabIndex={-1}
          id="table-context-menu"
          data-smart-menu-id="table_context_menu"
          role="dialog"
          aria-modal="true"
          aria-label="Table context menu"
          className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl shadow-2xl border-t border-slate-200 dark:border-slate-700 max-h-[82dvh] flex flex-col overflow-hidden pb-[calc(10px+env(safe-area-inset-bottom))] outline-none"
          onClick={(e) => e.stopPropagation()}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={onKeyDown}
        >
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 mx-auto mt-2.5 mb-1 shrink-0" />
          <div
            id="table-context-menu-title"
            className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 shrink-0"
          >
            <div className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
              <Table2 size={15} className="text-blue-600 dark:text-blue-400" />
              <span className="text-xs font-bold uppercase tracking-wider">Table Actions</span>
              {dimensionsLabel && (
                <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                  · {dimensionsLabel}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Table Actions"
              className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X size={16} />
            </button>
          </div>
          <div className="overflow-y-auto overscroll-contain p-2 space-y-1">
            {menuActions}
          </div>
        </div>
      </div>,
      document.body
    );
  }

  return createPortal(
    <div
      ref={contextMenuRef}
      tabIndex={-1}
      id="table-context-menu"
      data-smart-menu-id="table_context_menu"
      role="menu"
      aria-label="Table context menu"
      className="fixed z-[99999] bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 min-w-[232px] text-xs sm:text-sm overflow-y-auto outline-none transition-all duration-150 ease-out origin-top-left overscroll-contain"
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
      <div
        id="table-context-menu-title"
        className="px-3 py-1.5 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider select-none border-b border-slate-100 dark:border-slate-700/50 mb-1 flex items-center justify-between"
      >
        <span>Table Actions</span>
        {dimensionsLabel && <span className="font-mono">{dimensionsLabel}</span>}
      </div>
      {menuActions}
    </div>,
    document.body
  );
};
