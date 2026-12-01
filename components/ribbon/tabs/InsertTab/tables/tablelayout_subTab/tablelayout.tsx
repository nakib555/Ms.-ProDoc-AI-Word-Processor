import React, { useState, useEffect, useRef } from 'react';
import { RibbonSection } from '../../../../common/RibbonSection';
import { RibbonButton } from '../../../../common/RibbonButton';
import { MenuPortal } from '../../../../common/MenuPortal';
import { 
  MousePointer2, Grid, Settings, Eraser, PenLine, Trash2, 
  ArrowUpToLine, ArrowDownToLine, ArrowLeftToLine, ArrowRightToLine,
  Merge, Split, Scaling, AlignLeft, AlignCenter, AlignRight,
  ArrowDownAZ, Type, Calculator, TableProperties,
  Maximize, Minimize, ChevronUp, ChevronDown, Repeat, FileText, RefreshCw
} from 'lucide-react';
import { TablePropertiesDialog } from '../TablePropertiesDialog';
import { TableFormulaDialog } from '../TableFormulaDialog';
import { SplitCellsModal } from '../modals/SplitCellsModal';
import { DeleteCellsModal, DeleteCellsMode } from '../modals/DeleteCellsModal';
import { CellMarginsModal } from '../modals/CellMarginsModal';
import { ConvertToTextModal } from '../modals/ConvertToTextModal';
import { SortModal } from '../../../../../EditorPage/SortModal';
import {
  insertTableRow,
  insertTableColumn,
  deleteTableRow,
  deleteTableColumn,
  deleteTableCellsWithShift,
  mergeTableCells,
  splitTableCellCustom,
  splitTableAtRow,
  distributeTableRows,
  distributeTableColumns,
  getCellGridPosition,
  getCellsInLogicalColumn,
  getSelectedTableCells,
  clearSelectedCellHighlights,
  ensureEditorHasBlock,
  selectTableTarget,
  toggleTableGridlines,
  convertTableToText,
  sortTableRows,
  applyTableCellMargins,
  cycleTableTextDirection,
  toggleRepeatHeaderRow,
  recalculateTableFormulas,
  TableSortCriterion,
} from '../../../../../../utils/tableUtils';

export const TableLayoutTab: React.FC = () => {
  const [isPropertiesOpen, setIsPropertiesOpen] = useState(false);
  const [isFormulaOpen, setIsFormulaOpen] = useState(false);
  const [isSplitModalOpen, setIsSplitModalOpen] = useState(false);
  const [isDeleteCellsOpen, setIsDeleteCellsOpen] = useState(false);
  const [isMarginsOpen, setIsMarginsOpen] = useState(false);
  const [isConvertToTextOpen, setIsConvertToTextOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);

  const [openMenu, setOpenMenu] = useState<'table_select_menu' | 'table_delete_menu' | 'table_autofit_menu' | null>(null);
  const [selectTriggerEl, setSelectTriggerEl] = useState<HTMLDivElement | null>(null);
  const [deleteTriggerEl, setDeleteTriggerEl] = useState<HTMLDivElement | null>(null);
  const [autoFitTriggerEl, setAutoFitTriggerEl] = useState<HTMLDivElement | null>(null);

  const [gridlinesOn, setGridlinesOn] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return !!document.querySelector('.prodoc-editor.show-table-gridlines');
  });
  const [drawMode, setDrawMode] = useState<'none' | 'draw' | 'eraser'>('none');
  const [repeatHeaderOn, setRepeatHeaderOn] = useState(false);

  const [activeTable, setActiveTable] = useState<HTMLTableElement | null>(null);
  const [activeCell, setActiveCell] = useState<HTMLTableCellElement | null>(null);
  const [hasMultiSelection, setHasMultiSelection] = useState(false);

  // MS Word-style Cell Size Steppers
  const [rowHeight, setRowHeight] = useState<number>(32);
  const [colWidth, setColWidth] = useState<number>(120);
  const [resizeScope, setResizeScope] = useState<'column' | 'cell'>('column');

  // Sort modal state
  const [sortColIndex, setSortColIndex] = useState(0);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [sortExcludeHeader, setSortExcludeHeader] = useState(true);
  const [sortType, setSortType] = useState<'auto' | 'text' | 'number' | 'date'>('auto');

  const lastValidCellRef = useRef<HTMLTableCellElement | null>(null);

  const getCurrentCell = (): HTMLTableCellElement | null => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const anchor = selection.anchorNode;
      const el = anchor?.nodeType === Node.ELEMENT_NODE ? (anchor as HTMLElement) : anchor?.parentElement;
      const cell = el?.closest('td, th') as HTMLTableCellElement | null;
      if (cell) {
        lastValidCellRef.current = cell;
        return cell;
      }
    }
    if (typeof document !== 'undefined') {
      const selected = document.querySelector('.prodoc-editor td.selectedCell, .prodoc-editor th.selectedCell') as HTMLTableCellElement | null;
      if (selected) {
        lastValidCellRef.current = selected;
        return selected;
      }
    }
    if (lastValidCellRef.current && lastValidCellRef.current.isConnected) {
      return lastValidCellRef.current;
    }
    return null;
  };

  const emitEditorInput = (el: Element | null) => {
    const editorEl = el?.closest('.prodoc-editor') as HTMLElement | null;
    if (editorEl) {
      editorEl.dataset.commitImmediate = 'true';
      editorEl.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };

  const runOnCell = (fn: (cell: HTMLTableCellElement) => void) => {
    const cell = getCurrentCell();
    if (!cell) return;
    const editorEl = cell.closest('.prodoc-editor') as HTMLElement | null;
    fn(cell);
    if (editorEl) {
      editorEl.dataset.commitImmediate = 'true';
      editorEl.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };

  const runOnRow = (fn: (row: HTMLTableRowElement) => void) => {
    runOnCell((cell) => {
      const row = cell.closest('tr') as HTMLTableRowElement | null;
      if (row) fn(row);
    });
  };

  const runOnTable = (fn: (table: HTMLTableElement) => void) => {
    runOnCell((cell) => {
      const table = cell.closest('table') as HTMLTableElement | null;
      if (table) fn(table);
    });
  };

  // Detect cell dimensions & Repeat Header status live when cursor changes
  useEffect(() => {
    const handleSelectionChange = () => {
      const cell = getCurrentCell();
      if (!cell) return;
      lastValidCellRef.current = cell;
      const w = cell.offsetWidth;
      const row = cell.closest('tr') as HTMLElement | null;
      const h = row?.offsetHeight || cell.offsetHeight;
      if (w > 0) setColWidth(Math.round(w));
      if (h > 0) setRowHeight(Math.round(h));
      const tbl = cell.closest('table') as HTMLTableElement | null;
      if (tbl) {
        setRepeatHeaderOn(tbl.getAttribute('data-repeat-header') === 'true');
      }
    };
    handleSelectionChange();
    document.addEventListener('selectionchange', handleSelectionChange);
    document.addEventListener('pointerup', handleSelectionChange);
    document.addEventListener('keyup', handleSelectionChange);
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
      document.removeEventListener('pointerup', handleSelectionChange);
      document.removeEventListener('keyup', handleSelectionChange);
    };
  }, []);

  // Sync draw/eraser mode globally with EditorPage & Insert->Table->Draw Table
  useEffect(() => {
    const onDrawModeEvent = (e: Event) => {
      const nextMode = ((e as CustomEvent).detail?.mode || 'none') as 'none' | 'draw' | 'eraser';
      setDrawMode(nextMode);
    };
    window.addEventListener('prodoc:table-draw-mode', onDrawModeEvent);
    return () => window.removeEventListener('prodoc:table-draw-mode', onDrawModeEvent);
  }, []);

  const setGlobalDrawMode = (nextMode: 'none' | 'draw' | 'eraser') => {
    setDrawMode(nextMode);
    window.dispatchEvent(new CustomEvent('prodoc:table-draw-mode', { detail: { mode: nextMode } }));
  };

  const withResizeTransition = (fn: (table: HTMLTableElement, cell: HTMLTableCellElement) => void) => {
    runOnCell((cell) => {
      const table = cell.closest('table') as HTMLTableElement | null;
      if (!table) return;
      table.classList.add('is-resizing');
      fn(table, cell);
      setTimeout(() => {
        table.classList.remove('is-resizing');
      }, 260);
    });
  };

  const toggleSubMenu = (id: 'table_select_menu' | 'table_delete_menu' | 'table_autofit_menu') => {
    setOpenMenu((prev) => (prev === id ? null : id));
  };

  const handleSelectScope = (scope: 'cell' | 'row' | 'col' | 'table') => {
    const cell = getCurrentCell();
    const table = cell?.closest('table') as HTMLTableElement | null;
    if (cell && table) {
      selectTableTarget(table, cell, scope);
    }
    setOpenMenu(null);
  };

  const handleToggleGridlines = () => {
    const next = toggleTableGridlines();
    setGridlinesOn(next);
  };

  const deleteRow = () => runOnCell((cell) => {
    const table = cell.closest('table') as HTMLTableElement | null;
    if (table) deleteTableRow(table, cell);
  });

  const deleteCol = () => withResizeTransition((table, cell) => {
    deleteTableColumn(table, cell);
  });

  const deleteTable = () => {
    const cell = getCurrentCell();
    const table = cell?.closest('table') as HTMLTableElement | null;
    if (!table) return;
    const editorEl = table.closest('.prodoc-editor') as HTMLElement | null;
    clearSelectedCellHighlights(table);
    table.remove();
    ensureEditorHasBlock(editorEl);
    emitEditorInput(editorEl);
  };

  const handleDeleteCellsConfirm = (mode: DeleteCellsMode) => {
    const cell = activeCell || getCurrentCell();
    const table = activeTable || (cell?.closest('table') as HTMLTableElement | null);
    if (!cell || !table) return;
    const editorEl = table.closest('.prodoc-editor') as HTMLElement | null;
    deleteTableCellsWithShift(table, cell, mode);
    emitEditorInput(editorEl);
  };

  const insertRow = (where: 'above' | 'below') => withResizeTransition((table, cell) => {
    const newRow = insertTableRow(table, cell, where);
    if (newRow) {
      newRow.classList.remove('is-deleting');
      requestAnimationFrame(() => newRow.classList.add('is-inserted'));
      setTimeout(() => newRow.classList.remove('is-inserted'), 320);
    }
  });

  const insertCol = (where: 'left' | 'right') => withResizeTransition((table, cell) => {
    insertTableColumn(table, cell, where);
  });

  const mergeCells = () => runOnCell((cell) => {
    const table = cell.closest('table') as HTMLTableElement | null;
    if (table) mergeTableCells(table, cell);
  });

  const openSplitCells = () => {
    const cell = getCurrentCell();
    const table = cell?.closest('table') as HTMLTableElement | null;
    if (!cell || !table) return;
    setActiveTable(table);
    setActiveCell(cell);
    setHasMultiSelection(getSelectedTableCells(table).length > 1);
    setIsSplitModalOpen(true);
  };

  const handleSplitCellsConfirm = (cols: number, rows: number, mergeBefore: boolean) => {
    if (!activeTable || !activeCell) return;
    if (splitTableCellCustom(activeTable, activeCell, cols, rows, mergeBefore)) {
      emitEditorInput(activeTable);
    }
  };

  const splitTable = () => {
    const cell = getCurrentCell();
    const row = cell?.closest('tr') as HTMLTableRowElement | null;
    const table = row?.closest('table') as HTMLTableElement | null;
    if (!table || !row) return;
    if (splitTableAtRow(table, row)) {
      emitEditorInput(table);
    }
  };

  const setAlign = (vertical: string, horizontal: string) => runOnCell((cell) => {
    const table = cell.closest('table') as HTMLTableElement | null;
    const targets = table ? getSelectedTableCells(table) : [cell];
    (targets.length > 0 ? targets : [cell]).forEach((c) => {
      c.style.verticalAlign = vertical;
      c.style.textAlign = horizontal;
    });
  });

  const handleTextDirection = () => runOnCell((cell) => {
    const table = cell.closest('table') as HTMLTableElement | null;
    const selected = table ? getSelectedTableCells(table) : [cell];
    cycleTableTextDirection(selected.length > 0 ? selected : [cell]);
  });

  const autoFit = (mode: 'contents' | 'window' | 'fixed') => runOnTable((table) => {
    table.classList.add('is-resizing');
    if (mode === 'window') {
      table.style.width = '100%';
      table.style.tableLayout = 'fixed';
      for (let i = 0; i < table.rows.length; i++) {
        for (let j = 0; j < table.rows[i].cells.length; j++) {
          table.rows[i].cells[j].style.width = '';
        }
      }
    } else if (mode === 'contents') {
      table.style.width = 'auto';
      table.style.tableLayout = 'auto';
      for (let i = 0; i < table.rows.length; i++) {
        for (let j = 0; j < table.rows[i].cells.length; j++) {
          table.rows[i].cells[j].style.width = '';
        }
      }
    } else {
      table.style.tableLayout = 'fixed';
      for (let i = 0; i < table.rows.length; i++) {
        for (let j = 0; j < table.rows[i].cells.length; j++) {
          const cell = table.rows[i].cells[j];
          if (!cell.style.width) {
            cell.style.width = `${cell.offsetWidth}px`;
          }
        }
      }
    }
    setTimeout(() => {
      table.classList.remove('is-resizing');
    }, 300);
  });

  const distributeRows = () => runOnTable((table) => {
    table.classList.add('is-resizing');
    distributeTableRows(table);
    setTimeout(() => {
      table.classList.remove('is-resizing');
    }, 260);
  });

  const distributeCols = () => runOnTable((table) => {
    table.classList.add('is-resizing');
    distributeTableColumns(table);
    setTimeout(() => {
      table.classList.remove('is-resizing');
    }, 260);
  });

  const applyWidthToScope = (cell: HTMLTableCellElement, widthPx: number) => {
    if (resizeScope === 'cell') {
      cell.style.width = `${widthPx}px`;
      cell.style.minWidth = '';
    } else {
      const table = cell.closest('table') as HTMLTableElement | null;
      if (!table) return;
      const pos = getCellGridPosition(table, cell);
      if (!pos) return;
      table.style.tableLayout = 'fixed';
      const colCells = getCellsInLogicalColumn(table, pos.colIndex);
      colCells.forEach((c) => {
        if ((c.colSpan || 1) === 1) {
          c.style.width = `${widthPx}px`;
          c.style.minWidth = '';
        }
      });
    }
  };

  const openProperties = () => {
    const cell = getCurrentCell();
    const table = cell?.closest('table') as HTMLTableElement | null;
    if (!table) return;
    setActiveTable(table);
    setActiveCell(cell);
    setIsPropertiesOpen(true);
  };

  const openMargins = () => {
    const cell = getCurrentCell();
    const table = cell?.closest('table') as HTMLTableElement | null;
    if (!table) return;
    setActiveTable(table);
    setIsMarginsOpen(true);
  };

  const openSort = () => {
    const cell = getCurrentCell();
    const table = cell?.closest('table') as HTMLTableElement | null;
    if (!table || !cell) return;
    const pos = getCellGridPosition(table, cell);
    setSortColIndex(pos?.colIndex ?? cell.cellIndex ?? 0);
    setActiveTable(table);
    setActiveCell(cell);
    setIsSortOpen(true);
  };

  const openConvertToText = () => {
    const cell = getCurrentCell();
    const table = cell?.closest('table') as HTMLTableElement | null;
    if (!table) return;
    setActiveTable(table);
    setIsConvertToTextOpen(true);
  };

  const openFormula = () => {
    const cell = getCurrentCell();
    const table = cell?.closest('table') as HTMLTableElement | null;
    if (!cell || !table) return;
    setActiveTable(table);
    setActiveCell(cell);
    setIsFormulaOpen(true);
  };

  const handleToggleRepeatHeader = () => {
    const cell = getCurrentCell();
    const table = cell?.closest('table') as HTMLTableElement | null;
    if (!table) return;
    const next = toggleRepeatHeaderRow(table);
    setRepeatHeaderOn(next);
    emitEditorInput(table);
  };

  const handleRecalculateFormulas = () => {
    const cell = getCurrentCell();
    const table = cell?.closest('table') as HTMLTableElement | null;
    if (!table) return;
    if (recalculateTableFormulas(table) > 0) {
      emitEditorInput(table);
    }
  };

  return (
    <div className="flex h-full items-center">
      {/* 1. Table Group */}
      <RibbonSection title="Table">
        <div className="flex items-center h-full gap-1">
          <div ref={setSelectTriggerEl} className="relative flex items-center h-full">
            <RibbonButton 
              icon={MousePointer2} 
              label="Select" 
              hasArrow
              expanded={openMenu === 'table_select_menu'}
              title="Select Cell, Column, Row, or Table" 
              onClick={() => toggleSubMenu('table_select_menu')} 
            />
            <MenuPortal
              id="table_select_menu"
              activeMenu={openMenu}
              triggerElement={selectTriggerEl}
              closeMenu={() => setOpenMenu(null)}
              width={176}
              title="Select Table"
            >
              <div className="py-1 flex flex-col">
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => handleSelectScope('cell')} className="w-full px-3 py-1.5 text-left text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700">Select Cell</button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => handleSelectScope('col')} className="w-full px-3 py-1.5 text-left text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700">Select Column</button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => handleSelectScope('row')} className="w-full px-3 py-1.5 text-left text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700">Select Row</button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => handleSelectScope('table')} className="w-full px-3 py-1.5 text-left text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700">Select Table</button>
              </div>
            </MenuPortal>
          </div>
          <RibbonButton 
            icon={Grid} 
            label="View Gridlines" 
            title="View/Hide Table Gridlines" 
            active={gridlinesOn}
            onClick={handleToggleGridlines} 
          />
          <RibbonButton 
            icon={TableProperties} 
            label="Properties" 
            title="Table Properties" 
            onClick={openProperties} 
          />
        </div>
      </RibbonSection>

      {/* 2. Draw Group */}
      <RibbonSection title="Draw">
        <div className="flex items-center h-full gap-1">
          <RibbonButton
            icon={PenLine}
            label="Draw Table"
            active={drawMode === 'draw'}
            title="Click inside cells to split horizontally or vertically (Esc to exit)"
            onClick={() => setGlobalDrawMode(drawMode === 'draw' ? 'none' : 'draw')}
          />
          <RibbonButton
            icon={Eraser}
            label="Eraser"
            active={drawMode === 'eraser'}
            title="Click near a shared border to erase and merge cells (Esc to exit)"
            onClick={() => setGlobalDrawMode(drawMode === 'eraser' ? 'none' : 'eraser')}
          />
        </div>
      </RibbonSection>

      {/* 3. Rows & Columns Group */}
      <RibbonSection title="Rows & Columns">
        <div className="flex items-center h-full gap-1.5">
          <div ref={setDeleteTriggerEl} className="relative flex items-center h-full pr-1 border-r border-slate-200 dark:border-slate-700">
            <RibbonButton
              icon={Trash2}
              label="Delete"
              hasArrow
              expanded={openMenu === 'table_delete_menu'}
              title="Delete Cells, Columns, Rows, or Table"
              onClick={() => toggleSubMenu('table_delete_menu')}
            />
            <MenuPortal
              id="table_delete_menu"
              activeMenu={openMenu}
              triggerElement={deleteTriggerEl}
              closeMenu={() => setOpenMenu(null)}
              width={184}
              title="Delete"
            >
              <div className="py-1 flex flex-col">
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    const cell = getCurrentCell();
                    const table = cell?.closest('table') as HTMLTableElement | null;
                    setOpenMenu(null);
                    if (cell && table) {
                      setActiveTable(table);
                      setActiveCell(cell);
                      setIsDeleteCellsOpen(true);
                    }
                  }}
                  className="w-full px-3 py-1.5 text-left text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  Delete Cells...
                </button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { setOpenMenu(null); deleteCol(); }} className="w-full px-3 py-1.5 text-left text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700">Delete Columns</button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { setOpenMenu(null); deleteRow(); }} className="w-full px-3 py-1.5 text-left text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700">Delete Rows</button>
                <div className="my-1 border-t border-slate-100 dark:border-slate-700" />
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { setOpenMenu(null); deleteTable(); }} className="w-full px-3 py-1.5 text-left text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30">Delete Table</button>
              </div>
            </MenuPortal>
          </div>

          <div className="flex flex-col gap-1 pr-1.5 border-r border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors"
              onClick={() => insertRow('above')}
              title="Insert Row Above"
            >
              <ArrowUpToLine size={13} className="text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <span>Insert Above</span>
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors"
              onClick={() => insertRow('below')}
              title="Insert Row Below"
            >
              <ArrowDownToLine size={13} className="text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <span>Insert Below</span>
            </button>
          </div>

          <div className="flex flex-col gap-1">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors"
              onClick={() => insertCol('left')}
              title="Insert Column Left"
            >
              <ArrowLeftToLine size={13} className="text-cyan-600 dark:text-cyan-400 flex-shrink-0" />
              <span>Insert Left</span>
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors"
              onClick={() => insertCol('right')}
              title="Insert Column Right"
            >
              <ArrowRightToLine size={13} className="text-cyan-600 dark:text-cyan-400 flex-shrink-0" />
              <span>Insert Right</span>
            </button>
          </div>
        </div>
      </RibbonSection>

      {/* 4. Merge Group */}
      <RibbonSection title="Merge">
        <div className="flex flex-col justify-center h-full gap-1 min-w-[96px]">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            className="flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors"
            onClick={mergeCells}
            title="Merge Selected Cells"
          >
            <Merge size={13} className="text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
            <span>Merge Cells</span>
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            className="flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors"
            onClick={openSplitCells}
            title="Split Current Cell into Rows/Columns"
          >
            <Split size={13} className="text-purple-600 dark:text-purple-400 flex-shrink-0" />
            <span>Split Cells</span>
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            className="flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors"
            onClick={splitTable}
            title="Split Table into Two"
          >
            <Split size={13} className="rotate-90 text-amber-600 dark:text-amber-400 flex-shrink-0" />
            <span>Split Table</span>
          </button>
        </div>
      </RibbonSection>

      {/* 5. Cell Size Group */}
      <RibbonSection title="Cell Size">
        <div className="flex items-center h-full gap-2">
          <div ref={setAutoFitTriggerEl} className="relative flex items-center h-full">
            <RibbonButton 
              icon={TableProperties} 
              label="AutoFit" 
              hasArrow 
              expanded={openMenu === 'table_autofit_menu'}
              title="AutoFit Column Widths"
              onClick={() => toggleSubMenu('table_autofit_menu')} 
            />
            <MenuPortal
              id="table_autofit_menu"
              activeMenu={openMenu}
              triggerElement={autoFitTriggerEl}
              closeMenu={() => setOpenMenu(null)}
              width={192}
              title="AutoFit"
            >
              <div className="py-1 flex flex-col">
                <button 
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  className="w-full flex items-center gap-2.5 px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700 text-xs text-slate-700 dark:text-slate-200 transition-colors"
                  onClick={() => {
                    autoFit('contents');
                    setOpenMenu(null);
                  }}
                >
                  <Minimize size={14} className="text-slate-500 dark:text-slate-400" />
                  <span className="font-medium">AutoFit Contents</span>
                </button>
                <button 
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  className="w-full flex items-center gap-2.5 px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700 text-xs text-slate-700 dark:text-slate-200 transition-colors"
                  onClick={() => {
                    autoFit('window');
                    setOpenMenu(null);
                  }}
                >
                  <Maximize size={14} className="text-slate-500 dark:text-slate-400" />
                  <span className="font-medium">AutoFit Window</span>
                </button>
                <button 
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  className="w-full flex items-center gap-2.5 px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700 text-xs text-slate-700 dark:text-slate-200 transition-colors"
                  onClick={() => {
                    autoFit('fixed');
                    setOpenMenu(null);
                  }}
                >
                  <Grid size={14} className="text-slate-500 dark:text-slate-400" />
                  <span className="font-medium">Fixed Column Width</span>
                </button>
              </div>
            </MenuPortal>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase w-5">H</span>
              <input
                type="text"
                aria-label="Table Row Height"
                value={`${rowHeight}px`}
                onChange={(e) => {
                  const val = parseInt(e.target.value.replace(/\D/g, ''), 10);
                  if (!isNaN(val) && val >= 15) {
                    setRowHeight(val);
                    runOnRow((row) => {
                      row.style.height = `${val}px`;
                      Array.from(row.cells).forEach(c => { c.style.height = `${val}px`; });
                    });
                  }
                }}
                className="w-11 text-center text-xs font-semibold text-slate-800 dark:text-slate-100 bg-transparent outline-none"
              />
              <div className="flex flex-col -space-y-0.5">
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    const next = rowHeight + 2;
                    setRowHeight(next);
                    runOnRow((row) => {
                      row.style.height = `${next}px`;
                      Array.from(row.cells).forEach(c => { c.style.height = `${next}px`; });
                    });
                  }}
                  className="p-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-500 hover:text-indigo-600 transition-colors"
                  title="Increase Row Height"
                >
                  <ChevronUp size={11} strokeWidth={2.5} />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    const next = Math.max(16, rowHeight - 2);
                    setRowHeight(next);
                    runOnRow((row) => {
                      row.style.height = `${next}px`;
                      Array.from(row.cells).forEach(c => { c.style.height = `${next}px`; });
                    });
                  }}
                  className="p-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-500 hover:text-indigo-600 transition-colors"
                  title="Decrease Row Height"
                >
                  <ChevronDown size={11} strokeWidth={2.5} />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase w-5">W</span>
              <input
                type="text"
                aria-label="Table Column Width"
                value={`${colWidth}px`}
                onChange={(e) => {
                  const val = parseInt(e.target.value.replace(/\D/g, ''), 10);
                  if (!isNaN(val) && val >= 20) {
                    setColWidth(val);
                    runOnCell((cell) => applyWidthToScope(cell, val));
                  }
                }}
                className="w-11 text-center text-xs font-semibold text-slate-800 dark:text-slate-100 bg-transparent outline-none"
              />
              <div className="flex flex-col -space-y-0.5">
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    const next = colWidth + 5;
                    setColWidth(next);
                    runOnCell((cell) => applyWidthToScope(cell, next));
                  }}
                  className="p-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-500 hover:text-indigo-600 transition-colors"
                  title="Increase Width"
                >
                  <ChevronUp size={11} strokeWidth={2.5} />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    const next = Math.max(20, colWidth - 5);
                    setColWidth(next);
                    runOnCell((cell) => applyWidthToScope(cell, next));
                  }}
                  className="p-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-500 hover:text-indigo-600 transition-colors"
                  title="Decrease Width"
                >
                  <ChevronDown size={11} strokeWidth={2.5} />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1 border-l border-slate-200 dark:border-slate-700 pl-1.5">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Scope</span>
            <div className="flex flex-col bg-slate-200/70 dark:bg-slate-700/60 p-0.5 rounded-lg gap-0.5">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setResizeScope('column')}
                className={`px-1.5 py-0.5 text-[9px] font-bold rounded-md transition-all ${
                  resizeScope === 'column'
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
                title="Apply Width to Entire Column"
              >
                Col
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setResizeScope('cell')}
                className={`px-1.5 py-0.5 text-[9px] font-bold rounded-md transition-all ${
                  resizeScope === 'cell'
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
                title="Apply Width to Selected Cell Only"
              >
                Cell
              </button>
            </div>
          </div>

          <div className="w-px h-7 bg-slate-200 dark:bg-slate-700 mx-0.5" />

          <div className="flex flex-col gap-1">
            <button 
              type="button"
              onMouseDown={(e) => e.preventDefault()} 
              className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors" 
              onClick={distributeRows}
              title="Distribute Rows Evenly"
            >
              <Scaling size={13} className="text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
              <span>Distribute Rows</span>
            </button>
            <button 
              type="button"
              onMouseDown={(e) => e.preventDefault()} 
              className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors" 
              onClick={distributeCols}
              title="Distribute Columns Evenly"
            >
              <Scaling size={13} className="rotate-90 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
              <span>Distribute Columns</span>
            </button>
          </div>
        </div>
      </RibbonSection>

      {/* 6. Alignment Group */}
      <RibbonSection title="Alignment">
        <div className="flex items-center h-full gap-2">
          <div className="grid grid-cols-3 gap-0.5 p-1 border rounded-lg bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-2xs">
            <button type="button" onMouseDown={(e) => e.preventDefault()} className="p-1 hover:bg-indigo-50 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300" onClick={() => setAlign('top', 'left')} title="Align Top Left"><AlignLeft size={10} className="rotate-45"/></button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} className="p-1 hover:bg-indigo-50 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300" onClick={() => setAlign('top', 'center')} title="Align Top Center"><AlignCenter size={10} className="-rotate-45"/></button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} className="p-1 hover:bg-indigo-50 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300" onClick={() => setAlign('top', 'right')} title="Align Top Right"><AlignRight size={10} className="rotate-45"/></button>
            
            <button type="button" onMouseDown={(e) => e.preventDefault()} className="p-1 hover:bg-indigo-50 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300" onClick={() => setAlign('middle', 'left')} title="Align Center Left"><AlignLeft size={10}/></button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} className="p-1 hover:bg-indigo-50 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300" onClick={() => setAlign('middle', 'center')} title="Align Center"><AlignCenter size={10}/></button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} className="p-1 hover:bg-indigo-50 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300" onClick={() => setAlign('middle', 'right')} title="Align Center Right"><AlignRight size={10}/></button>
            
            <button type="button" onMouseDown={(e) => e.preventDefault()} className="p-1 hover:bg-indigo-50 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300" onClick={() => setAlign('bottom', 'left')} title="Align Bottom Left"><AlignLeft size={10} className="-rotate-45"/></button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} className="p-1 hover:bg-indigo-50 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300" onClick={() => setAlign('bottom', 'center')} title="Align Bottom Center"><AlignCenter size={10} className="rotate-45"/></button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} className="p-1 hover:bg-indigo-50 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300" onClick={() => setAlign('bottom', 'right')} title="Align Bottom Right"><AlignRight size={10} className="-rotate-45"/></button>
          </div>

          <RibbonButton
            icon={Type}
            label="Text Direction"
            title="Cycle Cell Text Direction (Horizontal / Vertical)"
            onClick={handleTextDirection}
          />
          <RibbonButton
            icon={Settings}
            label="Cell Margins"
            title="Default Cell Margins & Spacing"
            onClick={openMargins}
          />
        </div>
      </RibbonSection>

      {/* 7. Data Group */}
      <RibbonSection title="Data">
        <div className="flex items-center h-full gap-1">
          <RibbonButton
            icon={ArrowDownAZ}
            label="Sort"
            title="Sort Table Rows"
            onClick={openSort}
          />
          <RibbonButton
            icon={Repeat}
            label="Repeat Header"
            active={repeatHeaderOn}
            title="Repeat Header Rows Across Pages"
            onClick={handleToggleRepeatHeader}
          />
          <RibbonButton
            icon={FileText}
            label="Convert to Text"
            title="Convert Table to Paragraphs or Delimited Text"
            onClick={openConvertToText}
          />
          <RibbonButton
            icon={Calculator}
            label="Formula"
            title="Insert Cell Formula"
            onClick={openFormula}
          />
          <RibbonButton
            icon={RefreshCw}
            label="Recalculate"
            title="Recalculate Table Formulas (F9)"
            onClick={handleRecalculateFormulas}
          />
        </div>
      </RibbonSection>

      {/* Modals */}
      <TablePropertiesDialog 
        isOpen={isPropertiesOpen} 
        onClose={() => {
          setIsPropertiesOpen(false);
          setActiveTable(null);
        }} 
        table={activeTable} 
      />

      {isFormulaOpen && (
        <TableFormulaDialog
          isOpen={isFormulaOpen}
          onClose={() => {
            setIsFormulaOpen(false);
            setActiveTable(null);
            setActiveCell(null);
          }}
          table={activeTable}
          activeCell={activeCell}
        />
      )}

      <SplitCellsModal
        isOpen={isSplitModalOpen}
        hasMultiSelection={hasMultiSelection}
        onClose={() => setIsSplitModalOpen(false)}
        onApply={handleSplitCellsConfirm}
      />

      <DeleteCellsModal
        isOpen={isDeleteCellsOpen}
        onClose={() => setIsDeleteCellsOpen(false)}
        onApply={handleDeleteCellsConfirm}
      />

      <CellMarginsModal
        isOpen={isMarginsOpen}
        table={activeTable}
        onClose={() => setIsMarginsOpen(false)}
        onApply={(margins, spacingPx) => {
          if (!activeTable) return;
          applyTableCellMargins(activeTable, margins, spacingPx);
          emitEditorInput(activeTable);
        }}
      />

      <ConvertToTextModal
        isOpen={isConvertToTextOpen}
        onClose={() => setIsConvertToTextOpen(false)}
        onApply={(sep) => {
          if (!activeTable) return;
          const editorEl = activeTable.closest('.prodoc-editor') as HTMLElement | null;
          convertTableToText(activeTable, sep);
          ensureEditorHasBlock(editorEl);
          emitEditorInput(editorEl);
        }}
      />

      <SortModal
        isOpen={isSortOpen}
        table={activeTable}
        sortColIndex={sortColIndex}
        sortDirection={sortDirection}
        setSortDirection={setSortDirection}
        sortExcludeHeader={sortExcludeHeader}
        setSortExcludeHeader={setSortExcludeHeader}
        sortType={sortType}
        setSortType={setSortType}
        onClose={() => setIsSortOpen(false)}
        onApply={(criteria?: TableSortCriterion[], excludeHeader?: boolean) => {
          if (!activeTable) return;
          const activeCriteria = criteria && criteria.length > 0
            ? criteria
            : [{ colIndex: sortColIndex, type: sortType, direction: sortDirection }];
          sortTableRows(activeTable, activeCriteria, excludeHeader ?? sortExcludeHeader);
          emitEditorInput(activeTable);
          setIsSortOpen(false);
        }}
      />
    </div>
  );
};

export default TableLayoutTab;
