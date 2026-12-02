/* eslint-disable react-hooks/immutability */
import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft, ChevronRight, Plus, Merge, Split, SlidersHorizontal,
  Trash2, X, Table2, Scaling, Columns3, ArrowUp, ArrowDown,
  Repeat, FileText, ArrowUpDown, Calculator, Settings, Lock, Unlock,
  PaintBucket, Scissors, Square, Rows3, Columns2, Grid2x2, Check
} from 'lucide-react';
import {
  buildTableGrid,
  clearSelectedCellHighlights,
  deleteTableColumn,
  deleteTableRow,
  distributeTableColumns,
  distributeTableRows,
  ensureEditorHasBlock,
  focusTableCellLikeWord,
  getCellGridPosition,
  getCellsInLogicalColumn,
  getSelectedTableCells,
  insertTableColumn,
  insertTableRow,
  mergeTableCells,
  moveTableRow,
  selectTableTarget,
  splitTableAtRow,
  toggleRepeatHeaderRow,
} from '../../utils/tableUtils';
import { WordColorPicker, normalizeHex } from '../common/WordColorPicker';

export interface MobileTableControllerProps {
  table: HTMLTableElement;
  editorEl: HTMLElement | null;
  isResizeLocked: boolean;
  onToggleResizeLock: () => void;
  onCommitContent: () => void;
  onOpenProperties: () => void;
  onOpenSplitCells: (cell: HTMLTableCellElement, hasMulti: boolean) => void;
  onOpenSort: (cell: HTMLTableCellElement) => void;
  onOpenFormula: (cell: HTMLTableCellElement) => void;
  onTableDeleted: () => void;
}

type ControllerTab = 'structure' | 'size' | 'style';

const QUICK_CELL_SHADES = [
  { hex: '#f8fafc', label: 'Soft Tint' },
  { hex: '#eff6ff', label: 'Ice Blue' },
  { hex: '#ecfdf5', label: 'Mint' },
  { hex: '#fefce8', label: 'Cream' },
  { hex: '#fef2f2', label: 'Rose Tint' },
  { hex: '#1e293b', label: 'Slate Header' },
];

export const MobileTableController: React.FC<MobileTableControllerProps> = ({
  table,
  editorEl,
  isResizeLocked,
  onToggleResizeLock,
  onCommitContent,
  onOpenProperties,
  onOpenSplitCells,
  onOpenSort,
  onOpenFormula,
  onTableDeleted,
}) => {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [shadingOpen, setShadingOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ControllerTab>('structure');
  const [tick, setTick] = useState(0);
  const [rememberedCell, setRememberedCell] = useState<HTMLTableCellElement | null>(null);

  const bump = useCallback(() => setTick((t) => t + 1), []);

  const readSelectionCell = useCallback((): HTMLTableCellElement | null => {
    const sel = typeof window !== 'undefined' ? window.getSelection() : null;
    if (sel && sel.rangeCount > 0) {
      const anchor = sel.anchorNode;
      const el = anchor instanceof Element ? anchor : anchor?.parentElement;
      const cell = el?.closest('td, th') as HTMLTableCellElement | null;
      if (cell && table.contains(cell)) {
        return cell;
      }
    }
    const marked = table.querySelector('td.selectedCell, th.selectedCell') as HTMLTableCellElement | null;
    if (marked) return marked;
    return null;
  }, [table]);

  useEffect(() => {
    const sync = () => {
      const next = readSelectionCell();
      if (next) setRememberedCell(next);
      bump();
    };
    sync();
    document.addEventListener('selectionchange', sync);
    return () => document.removeEventListener('selectionchange', sync);
  }, [readSelectionCell, bump]);

  const liveSelectionCell = readSelectionCell();
  const activeCell =
    liveSelectionCell ||
    (rememberedCell && table.contains(rememberedCell) ? rememberedCell : null) ||
    (table.querySelector('td, th') as HTMLTableCellElement | null);
  const grid = buildTableGrid(table);
  const cellPos = activeCell ? getCellGridPosition(table, activeCell) : null;
  const selectedCells = getSelectedTableCells(table);
  const selectedCount = selectedCells.length;
  const isRepeatHeader = table.getAttribute('data-repeat-header') === 'true';
  const isKeepTogether =
    table.classList.contains('table-row-keep-together') ||
    table.rows[0]?.getAttribute('data-cant-split') === 'true';

  const currentShading = activeCell
    ? normalizeHex(activeCell.style.backgroundColor) || 'transparent'
    : 'transparent';

  const rowEl = activeCell?.closest('tr') as HTMLTableRowElement | null;
  const currentColPx = activeCell ? Math.round(activeCell.getBoundingClientRect().width || activeCell.offsetWidth || 0) : 0;
  const currentRowPx = rowEl ? Math.round(rowEl.getBoundingClientRect().height || rowEl.offsetHeight || 0) : 0;

  const flatCells = Array.from(table.querySelectorAll('td, th')) as HTMLTableCellElement[];
  const currentFlatIndex = activeCell ? flatCells.indexOf(activeCell) : -1;

  const stepCell = (direction: -1 | 1) => {
    if (flatCells.length === 0) return;
    let nextIdx = currentFlatIndex === -1 ? 0 : currentFlatIndex + direction;
    if (nextIdx < 0) nextIdx = 0;
    if (nextIdx >= flatCells.length) {
      if (direction === 1 && activeCell) {
        const addedRow = insertTableRow(table, activeCell, 'below');
        if (addedRow?.cells[0]) {
          setRememberedCell(addedRow.cells[0] as HTMLTableCellElement);
          onCommitContent();
          bump();
        }
      }
      return;
    }
    const nextCell = flatCells[nextIdx];
    clearSelectedCellHighlights(table);
    setRememberedCell(nextCell);
    focusTableCellLikeWord(nextCell, true);
    bump();
  };

  const applyCellShading = (color: string) => {
    const targets = selectedCells.length > 0 ? selectedCells : activeCell ? [activeCell] : [];
    if (targets.length === 0) return;
    targets.forEach((c) => {
      if (color === 'transparent') {
        c.style.backgroundColor = '';
        c.removeAttribute('data-cell-shading');
      } else {
        c.style.backgroundColor = color;
        c.setAttribute('data-cell-shading', color);
      }
    });
    onCommitContent();
    bump();
  };

  const adjustColumnWidth = (deltaPx: number) => {
    if (!cellPos) return;
    table.style.tableLayout = 'fixed';
    if (!table.style.width) {
      table.style.width = `${Math.max(120, table.offsetWidth)}px`;
    }
    const maxW = editorEl ? Math.max(200, editorEl.offsetWidth) : 640;
    const colCells = getCellsInLogicalColumn(table, cellPos.colIndex);
    const singleSpan = colCells.find((c) => (c.colSpan || 1) === 1) || activeCell;
    const baseW = singleSpan ? (parseFloat(singleSpan.style.width) || singleSpan.offsetWidth || 100) : 100;
    const nextW = Math.max(36, Math.min(maxW, Math.round(baseW + deltaPx)));
    colCells.forEach((c) => {
      if ((c.colSpan || 1) === 1) {
        c.style.width = `${nextW}px`;
        c.style.minWidth = '';
      }
    });
    onCommitContent();
    bump();
  };

  const adjustRowHeight = (deltaPx: number) => {
    if (!rowEl) return;
    const baseH = parseFloat(rowEl.style.height) || rowEl.offsetHeight || 36;
    const nextH = Math.max(24, Math.min(480, Math.round(baseH + deltaPx)));
    rowEl.style.height = `${nextH}px`;
    onCommitContent();
    bump();
  };

  const handleToggleKeepTogether = () => {
    const next = !isKeepTogether;
    if (next) {
      table.classList.add('table-row-keep-together');
    } else {
      table.classList.remove('table-row-keep-together');
    }
    Array.from(table.rows).forEach((row) => {
      if (next) {
        row.style.pageBreakInside = 'avoid';
        row.style.breakInside = 'avoid';
        row.setAttribute('data-cant-split', 'true');
        row.classList.add('table-row-keep-together');
      } else {
        row.style.pageBreakInside = 'auto';
        row.style.breakInside = 'auto';
        row.removeAttribute('data-cant-split');
        row.classList.remove('table-row-keep-together');
      }
    });
    onCommitContent();
    bump();
  };

  const handleDeleteWholeTable = () => {
    clearSelectedCellHighlights(table);
    table.remove();
    ensureEditorHasBlock(editorEl);
    setSheetOpen(false);
    setShadingOpen(false);
    onTableDeleted();
    onCommitContent();
  };

  // Prevent unused tick lint warning while guaranteeing fresh grid stats after selection/resize
  void tick;

  const rowDisplay = cellPos ? cellPos.rowIndex + 1 : 1;
  const colDisplay = cellPos ? cellPos.colIndex + 1 : 1;
  const sizeBadge = `${grid.rows.length}×${grid.colCount}`;

  return createPortal(
    <>
      {/* Thumb-Zone Floating Table Dock (Mobile & Tablet < 1024px) */}
      <div
        role="toolbar"
        aria-label="Mobile table controller"
        className="lg:hidden fixed bottom-[calc(var(--ds-status-bar-height,40px)+8px+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-[9980] max-w-[calc(100vw-16px)] flex items-center gap-1 px-1.5 py-1.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-700 shadow-2xl overflow-x-auto no-scrollbar print:hidden"
        onMouseDown={(e) => e.preventDefault()}
      >
        <div className="flex items-center border-r border-slate-200 dark:border-slate-700 pr-1 mr-0.5 shrink-0">
          <button
            type="button"
            onClick={() => stepCell(-1)}
            disabled={currentFlatIndex <= 0}
            aria-label="Previous Cell"
            title="Previous Cell"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="px-1 text-[10px] font-mono tabular-nums font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap select-none">
            R{rowDisplay}·C{colDisplay}
          </span>
          <button
            type="button"
            onClick={() => stepCell(1)}
            aria-label="Next Cell"
            title="Next Cell (adds row at end)"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!activeCell) return;
            insertTableRow(table, activeCell, 'below');
            onCommitContent();
            bump();
          }}
          className="flex items-center gap-1 px-2.5 h-9 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <Plus size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Row</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (!activeCell) return;
            insertTableColumn(table, activeCell, 'right');
            onCommitContent();
            bump();
          }}
          className="flex items-center gap-1 px-2.5 h-9 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <Plus size={14} className="text-cyan-600 dark:text-cyan-400 shrink-0" />
          <span>Col</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (!activeCell) return;
            if (selectedCount > 1) {
              mergeTableCells(table, activeCell);
              onCommitContent();
              bump();
            } else {
              onOpenSplitCells(activeCell, false);
            }
          }}
          className="flex items-center gap-1 px-2.5 h-9 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          {selectedCount > 1 ? (
            <>
              <Merge size={14} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span>Merge ({selectedCount})</span>
            </>
          ) : (
            <>
              <Split size={14} className="text-purple-600 dark:text-purple-400 shrink-0" />
              <span>Split</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setShadingOpen(true)}
          aria-label="Cell Shading"
          title="Cell Shading"
          className="flex items-center gap-1.5 px-2.5 h-9 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <span
            className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-500 shrink-0"
            style={{
              backgroundColor: currentShading !== 'transparent' ? currentShading : '#ffffff',
            }}
          />
          <span className="hidden xs:inline">Shade</span>
        </button>

        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          aria-label="Open Table Controller"
          className="flex items-center gap-1.5 px-3 h-9 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap shrink-0 shadow-sm"
        >
          <SlidersHorizontal size={14} className="shrink-0" />
          <span>Table</span>
          <span className="text-[10px] font-mono opacity-85">· {sizeBadge}</span>
        </button>
      </div>

      {/* Full Table Controller Bottom Sheet */}
      {sheetOpen && (
        <div
          className="fixed inset-0 z-[99990] bg-slate-950/50 backdrop-blur-[2px] flex items-end justify-center animate-in fade-in duration-150 print:hidden"
          onClick={() => setSheetOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Table Controller"
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.preventDefault()}
            className="w-full max-w-lg bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 rounded-t-3xl shadow-2xl max-h-[84dvh] flex flex-col overflow-hidden pb-[calc(12px+env(safe-area-inset-bottom))]"
          >
            <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 mx-auto mt-2.5 mb-1 shrink-0" />

            {/* Header */}
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Table2 size={16} />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                    Table Controller
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                    Cell R{rowDisplay} C{colDisplay} · Grid {sizeBadge}
                    {selectedCount > 1 ? ` · ${selectedCount} selected` : ''}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="Close Table Controller"
                className="p-2 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            {/* Segmented Tab Strip */}
            <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div
                role="tablist"
                aria-label="Table controller sections"
                className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800"
              >
                {(
                  [
                    { id: 'structure', label: 'Structure' },
                    { id: 'size', label: 'Size & Fit' },
                    { id: 'style', label: 'Style & Data' },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`py-2 px-2 rounded-lg text-xs font-semibold transition-all ${
                        active
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Body */}
            <div className="overflow-y-auto overscroll-contain p-4 space-y-4">
              {activeTab === 'structure' && (
                <>
                  {/* Quick Selection */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Quick Select
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {(
                        [
                          { scope: 'cell', label: 'Cell', icon: Square },
                          { scope: 'row', label: 'Row', icon: Rows3 },
                          { scope: 'col', label: 'Column', icon: Columns2 },
                          { scope: 'table', label: 'Table', icon: Grid2x2 },
                        ] as const
                      ).map(({ scope, label, icon: Icon }) => (
                        <button
                          key={scope}
                          type="button"
                          onClick={() => {
                            if (!activeCell) return;
                            selectTableTarget(table, activeCell, scope);
                            bump();
                          }}
                          className="min-h-[44px] px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-blue-500 flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                        >
                          <Icon size={15} className="text-blue-600 dark:text-blue-400" />
                          <span>Select {label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Insert Row / Column */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Insert Rows & Columns
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (!activeCell) return;
                          insertTableRow(table, activeCell, 'above');
                          onCommitContent();
                          bump();
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <Plus size={15} className="text-emerald-600 shrink-0" /> Row Above
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!activeCell) return;
                          insertTableRow(table, activeCell, 'below');
                          onCommitContent();
                          bump();
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <Plus size={15} className="text-emerald-600 shrink-0" /> Row Below
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!activeCell) return;
                          insertTableColumn(table, activeCell, 'left');
                          onCommitContent();
                          bump();
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <Plus size={15} className="text-cyan-600 shrink-0" /> Column Left
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!activeCell) return;
                          insertTableColumn(table, activeCell, 'right');
                          onCommitContent();
                          bump();
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <Plus size={15} className="text-cyan-600 shrink-0" /> Column Right
                      </button>
                    </div>
                  </div>

                  {/* Merge, Split & Move */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Organize Cells & Rows
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (!activeCell) return;
                          mergeTableCells(table, activeCell);
                          onCommitContent();
                          bump();
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <Merge size={15} className="text-indigo-600 shrink-0" />
                        <span>{selectedCount > 1 ? `Merge (${selectedCount})` : 'Merge Right'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!activeCell) return;
                          setSheetOpen(false);
                          onOpenSplitCells(activeCell, selectedCount > 1);
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <Split size={15} className="text-purple-600 shrink-0" /> Split Cells...
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!activeCell) return;
                          moveTableRow(table, activeCell, 'up');
                          onCommitContent();
                          bump();
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <ArrowUp size={15} className="text-slate-600 dark:text-slate-300 shrink-0" /> Move Row Up
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!activeCell) return;
                          moveTableRow(table, activeCell, 'down');
                          onCommitContent();
                          bump();
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <ArrowDown size={15} className="text-slate-600 dark:text-slate-300 shrink-0" /> Move Row Down
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!rowEl) return;
                          if (splitTableAtRow(table, rowEl)) {
                            setSheetOpen(false);
                            onCommitContent();
                          }
                        }}
                        className="col-span-2 min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <Scissors size={15} className="text-blue-600 shrink-0" /> Split Table at Current Row
                      </button>
                    </div>
                  </div>

                  {/* Delete Zone */}
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-rose-500 dark:text-rose-400">
                      Remove
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (!activeCell) return;
                          deleteTableRow(table, activeCell);
                          onCommitContent();
                          bump();
                        }}
                        className="min-h-[44px] px-2 py-2 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center justify-center gap-1.5"
                      >
                        <Trash2 size={14} /> Del Row
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!activeCell) return;
                          deleteTableColumn(table, activeCell);
                          onCommitContent();
                          bump();
                        }}
                        className="min-h-[44px] px-2 py-2 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center justify-center gap-1.5"
                      >
                        <Trash2 size={14} /> Del Col
                      </button>
                      <button
                        type="button"
                        onClick={handleDeleteWholeTable}
                        className="min-h-[44px] px-2 py-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-100/80 dark:bg-rose-950/50 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center justify-center gap-1.5"
                      >
                        <Trash2 size={14} /> Del Table
                      </button>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'size' && (
                <>
                  {/* Column Width Stepper */}
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        Column {colDisplay} Width
                      </span>
                      <span className="text-xs font-mono tabular-nums font-semibold text-blue-600 dark:text-blue-400">
                        {currentColPx > 0 ? `${currentColPx} px` : 'Auto'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => adjustColumnWidth(-16)}
                        className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500"
                      >
                        − 16 px Narrower
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustColumnWidth(16)}
                        className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500"
                      >
                        + 16 px Wider
                      </button>
                    </div>
                  </div>

                  {/* Row Height Stepper */}
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        Row {rowDisplay} Height
                      </span>
                      <span className="text-xs font-mono tabular-nums font-semibold text-blue-600 dark:text-blue-400">
                        {currentRowPx > 0 ? `${currentRowPx} px` : 'Auto'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => adjustRowHeight(-8)}
                        className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500"
                      >
                        − 8 px Shorter
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustRowHeight(8)}
                        className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500"
                      >
                        + 8 px Taller
                      </button>
                    </div>
                  </div>

                  {/* AutoFit & Distribution */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      AutoFit & Distribution
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          table.style.width = 'auto';
                          table.style.tableLayout = 'auto';
                          table.querySelectorAll('td, th').forEach((c) => {
                            (c as HTMLElement).style.width = '';
                          });
                          onCommitContent();
                          bump();
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <Scaling size={15} className="text-indigo-600 shrink-0" /> AutoFit Contents
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          table.style.width = '100%';
                          table.style.tableLayout = 'fixed';
                          table.querySelectorAll('td, th').forEach((c) => {
                            (c as HTMLElement).style.width = '';
                          });
                          onCommitContent();
                          bump();
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <Scaling size={15} className="text-indigo-600 shrink-0" /> AutoFit Window
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          distributeTableColumns(table);
                          onCommitContent();
                          bump();
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <Columns3 size={15} className="text-blue-600 shrink-0" /> Distribute Cols
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          distributeTableRows(table);
                          onCommitContent();
                          bump();
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <Columns3 size={15} className="text-blue-600 rotate-90 shrink-0" /> Distribute Rows
                      </button>
                    </div>
                  </div>

                  {/* On-table Drag Handles Lock Toggle */}
                  <button
                    type="button"
                    onClick={onToggleResizeLock}
                    className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border flex items-center justify-between text-xs font-semibold transition-colors ${
                      isResizeLocked
                        ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                        : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {isResizeLocked ? <Lock size={15} /> : <Unlock size={15} />}
                      <span>On-Table Drag Handles</span>
                    </span>
                    <span className="font-mono">{isResizeLocked ? 'Locked' : 'Visible'}</span>
                  </button>
                </>
              )}

              {activeTab === 'style' && (
                <>
                  {/* Cell Shading */}
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                        <PaintBucket size={14} className="text-blue-600 dark:text-blue-400" />
                        Cell Shading
                      </span>
                      <button
                        type="button"
                        onClick={() => applyCellShading('transparent')}
                        className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline"
                      >
                        Clear Fill
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      {QUICK_CELL_SHADES.map((sw) => {
                        const active = currentShading === sw.hex;
                        return (
                          <button
                            key={sw.hex}
                            type="button"
                            onClick={() => applyCellShading(sw.hex)}
                            aria-label={`Shade ${sw.label}`}
                            title={sw.label}
                            className={`flex-1 h-9 rounded-xl border flex items-center justify-center transition-transform ${
                              active ? 'ring-2 ring-blue-500 scale-105' : 'border-slate-300 dark:border-slate-600'
                            }`}
                            style={{ backgroundColor: sw.hex }}
                          >
                            {active && (
                              <Check
                                size={13}
                                className={sw.hex === '#1e293b' ? 'text-white' : 'text-slate-800'}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShadingOpen(true)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500"
                    >
                      Open Full Color Palette...
                    </button>
                  </div>

                  {/* Row Pagination & Behavior */}
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        toggleRepeatHeaderRow(table);
                        onCommitContent();
                        bump();
                      }}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      <span className="flex items-center gap-2">
                        <Repeat size={15} className="text-indigo-600 shrink-0" /> Repeat Header Row
                      </span>
                      <span className={isRepeatHeader ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-400'}>
                        {isRepeatHeader ? 'ON' : 'OFF'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleKeepTogether}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      <span className="flex items-center gap-2">
                        <FileText size={15} className="text-emerald-600 shrink-0" /> Keep Rows Together
                      </span>
                      <span className={isKeepTogether ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-400'}>
                        {isKeepTogether ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  </div>

                  {/* Data & Properties */}
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!activeCell) return;
                        setSheetOpen(false);
                        onOpenSort(activeCell);
                      }}
                      className="min-h-[44px] px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                    >
                      <ArrowUpDown size={15} className="text-indigo-600" /> Sort...
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!activeCell) return;
                        setSheetOpen(false);
                        onOpenFormula(activeCell);
                      }}
                      className="min-h-[44px] px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                    >
                      <Calculator size={15} className="text-emerald-600" /> Formula...
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSheetOpen(false);
                        onOpenProperties();
                      }}
                      className="min-h-[44px] px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                    >
                      <Settings size={15} className="text-blue-600" /> Properties
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Cell Shading WordColorPicker Bottom Sheet */}
      {shadingOpen && (
        <div
          className="fixed inset-0 z-[99995] bg-slate-950/50 backdrop-blur-[2px] flex items-end justify-center animate-in fade-in duration-150 print:hidden"
          onClick={() => setShadingOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Cell Shading Color"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 rounded-t-3xl shadow-2xl max-h-[82dvh] flex flex-col overflow-hidden pb-[calc(10px+env(safe-area-inset-bottom))]"
          >
            <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 mx-auto mt-2.5 mb-1 shrink-0" />
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Cell Shading
              </span>
              <button
                type="button"
                onClick={() => setShadingOpen(false)}
                aria-label="Close Cell Shading"
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={16} />
              </button>
            </div>
            <div className="overflow-y-auto overscroll-contain p-1">
              <WordColorPicker
                variant="shading"
                currentColor={currentShading}
                onSelectColor={(hex) => applyCellShading(hex)}
                onClearColor={() => applyCellShading('transparent')}
                onClose={() => setShadingOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </>,
    document.body
  );
};
