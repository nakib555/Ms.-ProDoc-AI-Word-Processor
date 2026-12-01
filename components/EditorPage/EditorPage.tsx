/* eslint-disable react-hooks/immutability, @typescript-eslint/no-explicit-any */
import React, { useRef, useLayoutEffect, useEffect, useState, useMemo, useCallback } from 'react';

import { createPortal } from 'react-dom';
import { PageConfig, EditingArea, RibbonTab } from '../../types';
import { HistoryCommitMode } from '../../utils/historyManager';
import { PAGE_SIZES } from '../../constants';
import { getPhysicalDimensions } from '../../utils/measurement';
import { useMathLive } from '../../hooks/useMathLive';
import { useEditor } from '../../contexts/EditorContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useGestureContext } from '../../contexts/GestureContext';
import { ResizerOverlay } from './ResizerOverlay';
import { TableResizerOverlay } from './TableResizerOverlay';
import { TableContextMenu } from './TableContextMenu';
import { TablePropertiesModal } from './TablePropertiesModal';
import { SortModal } from './SortModal';
import { SplitCellsModal } from '../ribbon/tabs/InsertTab/tables/modals/SplitCellsModal';
import { TableFormulaDialog } from '../ribbon/tabs/InsertTab/tables/TableFormulaDialog';
import { EditorEmptyState } from '../editor/EditorEmptyState';
import {
  Plus, Merge, Split, SlidersHorizontal, Trash2, MoreHorizontal, PenLine, Eraser, X,
  ListTree, Palette, FlipHorizontal2, RotateCcw
} from 'lucide-react';
import {
  clearSelectedCellHighlights,
  deleteTableColumn,
  deleteTableRow,
  distributeTableColumns,
  distributeTableRows,
  drawTableSplitByPoint,
  ensureEditorHasBlock,
  eraseTableBorderByPoint,
  focusTableCellLikeWord,
  getAdjacentRowCellInColumn,
  getCellGridPosition,
  getSelectedTableCells,
  insertTableColumn,
  insertTableRow,
  mergeTableCells,
  moveTableRow,
  normalizeBorderColorValue,
  parseClipboardTableMatrix,
  pasteMatrixIntoTable,
  placeCaretInTableCell,
  recalculateTableFormulas,
  selectTableCellsRect,
  sortTableRows,
  splitTableAtRow,
  splitTableCellCustom,
  TableSortCriterion,
  toggleRepeatHeaderRow,
} from '../../utils/tableUtils';
import {
  SMARTART_PALETTES,
  addSmartArtNode,
  parseSmartArtFromElement,
  resetSmartArtGraphic,
  toggleSmartArtRtl,
  updateSmartArtElement,
} from '../../utils/smartArtEngine';
import { latexToLinearUnicode, saveCustomEquation } from '../../utils/equationPresets';
import {
  EquationJustification,
  insertEquationBox,
  MathFieldEl,
  setLastActiveMathField,
} from '../ribbon/tabs/InsertTab/symbols/equation_subTab/common/mathUtils';

interface EditorPageProps {
  content: string;
  pageNumber: number;
  totalPages: number;
  config: PageConfig;
  zoom: number;
  calibrationScale?: number;
  readOnly?: boolean;
  onContentChange?: (
    html: string,
    pageIndex: number,
    historyMode?: HistoryCommitMode,
    options?: { immediateRepaginate?: boolean }
  ) => void;
  onFocus?: (e: React.FocusEvent<HTMLDivElement>) => void;
  showFormattingMarks: boolean;
  historyApplySeq?: number;
  
  // Header/Footer Props
  activeEditingArea?: EditingArea;
  setActiveEditingArea?: (area: EditingArea) => void;
  headerContent?: string;
  setHeaderContent?: (html: string) => void;
  footerContent?: string;
  setFooterContent?: (html: string) => void;
  
  // Different First Page Support
  firstHeaderContent?: string;
  setFirstHeaderContent?: (html: string) => void;
  firstFooterContent?: string;
  setFirstFooterContent?: (html: string) => void;
  isActivePage?: boolean;
}


const CARET_BLOCK_TAGS = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'TR', 'BLOCKQUOTE', 'PRE']);

const getTextLength = (node: Node): number => {
  if (node.nodeType === Node.TEXT_NODE) return (node.nodeValue || "").length;
  if (node.nodeType === Node.ELEMENT_NODE) {
    const el = node as HTMLElement;
    if (el.tagName === 'MATH-FIELD' || el.classList.contains('prodoc-page-break') || el.tagName === 'BR') return 1;
    let len = 0;
    node.childNodes.forEach((c) => (len += getTextLength(c)));
    if (CARET_BLOCK_TAGS.has(el.tagName)) len += 1;
    return len;
  }
  let len = 0;
  node.childNodes.forEach((c) => (len += getTextLength(c)));
  return len;
};

const EditorPageComponent: React.FC<EditorPageProps> = ({
  content,
  pageNumber,
  totalPages,
  config,
  zoom,
  calibrationScale = 1,
  readOnly,
  onContentChange,
  onFocus,
  showFormattingMarks,
  activeEditingArea = 'body',
  setActiveEditingArea,
  headerContent = '',
  setHeaderContent,
  footerContent = '',
  setFooterContent,
  firstHeaderContent = '',
  setFirstHeaderContent,
  firstFooterContent = '',
  setFirstFooterContent,
  isActivePage = false,
  historyApplySeq = 0,
}) => {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [editorElement, setEditorElement] = useState<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const isComposingRef = useRef(false);
  const pendingExternalSyncRef = useRef(false);
  const isHeaderComposingRef = useRef(false);
  const isFooterComposingRef = useRef(false);
  const scale = (zoom / 100) * calibrationScale;
  const { 
    isKeyboardLocked, 
    isTableResizerEnabled, 
    selectionMode, 
    formatPainterStyles,
    applyFormatPainterToSelection,
    undo, 
    redo, 
    setActiveElementType,
    activeSmartArt,
    activeSmartArtNodeId,
    showSmartArtDialog,
    selectSmartArtElement,
    openSmartArtDialog,
    applySmartArtConfig,
    deleteActiveSmartArt,
    selectShapeElement,
    focusActiveShapeText,
    footnotes,
    updateFootnote,
    removeFootnote,
    endnotes,
    updateEndnote,
    removeEndnote
  } = useEditor();

  const { isGestureLocked } = useGestureContext();

  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || theme === 'ocean';
  const defaultPaperBg = isDarkMode 
    ? (theme === 'ocean' ? '#001a3d' : '#0f172a') 
    : '#ffffff';
  const defaultPaperInk = isDarkMode 
    ? (theme === 'ocean' ? '#f0fdff' : '#f8fafc') 
    : '#000000';

  const pageFootnoteIds = useMemo(() => {
    if (!content) return [];
    const regex = /class="[^"]*prodoc-footnote-ref[^"]*"[^>]*data-note-id="([^"]+)"/g;
    const ids: string[] = [];
    let match;
    while ((match = regex.exec(content)) !== null) {
      if (match[1] && !ids.includes(match[1])) {
        ids.push(match[1]);
      }
    }
    return ids;
  }, [content]);

  const pageFootnotes = useMemo(() => {
    if (!footnotes) return [];
    return footnotes.filter(f => pageFootnoteIds.includes(f.id));
  }, [footnotes, pageFootnoteIds]);

  const isLastPage = pageNumber === totalPages;

  const [selectedImage, setSelectedImage] = useState<HTMLElement | null>(null);
  const [selectedTable, setSelectedTable] = useState<HTMLTableElement | null>(null);
  const [tables, setTables] = useState<HTMLTableElement[]>([]);
  const lastSelectedCellRef = useRef<HTMLTableCellElement | null>(null);

  // Equation Options Popover State
  const [equationMenu, setEquationMenu] = useState<{
    wrapper: HTMLElement;
    mathField: MathFieldEl;
    x: number;
    y: number;
  } | null>(null);
  const [saveEqDraft, setSaveEqDraft] = useState<{ title: string } | null>(null);
  const equationMenuRef = useRef<HTMLDivElement>(null);

  // Custom Table Context Menu State
  const [contextMenu, setContextMenu] = useState<{
    visible: boolean;
    x: number;
    y: number;
    cell: HTMLTableCellElement | null;
    table: HTMLTableElement | null;
  }>({
    visible: false,
    x: 0,
    y: 0,
    cell: null,
    table: null,
  });

  // Keyboard navigation for context menu
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  const contextMenuRef = useRef<HTMLDivElement>(null);

  // Table Column Sort States
  const [isSortModalOpen, setIsSortModalOpen] = useState(false);
  const [sortColIndex, setSortColIndex] = useState(0);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [sortExcludeHeader, setSortExcludeHeader] = useState(true);
  const [sortType, setSortType] = useState<'auto' | 'text' | 'number' | 'date'>('auto');

  // Table Properties Modal States + Dirty Field Tracking
  const [isTablePropertiesOpen, setIsTablePropertiesOpen] = useState(false);
  const [propertiesTable, setPropertiesTable] = useState<HTMLTableElement | null>(null);
  const dirtyPropFieldsRef = useRef<Set<string>>(new Set());
  const markPropFieldDirty = useCallback((field: string) => {
    dirtyPropFieldsRef.current.add(field);
  }, []);

  // Context Menu Split Cells, Formula, Draw/Eraser & Drag Multi-Cell Selection
  const [splitCellsTarget, setSplitCellsTarget] = useState<{
    table: HTMLTableElement;
    cell: HTMLTableCellElement;
    hasMulti: boolean;
  } | null>(null);
  const [formulaDialogTarget, setFormulaDialogTarget] = useState<{
    table: HTMLTableElement;
    cell: HTMLTableCellElement;
  } | null>(null);
  const [tableDrawMode, setTableDrawMode] = useState<'none' | 'draw' | 'eraser'>('none');
  const tableDragStartCellRef = useRef<HTMLTableCellElement | null>(null);
  const isTableDraggingRef = useRef(false);

  const [tableWidth, setTableWidth] = useState('100%');
  const [cellPadding, setCellPadding] = useState('medium');
  const [tableAlign, setTableAlign] = useState('left');
  const [borderColor, setBorderColor] = useState('#cbd5e1');
  const [borderWidth, setBorderWidth] = useState('1px');
  const [zebraStriping, setZebraStriping] = useState(false);
  const [headerColor, setHeaderColor] = useState('transparent');
  const [repeatHeader, setRepeatHeader] = useState(false);
  const [keepTogether, setKeepTogether] = useState(false);

  // Advanced Table Properties States
  const [cantSplit, setCantSplit] = useState(true);
  const [customCellPadding, setCustomCellPadding] = useState(false);
  const [padTopBottom, setPadTopBottom] = useState(8);
  const [padLeftRight, setPadLeftRight] = useState(12);
  const [verticalAlign, setVerticalAlign] = useState<'top' | 'middle' | 'bottom'>('top');
  const [specifyRowHeight, setSpecifyRowHeight] = useState(false);
  const [rowHeightVal, setRowHeightVal] = useState(30);
  const [rowHeightMode, setRowHeightMode] = useState<'atLeast' | 'exactly'>('atLeast');
  const [specifyColWidth, setSpecifyColWidth] = useState(false);
  const [colWidthVal, setColWidthVal] = useState(100);
  const [colWidthUnit, setColWidthUnit] = useState<'px' | '%'>('px');
  const [textWrapping, setTextWrapping] = useState<'none' | 'around'>('none');

  useEffect(() => {
    dirtyPropFieldsRef.current = new Set();
    if (propertiesTable) {
      const currentWidth = propertiesTable.style.width || '100%';
      setTableWidth(currentWidth);

      const marginL = propertiesTable.style.marginLeft;
      const marginR = propertiesTable.style.marginRight;
      if (marginL === 'auto' && marginR === 'auto') {
        setTableAlign('center');
      } else if (marginL === 'auto') {
        setTableAlign('right');
      } else {
        setTableAlign('left');
      }

      const firstCell = propertiesTable.querySelector('td, th') as HTMLTableCellElement | null;
      if (firstCell) {
        // Standard or custom cell padding detection
        const padTop = firstCell.style.paddingTop;
        const padBottom = firstCell.style.paddingBottom;
        const padLeft = firstCell.style.paddingLeft;
        const padRight = firstCell.style.paddingRight;
        if (padTop || padBottom || padLeft || padRight) {
          setCustomCellPadding(true);
          setPadTopBottom(parseInt(padTop) || 8);
          setPadLeftRight(parseInt(padLeft) || 12);
        } else {
          setCustomCellPadding(false);
          const pad = firstCell.style.padding || '';
          if (pad.includes('4px') || pad === '4px 8px') {
            setCellPadding('small');
            setPadTopBottom(4);
            setPadLeftRight(8);
          } else if (pad.includes('12px') || pad === '12px 16px') {
            setCellPadding('large');
            setPadTopBottom(12);
            setPadLeftRight(16);
          } else {
            setCellPadding('medium');
            setPadTopBottom(8);
            setPadLeftRight(12);
          }
        }

        // Vertical Alignment detection
        const vAlign = firstCell.style.verticalAlign || 'top';
        setVerticalAlign(vAlign as 'top' | 'middle' | 'bottom');

        // Border detection
        const border = firstCell.style.border;
        if (border) {
          if (border.includes('2px')) setBorderWidth('2px');
          else setBorderWidth('1px');

          setBorderColor(normalizeBorderColorValue(border));
        }

        // Column width detection
        const wVal = firstCell.style.width;
        if (wVal) {
          setSpecifyColWidth(true);
          setColWidthVal(parseInt(wVal) || 100);
          setColWidthUnit(wVal.includes('%') ? '%' : 'px');
        } else {
          setSpecifyColWidth(false);
          setColWidthVal(100);
          setColWidthUnit('px');
        }
      }

      const firstRow = propertiesTable.rows[0];
      if (firstRow) {
        // Prevent split detection
        const rowCantSplit = firstRow.style.pageBreakInside === 'avoid' || firstRow.getAttribute('data-cant-split') === 'true';
        setCantSplit(rowCantSplit);

        // Row height detection
        const hVal = firstRow.style.height || firstRow.style.minHeight;
        if (hVal) {
          setSpecifyRowHeight(true);
          setRowHeightVal(parseInt(hVal) || 30);
          setRowHeightMode(firstRow.style.height ? 'exactly' : 'atLeast');
        } else {
          setSpecifyRowHeight(false);
          setRowHeightVal(30);
          setRowHeightMode('atLeast');
        }

        if (firstRow.cells.length > 0) {
          const bg = firstRow.cells[0].style.backgroundColor;
          if (bg && bg !== 'transparent') {
            if (bg.includes('f1f5f9') || bg.includes('rgb(241, 245, 249)')) setHeaderColor('#f1f5f9');
            else if (bg.includes('eff6ff') || bg.includes('rgb(239, 246, 255)')) setHeaderColor('#eff6ff');
            else if (bg.includes('fee2e2') || bg.includes('rgb(254, 226, 226)')) setHeaderColor('#fee2e2');
            else if (bg.includes('f0fdf4') || bg.includes('rgb(240, 253, 244)')) setHeaderColor('#f0fdf4');
            else setHeaderColor(bg);
          } else {
            setHeaderColor('transparent');
          }
        }
      }

      // Text wrapping detection
      const isFloating = propertiesTable.style.float && propertiesTable.style.float !== 'none';
      setTextWrapping(isFloating ? 'around' : 'none');

      let hasZebra = false;
      if (propertiesTable.rows.length > 2) {
        const secondRowBg = propertiesTable.rows[2]?.style.backgroundColor;
        if (secondRowBg && (secondRowBg.includes('f8fafc') || secondRowBg.includes('rgb(248, 250, 252)'))) {
          hasZebra = true;
        }
      }
      setZebraStriping(hasZebra);

      const repHeader = propertiesTable.getAttribute('data-repeat-header') === 'true';
      setRepeatHeader(repHeader);

      const keepTog = propertiesTable.getAttribute('data-keep-together') === 'true';
      setKeepTogether(keepTog);
    }
  }, [propertiesTable]);

  useEffect(() => {
    const handleClose = (e: Event) => {
      // Prevent closing if the scroll event is originating from inside the context menu itself
      if (e.type === 'scroll' && contextMenuRef.current && contextMenuRef.current.contains(e.target as Node)) {
        return;
      }
      setContextMenu((prev) => (prev.visible ? { ...prev, visible: false } : prev));
    };
    window.addEventListener('click', handleClose);
    window.addEventListener('scroll', handleClose, true);
    return () => {
      window.removeEventListener('click', handleClose);
      window.removeEventListener('scroll', handleClose, true);
    };
  }, []);

  useEffect(() => {
    if (editorRef.current) {
      const updateTables = () => {
        setTables(Array.from(editorRef.current!.querySelectorAll('table')));
      };
      updateTables();
      const observer = new MutationObserver(updateTables);
      observer.observe(editorRef.current, { childList: true, subtree: true });
      return () => observer.disconnect();
    }
  }, [content]);

  // --- Table Actions & Context Menu Handlers ---
  const handleContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const cell = target.closest('td, th') as HTMLTableCellElement | null;
    if (cell) {
      e.preventDefault();
      const table = cell.closest('table') as HTMLTableElement | null;
      
      // Estimate the dimensions of the context menu to prevent overflowing edges
      const menuWidth = 220;
      const menuHeight = 430; // Highly accurate estimate of context menu height
      
      let clickX = e.clientX;
      let clickY = e.clientY;
      
      const viewportPadding = window.innerWidth < 640 ? 8 : 16;
      
      // Detect horizontal overflow and flip left if necessary
      if (clickX + menuWidth + viewportPadding > window.innerWidth) {
        clickX = clickX - menuWidth;
      }
      
      // Detect vertical overflow and flip upward if necessary
      if (clickY + menuHeight + viewportPadding > window.innerHeight) {
        clickY = clickY - menuHeight;
      }
      
      // Ensure it stays safely inside screen boundaries (safety clamp)
      const safeX = Math.max(viewportPadding, Math.min(clickX, window.innerWidth - menuWidth - viewportPadding));
      const safeY = Math.max(viewportPadding, Math.min(clickY, window.innerHeight - menuHeight - viewportPadding));
      
      setContextMenu({
        visible: true,
        x: safeX,
        y: safeY,
        cell,
        table,
      });
    }
  };

  // Focus & Click outside for context menu
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (contextMenu.visible && contextMenuRef.current && !contextMenuRef.current.contains(e.target as Node)) {
        setContextMenu((prev) => ({ ...prev, visible: false }));
      }
    };
    
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (!contextMenu.visible) return;
      
      if (e.key === 'Escape') {
        e.preventDefault();
        setContextMenu((prev) => ({ ...prev, visible: false }));
        editorRef.current?.focus();
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        // Prevent browser window from scrolling when context menu is active
        e.preventDefault();
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [contextMenu.visible]);

  // Maintain focus and set initial item focus
  useEffect(() => {
    if (contextMenu.visible && contextMenuRef.current) {
      const timer = setTimeout(() => {
        contextMenuRef.current?.focus();
        const buttons = contextMenuRef.current?.querySelectorAll('button');
        if (buttons && buttons.length > 0) {
          setFocusedIndex(0);
          (buttons[0] as HTMLButtonElement).focus();
        }
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setFocusedIndex(-1);
    }
  }, [contextMenu.visible]);

  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!contextMenu.visible || !contextMenuRef.current) return;
    
    const buttons = Array.from(contextMenuRef.current.querySelectorAll('button')) as HTMLButtonElement[];
    if (buttons.length === 0) return;

    const activeEl = document.activeElement as HTMLButtonElement;
    const currentActiveIndex = buttons.indexOf(activeEl);
    const activeIndex = currentActiveIndex >= 0 ? currentActiveIndex : (focusedIndex >= 0 ? focusedIndex : 0);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      e.stopPropagation();
      const nextIndex = (activeIndex + 1) % buttons.length;
      setFocusedIndex(nextIndex);
      buttons[nextIndex]?.focus();
      buttons[nextIndex]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      e.stopPropagation();
      const prevIndex = (activeIndex - 1 + buttons.length) % buttons.length;
      setFocusedIndex(prevIndex);
      buttons[prevIndex]?.focus();
      buttons[prevIndex]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } else if (e.key === 'Tab') {
      e.preventDefault();
      e.stopPropagation();
      const nextIndex = e.shiftKey
        ? (activeIndex - 1 + buttons.length) % buttons.length
        : (activeIndex + 1) % buttons.length;
      setFocusedIndex(nextIndex);
      buttons[nextIndex]?.focus();
      buttons[nextIndex]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  };

  const handleSortColumn = () => {
    const cell = contextMenu.cell;
    const table = contextMenu.table;
    if (!cell || !table) return;
    const pos = getCellGridPosition(table, cell);
    setSortColIndex(pos?.colIndex ?? cell.cellIndex ?? 0);
    setIsSortModalOpen(true);
  };

  const applySortColumn = (criteria?: TableSortCriterion[], excludeHeader?: boolean) => {
    const table = contextMenu.table;
    if (!table) return;

    table.classList.add('is-resizing');
    const activeCriteria: TableSortCriterion[] =
      criteria && criteria.length > 0
        ? criteria
        : [{ colIndex: sortColIndex, type: sortType, direction: sortDirection }];
    sortTableRows(table, activeCriteria, excludeHeader ?? sortExcludeHeader);

    setTimeout(() => {
      table.classList.remove('is-resizing');
    }, 300);

    setIsSortModalOpen(false);

    if (onContentChange && editorRef.current) {
      editorRef.current.dataset.commitImmediate = 'true';
      onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
    }
  };

  const insertRow = (where: 'above' | 'below') => {
    const cell = contextMenu.cell;
    const table = contextMenu.table;
    if (!cell || !table) return;
    table.classList.add('is-resizing');
    const newRow = insertTableRow(table, cell, where);
    if (newRow) {
      newRow.classList.remove('is-deleting');
      requestAnimationFrame(() => {
        newRow.classList.add('is-inserted');
      });
      newRow.addEventListener('animationend', () => {
        newRow.classList.remove('is-inserted');
      }, { once: true });
    }
    setTimeout(() => {
      table.classList.remove('is-resizing');
    }, 300);
    if (onContentChange && editorRef.current) {
      onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
    }
  };

  const insertCol = (where: 'left' | 'right') => {
    const cell = contextMenu.cell;
    const table = contextMenu.table;
    if (!cell || !table) return;
    table.classList.add('is-resizing');
    insertTableColumn(table, cell, where);
    setTimeout(() => {
      table.classList.remove('is-resizing');
    }, 300);
    if (onContentChange && editorRef.current) {
      onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
    }
  };

  const mergeCells = () => {
    const cell = contextMenu.cell;
    const table = contextMenu.table;
    if (!cell || !table) return;
    if (mergeTableCells(table, cell)) {
      if (onContentChange && editorRef.current) {
        onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
      }
    }
  };

  const splitCells = () => {
    const cell = contextMenu.cell;
    const table = contextMenu.table;
    if (!cell || !table) return;
    setSplitCellsTarget({
      table,
      cell,
      hasMulti: getSelectedTableCells(table).length > 1,
    });
  };

  const deleteRow = () => {
    const cell = contextMenu.cell;
    const table = contextMenu.table;
    if (!cell || !table) return;
    deleteTableRow(table, cell);
    if (onContentChange && editorRef.current) {
      editorRef.current.dataset.commitImmediate = 'true';
      onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
    }
  };

  const deleteCol = () => {
    const cell = contextMenu.cell;
    const table = contextMenu.table;
    if (!cell || !table) return;
    deleteTableColumn(table, cell);
    if (onContentChange && editorRef.current) {
      editorRef.current.dataset.commitImmediate = 'true';
      onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
    }
  };

  const deleteTable = () => {
    const table = contextMenu.table;
    if (table) {
      clearSelectedCellHighlights(table);
      table.remove();
      setSelectedTable(null);
      ensureEditorHasBlock(editorRef.current);
      if (onContentChange && editorRef.current) {
        editorRef.current.dataset.commitImmediate = 'true';
        onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
      }
    }
  };

  const showProperties = () => {
    if (contextMenu.table) {
      dirtyPropFieldsRef.current = new Set();
      setPropertiesTable(contextMenu.table);
      setIsTablePropertiesOpen(true);
    }
  };

  const handleContextAction = (action: string) => {
    setContextMenu((prev) => ({ ...prev, visible: false }));
    const tbl = contextMenu.table;
    const cell = contextMenu.cell;

    switch (action) {
      case 'insertRowAbove':
        insertRow('above');
        break;
      case 'insertRowBelow':
        insertRow('below');
        break;
      case 'insertColLeft':
        insertCol('left');
        break;
      case 'insertColRight':
        insertCol('right');
        break;
      case 'mergeCells':
        mergeCells();
        break;
      case 'splitCells':
        splitCells();
        break;
      case 'splitTable': {
        const row = cell?.closest('tr') as HTMLTableRowElement | null;
        if (tbl && row && splitTableAtRow(tbl, row)) {
          if (onContentChange && editorRef.current) {
            editorRef.current.dataset.commitImmediate = 'true';
            onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
          }
        }
        break;
      }
      case 'autoFitContents':
        if (tbl) {
          tbl.style.width = 'auto';
          tbl.style.tableLayout = 'auto';
          tbl.querySelectorAll('td, th').forEach((c) => {
            (c as HTMLElement).style.width = '';
          });
          if (onContentChange && editorRef.current) {
            editorRef.current.dataset.commitImmediate = 'true';
            onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
          }
        }
        break;
      case 'autoFitWindow':
        if (tbl) {
          tbl.style.width = '100%';
          tbl.style.tableLayout = 'fixed';
          tbl.querySelectorAll('td, th').forEach((c) => {
            (c as HTMLElement).style.width = '';
          });
          if (onContentChange && editorRef.current) {
            editorRef.current.dataset.commitImmediate = 'true';
            onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
          }
        }
        break;
      case 'distributeRows':
        if (tbl) {
          distributeTableRows(tbl);
          if (onContentChange && editorRef.current) {
            editorRef.current.dataset.commitImmediate = 'true';
            onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
          }
        }
        break;
      case 'distributeCols':
        if (tbl) {
          distributeTableColumns(tbl);
          if (onContentChange && editorRef.current) {
            editorRef.current.dataset.commitImmediate = 'true';
            onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
          }
        }
        break;
      case 'openFormula':
        if (tbl && cell) {
          setFormulaDialogTarget({ table: tbl, cell });
        }
        break;
      case 'toggleRepeatHeader':
        if (tbl) {
          toggleRepeatHeaderRow(tbl);
          if (onContentChange && editorRef.current) {
            editorRef.current.dataset.commitImmediate = 'true';
            onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
          }
        }
        break;
      case 'deleteRow':
        deleteRow();
        break;
      case 'deleteCol':
        deleteCol();
        break;
      case 'deleteTable':
        deleteTable();
        break;
      case 'properties':
        showProperties();
        break;
      case 'toggleKeepTogether': {
        if (tbl) {
          const isCurrentlyKeepTogether = tbl.classList.contains('table-row-keep-together') || tbl.rows[0]?.getAttribute('data-cant-split') === 'true';
          const newValue = !isCurrentlyKeepTogether;

          if (newValue) {
            tbl.classList.add('table-row-keep-together');
          } else {
            tbl.classList.remove('table-row-keep-together');
          }

          Array.from(tbl.rows).forEach((row) => {
            if (newValue) {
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

          if (onContentChange && editorRef.current) {
            editorRef.current.dataset.commitImmediate = 'true';
            onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
          }
        }
        break;
      }
      case 'sortColumn':
        handleSortColumn();
        break;
      default:
        break;
    }
  };

  const applyProperties = () => {
    if (!propertiesTable) return;
    const dirty = dirtyPropFieldsRef.current;
    const applyAll = dirty.size === 0;

    if (applyAll || dirty.has('tableWidth')) {
      propertiesTable.style.width = tableWidth;
    }

    if (applyAll || dirty.has('textWrapping') || dirty.has('tableAlign')) {
      if (textWrapping === 'around') {
        propertiesTable.style.float = tableAlign === 'right' ? 'right' : 'left';
        propertiesTable.style.clear = 'none';
        propertiesTable.style.display = 'table';
        if (tableAlign === 'right') {
          propertiesTable.style.marginLeft = '16px';
          propertiesTable.style.marginRight = '0';
        } else {
          propertiesTable.style.marginRight = '16px';
          propertiesTable.style.marginLeft = '0';
        }
        propertiesTable.style.marginTop = '8px';
        propertiesTable.style.marginBottom = '8px';
      } else {
        propertiesTable.style.float = 'none';
        propertiesTable.style.clear = 'both';
        if (tableAlign === 'center') {
          propertiesTable.style.marginLeft = 'auto';
          propertiesTable.style.marginRight = 'auto';
        } else if (tableAlign === 'right') {
          propertiesTable.style.marginLeft = 'auto';
          propertiesTable.style.marginRight = '0';
        } else {
          propertiesTable.style.marginLeft = '0';
          propertiesTable.style.marginRight = 'auto';
        }
        propertiesTable.style.marginTop = '';
        propertiesTable.style.marginBottom = '';
      }
    }

    const cells = Array.from(propertiesTable.querySelectorAll('td, th')) as HTMLTableCellElement[];
    cells.forEach((cell) => {
      if (applyAll || dirty.has('padding')) {
        if (customCellPadding) {
          cell.style.padding = '';
          cell.style.paddingTop = `${padTopBottom}px`;
          cell.style.paddingBottom = `${padTopBottom}px`;
          cell.style.paddingLeft = `${padLeftRight}px`;
          cell.style.paddingRight = `${padLeftRight}px`;
        } else {
          cell.style.paddingTop = '';
          cell.style.paddingBottom = '';
          cell.style.paddingLeft = '';
          cell.style.paddingRight = '';
          if (cellPadding === 'small') {
            cell.style.padding = '4px 8px';
          } else if (cellPadding === 'large') {
            cell.style.padding = '12px 16px';
          } else {
            cell.style.padding = '8px 12px';
          }
        }
      }

      if (applyAll || dirty.has('verticalAlign')) {
        cell.style.verticalAlign = verticalAlign;
      }

      if (applyAll || dirty.has('borders')) {
        if (borderColor === 'none') {
          cell.style.border = 'none';
        } else {
          cell.style.border = `${borderWidth} solid ${borderColor}`;
        }
      }

      if (applyAll || dirty.has('colWidth')) {
        if (specifyColWidth) {
          cell.style.width = `${colWidthVal}${colWidthUnit}`;
        } else {
          cell.style.width = '';
        }
      }
    });

    const rows = Array.from(propertiesTable.rows);
    rows.forEach((row) => {
      if (applyAll || dirty.has('rowHeight')) {
        if (specifyRowHeight) {
          if (rowHeightMode === 'exactly') {
            row.style.height = `${rowHeightVal}px`;
            row.style.minHeight = '';
            Array.from(row.cells).forEach((cell: any) => {
              cell.style.height = `${rowHeightVal}px`;
              cell.style.minHeight = '';
            });
          } else {
            row.style.minHeight = `${rowHeightVal}px`;
            row.style.height = '';
            Array.from(row.cells).forEach((cell: any) => {
              cell.style.minHeight = `${rowHeightVal}px`;
              cell.style.height = '';
            });
          }
        } else {
          row.style.height = '';
          row.style.minHeight = '';
          Array.from(row.cells).forEach((cell: any) => {
            cell.style.height = '';
            cell.style.minHeight = '';
          });
        }
      }

      if (applyAll || dirty.has('cantSplit')) {
        if (cantSplit) {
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
      }
    });

    if (applyAll || dirty.has('cantSplit')) {
      if (cantSplit) {
        propertiesTable.classList.add('table-row-keep-together');
      } else {
        propertiesTable.classList.remove('table-row-keep-together');
      }
    }

    if (applyAll || dirty.has('headerColor')) {
      const firstRow = propertiesTable.rows[0];
      if (firstRow) {
        Array.from(firstRow.cells).forEach((cell: any) => {
          cell.style.backgroundColor = headerColor;
          if (headerColor && headerColor !== 'transparent') {
            cell.setAttribute('data-cell-shading', headerColor);
          } else {
            cell.removeAttribute('data-cell-shading');
          }
        });
      }
    }

    if (applyAll || dirty.has('zebraStriping')) {
      for (let i = 1; i < propertiesTable.rows.length; i++) {
        const row = propertiesTable.rows[i];
        const isEven = i % 2 === 0;
        Array.from(row.cells).forEach((cell: any) => {
          if (zebraStriping && isEven) {
            cell.style.backgroundColor = '#f8fafc';
          } else if (zebraStriping) {
            cell.style.backgroundColor = 'transparent';
          } else {
            if (cell.style.backgroundColor === 'rgb(248, 250, 252)' || cell.style.backgroundColor === '#f8fafc') {
              cell.style.backgroundColor = 'transparent';
            }
          }
        });
      }
    }

    if (applyAll || dirty.has('repeatHeader')) {
      if (repeatHeader) {
        propertiesTable.setAttribute('data-repeat-header', 'true');
      } else {
        propertiesTable.removeAttribute('data-repeat-header');
      }
    }

    if (applyAll || dirty.has('keepTogether')) {
      if (keepTogether) {
        propertiesTable.setAttribute('data-keep-together', 'true');
      } else {
        propertiesTable.removeAttribute('data-keep-together');
      }
    }

    setIsTablePropertiesOpen(false);

    if (onContentChange && editorRef.current) {
      editorRef.current.dataset.commitImmediate = 'true';
      onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
    }
  };

  // Smart Selection Refs
  const wordPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const superLongPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const smartSelectionTriggeredRef = useRef(false);

  const isHeaderFooterMode = activeEditingArea === 'header' || activeEditingArea === 'footer';
  const isFirstPage = pageNumber === 1;
  const useDifferentFirstPage = config.differentFirstPage;

  const isContentEmpty = useMemo(() => {
    if (!content) return true;
    const stripped = content.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
    const hasMedia = /<(img|table|math-field|hr|svg|iframe)/i.test(content);
    return stripped === '' && !hasMedia;
  }, [content]);

  const showEmptyState = pageNumber === 1 && totalPages === 1 && isContentEmpty && !isHeaderFooterMode && !readOnly;

  const handleStartWriting = () => {
    if (editorRef.current) {
      editorRef.current.focus();
      const sel = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(editorRef.current);
      range.collapse(false);
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  };

  const handleInsertOutline = () => {
    const outlineHtml = `<h1>Project Proposal</h1><p>A concise overview of the background, target audience, and primary objectives of this document.</p><h2>1. Executive Summary</h2><p>Summary of key requirements, deliverables, and projected timelines.</p><h2>2. Objectives &amp; Scope</h2><p>Detailed outline of core milestones and anticipated achievements.</p><h2>3. Implementation Plan</h2><p>Step-by-step phased approach, resource allocation, and key deliverables.</p><h2>4. Conclusion &amp; Next Steps</h2><p>Action items and final sign-off criteria.</p>`;
    if (editorRef.current) {
      editorRef.current.innerHTML = outlineHtml;
      editorRef.current.focus();
    }
    if (onContentChange) {
      onContentChange(outlineHtml, pageNumber - 1, 'immediate');
    }
  };

  const handleOpenDocument = () => {
    window.dispatchEvent(new CustomEvent('prodoc:switchTab', { detail: RibbonTab.FILE }));
  };

  // Determine active header/footer content based on page number and config
  const activeHeaderContent = useDifferentFirstPage && isFirstPage ? firstHeaderContent : headerContent;
  const activeFooterContent = useDifferentFirstPage && isFirstPage ? firstFooterContent : footerContent;
  
  // Determine setter for header/footer
  const handleHeaderInput = (e: React.FormEvent<HTMLDivElement>) => {
    const val = e.currentTarget.innerHTML;
    if (useDifferentFirstPage && isFirstPage) {
      if (setFirstHeaderContent) setFirstHeaderContent(val);
    } else {
      if (setHeaderContent) setHeaderContent(val);
    }
  };

  const handleFooterInput = (e: React.FormEvent<HTMLDivElement>) => {
    const val = e.currentTarget.innerHTML;
    if (useDifferentFirstPage && isFirstPage) {
      if (setFirstFooterContent) setFirstFooterContent(val);
    } else {
      if (setFooterContent) setFooterContent(val);
    }
  };
  
  // Dimensions in Inches derived from exact physical paper definition
  const phys = getPhysicalDimensions(
    config.size as string,
    config.orientation,
    config.customWidth,
    config.customHeight
  );
  const widthIn = phys.widthInches;
  const heightIn = phys.heightInches;

  // Minimum body gap (approx 2 inches) used for safe header/footer max height calculation
  const MIN_BODY_GAP_IN = 2; 

  useMathLive(content, editorRef);

  // Listen for Equation Options dropdown (▼) clicks when this page is active
  useEffect(() => {
    if (!isActivePage) {
      setEquationMenu(null);
      return;
    }

    const handleOpenEquationMenu = (e: Event) => {
      const detail = (e as CustomEvent).detail as {
        wrapper?: HTMLElement;
        mathField?: MathFieldEl;
        rect?: DOMRect;
      } | undefined;
      if (!detail?.wrapper || !detail?.mathField || !editorRef.current?.contains(detail.wrapper)) return;

      const menuW = 240;
      const menuH = 310;
      const pad = 12;
      const rect = detail.rect || detail.wrapper.getBoundingClientRect();
      const x = Math.max(pad, Math.min(rect.left, window.innerWidth - menuW - pad));
      const y =
        rect.bottom + 6 + menuH > window.innerHeight - pad
          ? Math.max(pad, rect.top - menuH - 6)
          : rect.bottom + 6;

      setActiveElementType('equation');
      setSaveEqDraft(null);
      setEquationMenu({
        wrapper: detail.wrapper,
        mathField: detail.mathField,
        x,
        y,
      });
    };

    const handleDismiss = (e: Event) => {
      if (e.type === 'keydown' && (e as KeyboardEvent).key !== 'Escape') return;
      if (
        e.type === 'mousedown' &&
        equationMenuRef.current &&
        equationMenuRef.current.contains(e.target as Node)
      ) {
        return;
      }
      setEquationMenu(null);
    };

    window.addEventListener('prodoc:equation-menu', handleOpenEquationMenu);
    document.addEventListener('mousedown', handleDismiss);
    window.addEventListener('keydown', handleDismiss);
    return () => {
      window.removeEventListener('prodoc:equation-menu', handleOpenEquationMenu);
      document.removeEventListener('mousedown', handleDismiss);
      window.removeEventListener('keydown', handleDismiss);
    };
  }, [isActivePage]);

  // Sync global Draw Table / Eraser mode
  useEffect(() => {
    const onDrawMode = (e: Event) => {
      const mode = ((e as CustomEvent).detail?.mode || 'none') as 'none' | 'draw' | 'eraser';
      setTableDrawMode(mode);
    };
    window.addEventListener('prodoc:table-draw-mode', onDrawMode);
    return () => window.removeEventListener('prodoc:table-draw-mode', onDrawMode);
  }, []);

  // --- Image & Table Click Handling ---
  const handleEditorClick = (e: React.MouseEvent) => {
    if (selectionMode) handleSmartClick(e);
    if (isTableDraggingRef.current) {
      isTableDraggingRef.current = false;
      return;
    }

    const target = e.target as HTMLElement;
    const smartArtEl = target.closest('.prodoc-smartart') as HTMLElement | null;
    if (smartArtEl) {
      selectSmartArtElement?.(target);
      selectShapeElement?.(null);
      setSelectedImage(smartArtEl);
      setSelectedTable(null);
      clearSelectedCellHighlights(editorRef.current || undefined);
      lastSelectedCellRef.current = null;
      e.stopPropagation();
      return;
    } else {
      selectSmartArtElement?.(null);
    }

    const shapeEl = target.closest('.prodoc-shape') as HTMLElement | null;
    if (target.tagName === 'IMG') {
      selectShapeElement?.(null);
      setSelectedImage(target);
      setActiveElementType('image');
      e.stopPropagation();
    } else if (shapeEl) {
      document.querySelectorAll('.prodoc-shape[data-editing-text="true"]').forEach((node) => {
        if (node !== shapeEl) node.removeAttribute('data-editing-text');
      });
      selectShapeElement?.(shapeEl);
      setSelectedTable(null);
      clearSelectedCellHighlights(editorRef.current || undefined);
      lastSelectedCellRef.current = null;
      const isEditingTextNow =
        shapeEl.classList.contains('prodoc-textbox') ||
        (shapeEl.getAttribute('data-editing-text') === 'true' && Boolean(target.closest('.prodoc-shape-text')));
      if (!isEditingTextNow) {
        setSelectedImage(shapeEl);
        e.stopPropagation();
      } else {
        setSelectedImage(null);
      }
      return;
    } else {
      selectShapeElement?.(null);
      document.querySelectorAll('.prodoc-shape[data-editing-text="true"]').forEach((node) => {
        node.removeAttribute('data-editing-text');
      });
      setSelectedImage(null);
    }

    const table = target.closest('table') as HTMLTableElement | null;
    const clickedCell = target.closest('td, th') as HTMLTableCellElement | null;
    if (table) {
      setSelectedTable(table);
      setActiveElementType('table');

      if (tableDrawMode !== 'none' && clickedCell) {
        e.preventDefault();
        e.stopPropagation();
        const changed =
          tableDrawMode === 'draw'
            ? drawTableSplitByPoint(table, clickedCell, e.clientX, e.clientY)
            : eraseTableBorderByPoint(table, clickedCell, e.clientX, e.clientY);
        if (changed && onContentChange && editorRef.current) {
          editorRef.current.dataset.commitImmediate = 'true';
          onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
        }
        return;
      }

      if (clickedCell && e.shiftKey && lastSelectedCellRef.current && table.contains(lastSelectedCellRef.current)) {
        e.preventDefault();
        selectTableCellsRect(table, lastSelectedCellRef.current, clickedCell);
      } else if (clickedCell) {
        clearSelectedCellHighlights(editorRef.current || undefined);
        lastSelectedCellRef.current = clickedCell;
      }
    } else {
      setSelectedTable(null);
      clearSelectedCellHighlights(editorRef.current || undefined);
      lastSelectedCellRef.current = null;
      if (target.closest('.equation-wrapper') || target.closest('math-field') || target.closest('.math-inline') || target.closest('.math-display')) {
        setActiveElementType('equation');
      } else if (target.tagName !== 'IMG') {
        setActiveElementType('text');
      }
    }
  };

  const handleEditorDoubleClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const smartArtEl = target.closest('.prodoc-smartart') as HTMLElement | null;
    if (smartArtEl) {
      e.preventDefault();
      e.stopPropagation();
      selectSmartArtElement?.(target);
      openSmartArtDialog?.('edit');
      return;
    }
    const shapeEl = target.closest('.prodoc-shape') as HTMLElement | null;
    if (shapeEl) {
      e.preventDefault();
      e.stopPropagation();
      setSelectedImage(null);
      selectShapeElement?.(shapeEl);
      focusActiveShapeText?.();
    }
  };

  const handleImageUpdate = () => {
    if (selectedImage && selectedImage.classList.contains('prodoc-shape')) {
      selectShapeElement?.(selectedImage);
    } else if (selectedImage && selectedImage.classList.contains('prodoc-smartart')) {
      const parsed = parseSmartArtFromElement(selectedImage);
      if (parsed) {
        const nextWidth = Math.max(
          220,
          Math.round(selectedImage.clientWidth || parseFloat(selectedImage.style.width) || 640)
        );
        const updated = { ...parsed, widthPx: nextWidth };
        updateSmartArtElement(selectedImage, updated);
        selectedImage.setAttribute('data-selected', 'true');
        applySmartArtConfig(updated, 'update');
      }
    }
    if (editorRef.current && onContentChange) {
      editorRef.current.dataset.commitImmediate = 'true';
      onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
    }
  };

  const getCaretCharacterOffsetWithin = (element: HTMLElement) => {
    let caretOffset = 0;
    const doc = element.ownerDocument || document;
    const win = doc.defaultView || window;
    const sel = win.getSelection();
    if (sel && sel.rangeCount > 0) {
      try {
        const range = sel.getRangeAt(0);
        if (element.contains(range.startContainer)) {
          let found = false;
          const countAtom = (el: HTMLElement) =>
            el.tagName === 'BR' || el.tagName === 'MATH-FIELD' || el.classList.contains('prodoc-page-break');

          const walk = (node: Node) => {
            if (found) return;
            if (node === range.startContainer) {
              if (node.nodeType === Node.TEXT_NODE) {
                caretOffset += range.startOffset;
              } else {
                for (let i = 0; i < range.startOffset; i++) {
                  const child = node.childNodes[i];
                  if (child) caretOffset += getTextLength(child);
                }
              }
              found = true;
              return;
            }
            if (node.nodeType === Node.TEXT_NODE) {
              caretOffset += (node.nodeValue || "").length;
            } else if (node.nodeType === Node.ELEMENT_NODE) {
              const el = node as HTMLElement;
              if (countAtom(el)) {
                caretOffset += 1;
              } else {
                for (let i = 0; i < node.childNodes.length; i++) {
                  walk(node.childNodes[i]);
                  if (found) return;
                }
                if (node !== element && CARET_BLOCK_TAGS.has(el.tagName)) {
                  caretOffset += 1;
                }
              }
            }
          };

          walk(element);
        }
      } catch (_e) {
        // ignore
      }
    }
    return caretOffset;
  };

  const setCaretPosition = (element: HTMLElement, offset: number): boolean => {
    let charIndex = 0;
    const range = document.createRange();
    range.setStart(element, 0);
    range.collapse(true);
    let found = false;

    const walk = (node: Node) => {
      if (found) return;
      if (node.nodeType === Node.TEXT_NODE) {
        const len = (node.nodeValue || "").length;
        if (charIndex + len >= offset) {
          range.setStart(node, Math.max(0, Math.min(len, offset - charIndex)));
          range.collapse(true);
          found = true;
          return;
        }
        charIndex += len;
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement;
        if (el.tagName === 'BR' || el.tagName === 'MATH-FIELD' || el.classList.contains('prodoc-page-break')) {
          if (el.tagName === 'BR' && charIndex === offset && el.parentNode) {
            const idx = Array.prototype.indexOf.call(el.parentNode.childNodes, el);
            range.setStart(el.parentNode, Math.max(0, idx));
            range.collapse(true);
            found = true;
            return;
          }
          if (charIndex + 1 >= offset) {
            range.setStartAfter(el);
            range.collapse(true);
            found = true;
            return;
          }
          charIndex += 1;
        } else {
          for (let i = 0; i < node.childNodes.length; i++) {
            walk(node.childNodes[i]);
            if (found) return;
          }
          if (node !== element && CARET_BLOCK_TAGS.has(el.tagName)) {
            charIndex += 1;
          }
        }
      }
    };

    if (offset <= 0) {
      range.setStart(element, 0);
      range.collapse(true);
      found = true;
    } else {
      walk(element);
    }

    if (found) {
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
    return found;
  };

  // Clear stale selections on history restore
  useEffect(() => {
    setSelectedImage(null);
    setSelectedTable(null);
    selectSmartArtElement?.(null);
    selectShapeElement?.(null);
  }, [historyApplySeq, selectSmartArtElement, selectShapeElement]);

  // Sync content to editable div (never overwrite DOM mid-IME composition)
  useLayoutEffect(() => {
    if (editorRef.current) {
      if (isComposingRef.current) {
        pendingExternalSyncRef.current = true;
        return;
      }
      const activeEl = document.activeElement;
      const isMathFieldFocused = activeEl && activeEl.tagName.toLowerCase() === 'math-field' && editorRef.current.contains(activeEl);
      if (isMathFieldFocused) return;
      if (selectedImage && editorRef.current.contains(selectedImage)) return;

      const pendingEqId = editorRef.current.dataset.pendingEquationId;

      if (editorRef.current.innerHTML !== content) {
        const isFocused = !pendingEqId && (document.activeElement === editorRef.current || editorRef.current.contains(document.activeElement));
        let savedOffset = 0;
        if (isFocused) savedOffset = getCaretCharacterOffsetWithin(editorRef.current);

        editorRef.current.innerHTML = content;

        if (pendingEqId) {
          const pendingMf = editorRef.current.querySelector(`[data-equation-id="${pendingEqId}"] math-field`) as HTMLElement | null;
          if (pendingMf) {
            setActiveElementType('equation');
            requestAnimationFrame(() => pendingMf.focus({ preventScroll: true }));
          }
        } else if (isFocused) {
          const newContentLength = getTextLength(editorRef.current);
          if (savedOffset <= newContentLength) {
            editorRef.current.focus({ preventScroll: true });
            try {
              setCaretPosition(editorRef.current, savedOffset);
            } catch (_e) {
              /* ignore */
            }
          }
        }
      } else if (pendingEqId) {
        const pendingMf = editorRef.current.querySelector(`[data-equation-id="${pendingEqId}"] math-field`) as HTMLElement | null;
        if (pendingMf) {
          setActiveElementType('equation');
          requestAnimationFrame(() => pendingMf.focus({ preventScroll: true }));
        }
      }
    }
  }, [content, pageNumber, totalPages, selectedImage, historyApplySeq, setActiveElementType]);

  // Track selection to update active element type (e.g., for showing Table tabs)
  useEffect(() => {
    const handleSelectionChange = () => {
      if (!editorRef.current) return;
      if (editorRef.current.dataset.pendingEquationId) {
        setActiveElementType('equation');
        return;
      }
      
      const activeEl = document.activeElement;
      if (activeEl && activeEl.tagName.toLowerCase() === 'math-field' && editorRef.current.contains(activeEl)) {
        setActiveElementType('equation');
        return;
      }

      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;
      
      const node = selection.anchorNode;
      if (!node) return;
      
      // Only process if the selection is inside THIS page's editor
      if (!editorRef.current.contains(node)) return;
      
      const element = node.nodeType === Node.ELEMENT_NODE ? (node as HTMLElement) : node.parentElement;
      if (!element) return;
      
      if (element.closest('.prodoc-smartart')) {
        setActiveElementType('smartart');
      } else if (element.closest('.prodoc-shape')) {
        setActiveElementType('shape');
      } else if (element.closest('table')) {
        setActiveElementType('table');
      } else if (element.tagName === 'IMG' || element.closest('img')) {
        setActiveElementType('image');
      } else if (element.closest('.equation-wrapper') || element.closest('math-field') || element.closest('.math-inline') || element.closest('.math-display')) {
        setActiveElementType('equation');
      } else if (
        !editorRef.current.querySelector('.prodoc-smartart[data-selected="true"]') &&
        !editorRef.current.querySelector('.prodoc-shape[data-selected="true"]')
      ) {
        setActiveElementType('text');
      }
    };
    
    document.addEventListener('selectionchange', handleSelectionChange);
    
    // Also listen for focusin/focusout to catch math-field or shape inner text focus
    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || !editorRef.current?.contains(target)) return;
      if (target.tagName?.toLowerCase() === 'math-field' || target.closest('.equation-wrapper')) {
        setActiveElementType('equation');
        return;
      }
      const shapeHost = target.closest('.prodoc-shape') as HTMLElement | null;
      if (shapeHost) {
        selectShapeElement?.(shapeHost);
        setActiveElementType('shape');
      }
    };
    
    document.addEventListener('focusin', handleFocusIn);
    
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
      document.removeEventListener('focusin', handleFocusIn);
    };
  }, [setActiveElementType, selectShapeElement]);

  // Sync Header
  useEffect(() => {
    if (headerRef.current && !isHeaderComposingRef.current) {
      const isFocused = document.activeElement === headerRef.current;
      if (!isFocused && headerRef.current.innerHTML !== activeHeaderContent) {
        headerRef.current.innerHTML = activeHeaderContent;
      }
    }
  }, [activeHeaderContent]);

  // Sync Footer
  useEffect(() => {
    if (footerRef.current && !isFooterComposingRef.current) {
      const displayHtml = activeFooterContent
        .replace(/\[Page \d+\]/g, `[Page ${pageNumber}]`)
        .replace(/<span class="page-number-placeholder">\d+<\/span>/g, `<span class="page-number-placeholder">${pageNumber}</span>`);
      
      const isFocused = document.activeElement === footerRef.current;
      if (!isFocused && footerRef.current.innerHTML !== displayHtml) {
        footerRef.current.innerHTML = displayHtml;
      }
    }
  }, [activeFooterContent, pageNumber]);

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    const isImmediate = e.currentTarget.dataset.commitImmediate === 'true';
    if (isImmediate) {
      delete e.currentTarget.dataset.commitImmediate;
    }
    const wrapper = e.currentTarget.parentElement;
    const isOverflowing =
      columnCount === 1 &&
      Boolean(wrapper) &&
      e.currentTarget.scrollHeight > (wrapper?.clientHeight || 0) - 4;
    if (onContentChange) {
      onContentChange(
        e.currentTarget.innerHTML,
        pageNumber - 1,
        isImmediate ? 'immediate' : 'debounced',
        { immediateRepaginate: isImmediate || isOverflowing }
      );
    }
  };

  const handleTableNavigation = (e: React.KeyboardEvent): boolean => {
    if (e.key !== 'Tab') return false;
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return false;
    let node: Node | null = sel.anchorNode;
    let cell: HTMLTableCellElement | null = null;
    while (node && node !== editorRef.current) {
      if (node.nodeName === 'TD' || node.nodeName === 'TH') {
        cell = node as HTMLTableCellElement;
        break;
      }
      node = node.parentNode;
    }
    if (!cell) return false;
    e.preventDefault();
    const row = cell.closest('tr') as HTMLTableRowElement | null;
    const table = row?.closest('table') as HTMLTableElement | null;
    if (!table || !row) return true;

    clearSelectedCellHighlights(table);
    const validRows = Array.from(table.rows).filter(
      (r) => r.getAttribute('data-repeated-header-row') !== 'true' && r.cells.length > 0
    );
    const currentRowIndex = validRows.indexOf(row);
    const rowCells = Array.from(row.cells);
    const currentCellIndex = rowCells.indexOf(cell);

    if (!e.shiftKey) {
      if (currentCellIndex >= 0 && currentCellIndex < rowCells.length - 1) {
        focusTableCellLikeWord(rowCells[currentCellIndex + 1]);
      } else if (currentRowIndex >= 0 && currentRowIndex < validRows.length - 1) {
        const nextRow = validRows[currentRowIndex + 1];
        if (nextRow.cells.length > 0) focusTableCellLikeWord(nextRow.cells[0]);
      } else if (table.getAttribute('data-split-bottom') === 'true' && pageNumber < totalPages) {
        const nextEditor = document.getElementById(`prodoc-editor-${pageNumber + 1}`);
        const contTable = nextEditor?.querySelector('table[data-continuation="true"]') as HTMLTableElement | null;
        const contRows = contTable
          ? Array.from(contTable.rows).filter((r) => r.getAttribute('data-repeated-header-row') !== 'true' && r.cells.length > 0)
          : [];
        if (contRows.length > 0 && contRows[0].cells.length > 0) {
          nextEditor?.focus();
          focusTableCellLikeWord(contRows[0].cells[0]);
        }
      } else {
        const newRow = insertTableRow(table, cell, 'below');
        if (newRow?.cells[0]) {
          focusTableCellLikeWord(newRow.cells[0]);
        }
        if (onContentChange && editorRef.current) {
          onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
        }
      }
    } else {
      if (currentCellIndex > 0) {
        focusTableCellLikeWord(rowCells[currentCellIndex - 1]);
      } else if (currentRowIndex > 0) {
        const prevRow = validRows[currentRowIndex - 1];
        if (prevRow.cells.length > 0) focusTableCellLikeWord(prevRow.cells[prevRow.cells.length - 1]);
      } else if (table.getAttribute('data-continuation') === 'true' && pageNumber > 1) {
        const prevEditor = document.getElementById(`prodoc-editor-${pageNumber - 1}`);
        const prevTables = prevEditor ? Array.from(prevEditor.querySelectorAll('table[data-split-bottom="true"]')) as HTMLTableElement[] : [];
        const splitTop = prevTables[prevTables.length - 1];
        const prevRows = splitTop
          ? Array.from(splitTop.rows).filter((r) => r.getAttribute('data-repeated-header-row') !== 'true' && r.cells.length > 0)
          : [];
        const lastPrevRow = prevRows[prevRows.length - 1];
        if (lastPrevRow && lastPrevRow.cells.length > 0) {
          prevEditor?.focus();
          focusTableCellLikeWord(lastPrevRow.cells[lastPrevRow.cells.length - 1]);
        }
      }
    }
    return true;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (readOnly) return;
    const keyTargetEl = e.target instanceof HTMLElement ? e.target : null;
    const isEditingShapeText = Boolean(keyTargetEl?.closest?.('.prodoc-shape-text, .prodoc-textbox'));
    if (!isEditingShapeText && (e.key === 'Backspace' || e.key === 'Delete') && selectedImage && editorRef.current?.contains(selectedImage)) {
      e.preventDefault();
      const wasShape = selectedImage.classList.contains('prodoc-shape');
      const wasSmartArt = selectedImage.classList.contains('prodoc-smartart');
      selectedImage.remove();
      setSelectedImage(null);
      if (wasShape) {
        selectShapeElement?.(null);
        setActiveElementType('text');
      }
      if (wasSmartArt) {
        selectSmartArtElement?.(null);
        setActiveElementType('text');
      }
      ensureEditorHasBlock(editorRef.current);
      if (onContentChange && editorRef.current) {
        editorRef.current.dataset.commitImmediate = 'true';
        onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
      }
      return;
    }
    if (e.key === 'Escape' && tableDrawMode !== 'none') {
      e.preventDefault();
      window.dispatchEvent(new CustomEvent('prodoc:table-draw-mode', { detail: { mode: 'none' } }));
      return;
    }
    if (e.key === 'F9') {
      const sel = window.getSelection();
      const anchor = sel?.anchorNode;
      const anchorEl = anchor instanceof Element ? anchor : anchor?.parentElement;
      const tbl = anchorEl?.closest('table') as HTMLTableElement | null;
      if (tbl && editorRef.current?.contains(tbl)) {
        e.preventDefault();
        if (recalculateTableFormulas(tbl) > 0 && onContentChange && editorRef.current) {
          editorRef.current.dataset.commitImmediate = 'true';
          onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
        }
        return;
      }
    }
    if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === '=' || e.code === 'Equal')) {
      e.preventDefault();
      insertEquationBox();
      return;
    }
    if (handleTableNavigation(e)) return;
    if (
      isKeyboardLocked &&
      !selectionMode &&
      !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.key) &&
      !(e.ctrlKey || e.metaKey)
    ) {
      e.preventDefault();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && !e.altKey) {
      if (e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
        return;
      }
      if (e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }
    }
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount || !editorRef.current) return;
    const range = selection.getRangeAt(0);

    // MS Word table row move (Alt+Shift+ArrowUp / ArrowDown) & Split Table (Ctrl/Cmd+Shift+Enter)
    if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      const anchorEl =
        range.startContainer instanceof Element
          ? range.startContainer
          : range.startContainer?.parentElement;
      const cell = anchorEl?.closest('td, th') as HTMLTableCellElement | null;
      const tbl = cell?.closest('table') as HTMLTableElement | null;
      if (cell && tbl && editorRef.current.contains(tbl)) {
        e.preventDefault();
        if (moveTableRow(tbl, cell, e.key === 'ArrowUp' ? 'up' : 'down') && onContentChange) {
          editorRef.current.dataset.commitImmediate = 'true';
          onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
        }
        return;
      }
    }

    if ((e.ctrlKey || e.metaKey) && e.shiftKey && !e.altKey && e.key === 'Enter') {
      const anchorEl =
        range.startContainer instanceof Element
          ? range.startContainer
          : range.startContainer?.parentElement;
      const cell = anchorEl?.closest('td, th') as HTMLTableCellElement | null;
      const row = cell?.closest('tr') as HTMLTableRowElement | null;
      const tbl = row?.closest('table') as HTMLTableElement | null;
      if (cell && row && tbl && editorRef.current.contains(tbl)) {
        e.preventDefault();
        const validRows = Array.from(tbl.rows).filter(
          (r) => r.getAttribute('data-repeated-header-row') !== 'true' && r.cells.length > 0
        );
        if (validRows[0] === row) {
          const p = document.createElement('p');
          p.innerHTML = '<br>';
          tbl.before(p);
          const nextRange = document.createRange();
          nextRange.setStart(p, 0);
          nextRange.collapse(true);
          selection.removeAllRanges();
          selection.addRange(nextRange);
        } else {
          const split = splitTableAtRow(tbl, row);
          const firstCell = split?.querySelector('td, th') as HTMLTableCellElement | null;
          if (firstCell) focusTableCellLikeWord(firstCell, false);
        }
        if (onContentChange) {
          editorRef.current.dataset.commitImmediate = 'true';
          onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
        }
        return;
      }
    }

    // Clear selected table cell contents on Backspace/Delete without removing table structure,
    // and guard Backspace at table cell / post-table boundaries like MS Word.
    if (e.key === 'Backspace' || e.key === 'Delete') {
      const anchorEl =
        range.startContainer instanceof Element
          ? range.startContainer
          : range.startContainer?.parentElement;
      const activeTable =
        (anchorEl?.closest('table') as HTMLTableElement | null) ||
        (editorRef.current.querySelector('table:has(.selectedCell)') as HTMLTableElement | null);
      if (activeTable) {
        const selectedCells = getSelectedTableCells(activeTable);
        if (selectedCells.length > 1) {
          e.preventDefault();
          selectedCells.forEach((c) => {
            c.innerHTML = '<br>';
          });
          clearSelectedCellHighlights(activeTable);
          focusTableCellLikeWord(selectedCells[0], false);
          if (onContentChange) {
            onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
          }
          return;
        }
      }

      if (e.key === 'Backspace' && range.collapsed) {
        const currentCell = anchorEl?.closest('td, th') as HTMLTableCellElement | null;
        if (currentCell && editorRef.current.contains(currentCell)) {
          const preRange = document.createRange();
          preRange.selectNodeContents(currentCell);
          preRange.setEnd(range.startContainer, range.startOffset);
          const beforeText = preRange.toString().replace(/\u00a0/g, '').trim();
          const beforeFrag = preRange.cloneContents();
          const hasBeforeAtom = Boolean(beforeFrag.querySelector('img, math-field, svg, hr'));
          if (beforeText.length === 0 && !hasBeforeAtom) {
            e.preventDefault();
            return;
          }
        } else {
          const blockEl = anchorEl?.closest('p, div, h1, h2, h3, h4, h5, h6, li') as HTMLElement | null;
          if (
            blockEl &&
            blockEl !== editorRef.current &&
            blockEl.parentElement === editorRef.current &&
            blockEl.previousElementSibling?.tagName === 'TABLE'
          ) {
            const preRange = document.createRange();
            preRange.selectNodeContents(blockEl);
            preRange.setEnd(range.startContainer, range.startOffset);
            const beforeText = preRange.toString().replace(/\u00a0/g, '').trim();
            const hasBeforeAtom = Boolean(preRange.cloneContents().querySelector('img, math-field, svg, hr'));
            if (beforeText.length === 0 && !hasBeforeAtom) {
              e.preventDefault();
              const prevTable = blockEl.previousElementSibling as HTMLTableElement;
              const allCells = prevTable.querySelectorAll('td, th');
              const lastCell = allCells[allCells.length - 1] as HTMLTableCellElement | undefined;
              const isEmptyBlock =
                (blockEl.textContent || '').replace(/\u00a0/g, '').trim() === '' &&
                !blockEl.querySelector('img, math-field, svg, hr');
              if (isEmptyBlock) {
                blockEl.remove();
                if (onContentChange) {
                  editorRef.current.dataset.commitImmediate = 'true';
                  onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
                }
              }
              if (lastCell) placeCaretInTableCell(lastCell, 'end', false);
              return;
            }
          }
        }
      }
    }

    // Printable character typed while multiple table cells are highlighted replaces them cleanly
    if (
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      e.key.length === 1 &&
      !isKeyboardLocked
    ) {
      const anchorEl =
        range.startContainer instanceof Element
          ? range.startContainer
          : range.startContainer?.parentElement;
      const activeTable =
        (anchorEl?.closest('table') as HTMLTableElement | null) ||
        (editorRef.current.querySelector('table:has(.selectedCell)') as HTMLTableElement | null);
      if (activeTable) {
        const selectedCells = getSelectedTableCells(activeTable);
        if (selectedCells.length > 1) {
          selectedCells.forEach((c) => {
            c.innerHTML = '<br>';
          });
          clearSelectedCellHighlights(activeTable);
          focusTableCellLikeWord(selectedCells[0], false);
          editorRef.current.dataset.commitImmediate = 'true';
        }
      }
    }

    if (e.key === 'ArrowDown') {
      const anchorEl =
        range.startContainer instanceof Element
          ? range.startContainer
          : range.startContainer?.parentElement;
      const currentCell = anchorEl?.closest('td, th') as HTMLTableCellElement | null;
      const currentTable = currentCell?.closest('table') as HTMLTableElement | null;
      const currentRow = currentCell?.closest('tr') as HTMLTableRowElement | null;

      if (currentTable && currentRow && currentCell && editorRef.current.contains(currentTable)) {
        const safeScale = scale || 1;
        const cellRect = currentCell.getBoundingClientRect();
        const caretRect = range.getBoundingClientRect();
        const walker = document.createTreeWalker(currentCell, NodeFilter.SHOW_TEXT);
        let lastText: Text | null = null;
        let node = walker.nextNode();
        while (node) {
          if ((node.nodeValue || '').length > 0) lastText = node as Text;
          node = walker.nextNode();
        }
        const endRange = document.createRange();
        if (lastText) {
          endRange.setStart(lastText, lastText.length);
        } else {
          endRange.selectNodeContents(currentCell);
        }
        endRange.collapse(false);
        const endRect = endRange.getBoundingClientRect();

        const atBottomLine =
          caretRect.height === 0 ||
          cellRect.height === 0 ||
          caretRect.bottom >= cellRect.bottom - 18 * safeScale ||
          (endRect.height > 0 && caretRect.top >= endRect.top - 4 * safeScale);

        if (atBottomLine) {
          const nextRowCell = getAdjacentRowCellInColumn(currentTable, currentCell, 'down');
          if (nextRowCell) {
            e.preventDefault();
            clearSelectedCellHighlights(currentTable);
            placeCaretInTableCell(nextRowCell, 'start', false);
            return;
          }
        }

        const validRows = Array.from(currentTable.rows).filter(
          (r) => r.getAttribute('data-repeated-header-row') !== 'true' && r.cells.length > 0
        );
        const isLastValidRow = validRows[validRows.length - 1] === currentRow;
        if (
          isLastValidRow &&
          currentTable.getAttribute('data-split-bottom') === 'true' &&
          pageNumber < totalPages
        ) {
          const nextPage = document.getElementById(`prodoc-editor-${pageNumber + 1}`);
          const contTable = nextPage?.querySelector('table[data-continuation="true"]') as HTMLTableElement | null;
          const contRows = contTable
            ? Array.from(contTable.rows).filter(
                (r) => r.getAttribute('data-repeated-header-row') !== 'true' && r.cells.length > 0
              )
            : [];
          if (contRows.length > 0 && nextPage) {
            e.preventDefault();
            const colIdx = currentCell ? Array.from(currentRow.cells).indexOf(currentCell) : 0;
            const targetCell = contRows[0].cells[Math.min(Math.max(0, colIdx), contRows[0].cells.length - 1)];
            if (targetCell) {
              nextPage.focus();
              placeCaretInTableCell(targetCell, 'start', false);
              targetCell.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
              return;
            }
          }
        }
        if (isLastValidRow && !currentTable.nextElementSibling && pageNumber === totalPages) {
          e.preventDefault();
          const p = document.createElement('p');
          p.innerHTML = '<br>';
          currentTable.after(p);
          const nextRange = document.createRange();
          nextRange.setStart(p, 0);
          nextRange.collapse(true);
          selection.removeAllRanges();
          selection.addRange(nextRange);
          if (onContentChange) {
            onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
          }
          return;
        }
      }

      const editorRect = editorRef.current.getBoundingClientRect();
      const rangeRect = range.getBoundingClientRect();
      const cursorBottom = rangeRect.bottom !== 0 ? rangeRect.bottom : editorRect.bottom;
      if (editorRect.bottom - cursorBottom < 40) {
        if (pageNumber < totalPages) {
          e.preventDefault();
          const nextPage = document.getElementById(`prodoc-editor-${pageNumber + 1}`);
          if (nextPage) {
            nextPage.focus();
            const firstBodyTable = nextPage.firstElementChild as HTMLElement | null;
            if (firstBodyTable?.tagName === 'TABLE') {
              const firstValidRow = Array.from((firstBodyTable as HTMLTableElement).rows).find(
                (r) => r.getAttribute('data-repeated-header-row') !== 'true' && r.cells.length > 0
              );
              if (firstValidRow?.cells[0]) {
                placeCaretInTableCell(firstValidRow.cells[0], 'start', false);
                return;
              }
            }
            const r = document.createRange();
            r.selectNodeContents(nextPage);
            r.collapse(true);
            selection.removeAllRanges();
            selection.addRange(r);
            nextPage.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
          }
        }
      }
    }
    if (e.key === 'ArrowUp') {
      const anchorEl =
        range.startContainer instanceof Element
          ? range.startContainer
          : range.startContainer?.parentElement;
      const currentCell = anchorEl?.closest('td, th') as HTMLTableCellElement | null;
      const currentTable = currentCell?.closest('table') as HTMLTableElement | null;
      const currentRow = currentCell?.closest('tr') as HTMLTableRowElement | null;

      if (currentTable && currentRow && currentCell && editorRef.current.contains(currentTable)) {
        const safeScale = scale || 1;
        const cellRect = currentCell.getBoundingClientRect();
        const caretRect = range.getBoundingClientRect();
        const walker = document.createTreeWalker(currentCell, NodeFilter.SHOW_TEXT);
        let firstText: Text | null = null;
        let node = walker.nextNode();
        while (node) {
          if ((node.nodeValue || '').length > 0) {
            firstText = node as Text;
            break;
          }
          node = walker.nextNode();
        }
        const startRange = document.createRange();
        if (firstText) {
          startRange.setStart(firstText, 0);
        } else {
          startRange.selectNodeContents(currentCell);
        }
        startRange.collapse(true);
        const startRect = startRange.getBoundingClientRect();

        const atTopLine =
          caretRect.height === 0 ||
          cellRect.height === 0 ||
          caretRect.top <= cellRect.top + 18 * safeScale ||
          (startRect.height > 0 && caretRect.bottom <= startRect.bottom + 4 * safeScale);

        if (atTopLine) {
          const prevRowCell = getAdjacentRowCellInColumn(currentTable, currentCell, 'up');
          if (prevRowCell) {
            e.preventDefault();
            clearSelectedCellHighlights(currentTable);
            placeCaretInTableCell(prevRowCell, 'end', false);
            return;
          }
        }
      }

      if (
        currentTable &&
        currentRow &&
        currentTable.getAttribute('data-continuation') === 'true' &&
        pageNumber > 1 &&
        editorRef.current.contains(currentTable)
      ) {
        const validRows = Array.from(currentTable.rows).filter(
          (r) => r.getAttribute('data-repeated-header-row') !== 'true' && r.cells.length > 0
        );
        if (validRows[0] === currentRow) {
          const prevPage = document.getElementById(`prodoc-editor-${pageNumber - 1}`);
          const prevTables = prevPage
            ? (Array.from(prevPage.querySelectorAll('table[data-split-bottom="true"]')) as HTMLTableElement[])
            : [];
          const splitTop = prevTables[prevTables.length - 1];
          const prevRows = splitTop
            ? Array.from(splitTop.rows).filter(
                (r) => r.getAttribute('data-repeated-header-row') !== 'true' && r.cells.length > 0
              )
            : [];
          const lastPrevRow = prevRows[prevRows.length - 1];
          if (lastPrevRow && prevPage) {
            e.preventDefault();
            const colIdx = currentCell ? Array.from(currentRow.cells).indexOf(currentCell) : 0;
            const targetCell = lastPrevRow.cells[Math.min(Math.max(0, colIdx), lastPrevRow.cells.length - 1)];
            if (targetCell) {
              prevPage.focus();
              placeCaretInTableCell(targetCell, 'end', false);
              targetCell.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
              return;
            }
          }
        }
      }

      const editorRect = editorRef.current.getBoundingClientRect();
      const rangeRect = range.getBoundingClientRect();
      const cursorTop = rangeRect.top !== 0 ? rangeRect.top : editorRect.top;
      if (cursorTop - editorRect.top < 40) {
        if (pageNumber > 1) {
          e.preventDefault();
          const prevPage = document.getElementById(`prodoc-editor-${pageNumber - 1}`);
          if (prevPage) {
            prevPage.focus();
            const r = document.createRange();
            r.selectNodeContents(prevPage);
            r.collapse(false);
            selection.removeAllRanges();
            selection.addRange(r);
            prevPage.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
          }
        }
      }
    }
  };

  const handleEditorPaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    if (readOnly || isKeyboardLocked || isGestureLocked || !editorRef.current) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const anchor = sel.anchorNode;
    const anchorEl = anchor instanceof Element ? anchor : anchor?.parentElement;
    const cell = anchorEl?.closest('td, th') as HTMLTableCellElement | null;
    const tbl = cell?.closest('table') as HTMLTableElement | null;
    if (!cell || !tbl || !editorRef.current.contains(tbl)) return;

    const htmlData = e.clipboardData?.getData('text/html') || '';
    const plainData = e.clipboardData?.getData('text/plain') || '';
    const matrix = parseClipboardTableMatrix(htmlData, plainData);
    if (!matrix) return;

    e.preventDefault();
    if (pasteMatrixIntoTable(tbl, cell, matrix) && onContentChange) {
      editorRef.current.dataset.commitImmediate = 'true';
      onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
    }
  };

  const selectWord = () => {
    const sel = window.getSelection();
    if (sel?.modify) {
      sel.modify('move', 'backward', 'word');
      sel.modify('extend', 'forward', 'word');
    }
  };
  const selectSentence = () => {
    const sel = window.getSelection();
    if (sel?.modify) {
      try {
        sel.modify('move', 'backward', 'sentence');
        sel.modify('extend', 'forward', 'sentence');
      } catch (e) {
        sel.modify('move', 'backward', 'line');
        sel.modify('extend', 'forward', 'line');
      }
    }
  };
  const selectParagraph = (target: EventTarget | null) => {
    const sel = window.getSelection();
    if (!sel) return;
    let node = target as Node | null;
    if (node?.nodeType === Node.TEXT_NODE) node = node.parentNode;
    while (node && node !== editorRef.current && (node as HTMLElement).tagName) {
      const el = node as HTMLElement;
      if (['P', 'H1', 'H2', 'H3', 'LI', 'DIV'].includes(el.tagName)) {
        const range = document.createRange();
        range.selectNodeContents(el);
        sel.removeAllRanges();
        sel.addRange(range);
        return;
      }
      node = node.parentNode;
    }
    if (sel.modify) {
      sel.modify('move', 'backward', 'paragraph');
      sel.modify('extend', 'forward', 'paragraph');
    }
  };
  const selectPage = () => {
    if (editorRef.current) {
      const range = document.createRange();
      range.selectNodeContents(editorRef.current);
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(range);
    }
  };

  const handleSmartPointerDown = (e: React.PointerEvent) => {
    if (!selectionMode) {
      if (e.button === 0 && tableDrawMode === 'none') {
        const target = e.target as HTMLElement;
        const cell = target.closest('td, th') as HTMLTableCellElement | null;
        if (cell && editorRef.current?.contains(cell)) {
          tableDragStartCellRef.current = cell;
          isTableDraggingRef.current = false;
          if (e.pointerType !== 'mouse') {
            if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
            pointerStartRef.current = { x: e.clientX, y: e.clientY, time: Date.now() };
            longPressTimerRef.current = setTimeout(() => {
              const mockEvent = {
                preventDefault: () => {},
                clientX: e.clientX,
                clientY: e.clientY,
                target: e.target,
              } as unknown as React.MouseEvent<HTMLDivElement>;
              handleContextMenu(mockEvent);
              if (navigator.vibrate) navigator.vibrate(25);
            }, 500);
          }
        } else {
          tableDragStartCellRef.current = null;
        }
      }
      return;
    }
    smartSelectionTriggeredRef.current = false;
    if (!isHeaderFooterMode && document.caretRangeFromPoint) {
      const range = document.caretRangeFromPoint(e.clientX, e.clientY);
      if (range && editorRef.current?.contains(range.startContainer)) {
        window.getSelection()?.removeAllRanges();
        window.getSelection()?.addRange(range);
      }
    }
    pointerStartRef.current = { x: e.clientX, y: e.clientY, time: Date.now() };
    if (wordPressTimerRef.current) clearTimeout(wordPressTimerRef.current);
    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
    if (superLongPressTimerRef.current) clearTimeout(superLongPressTimerRef.current);
    const target = e.target as HTMLElement;
    
    // Check if we tapped on a table cell for mobile context menu
    const cell = target.closest('td, th') as HTMLTableCellElement | null;
    const table = target.closest('table') as HTMLTableElement | null;

    if (cell && table && e.pointerType !== 'mouse') {
      longPressTimerRef.current = setTimeout(() => {
        // Trigger table context menu on mobile long press
        const mockEvent = {
          preventDefault: () => {},
          clientX: e.clientX,
          clientY: e.clientY,
          target: e.target
        } as unknown as React.MouseEvent<HTMLDivElement>;
        handleContextMenu(mockEvent);
        smartSelectionTriggeredRef.current = true;
        if (navigator.vibrate) navigator.vibrate(300);
      }, 500);
      return;
    }

    wordPressTimerRef.current = setTimeout(() => {
      selectWord();
      smartSelectionTriggeredRef.current = true;
      if (navigator.vibrate) navigator.vibrate(20);
    }, 1000);
    longPressTimerRef.current = setTimeout(() => {
      selectParagraph(target);
      smartSelectionTriggeredRef.current = true;
      if (navigator.vibrate) navigator.vibrate(300);
    }, 2000);
    superLongPressTimerRef.current = setTimeout(() => {
      selectPage();
      smartSelectionTriggeredRef.current = true;
      if (navigator.vibrate) navigator.vibrate([50, 50, 50]);
    }, 3000);
  };

  const handleSmartPointerMove = (e: React.PointerEvent) => {
    if (!selectionMode) {
      if (
        pointerStartRef.current &&
        Math.hypot(e.clientX - pointerStartRef.current.x, e.clientY - pointerStartRef.current.y) > 10
      ) {
        if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
        pointerStartRef.current = null;
      }
      if (tableDragStartCellRef.current && (e.buttons & 1) === 1 && tableDrawMode === 'none') {
        const elAtPt = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
        const hoverCell = elAtPt?.closest('td, th') as HTMLTableCellElement | null;
        const startCell = tableDragStartCellRef.current;
        const table = startCell.closest('table') as HTMLTableElement | null;
        if (hoverCell && table && hoverCell !== startCell && table.contains(hoverCell)) {
          isTableDraggingRef.current = true;
          selectTableCellsRect(table, startCell, hoverCell);
        }
      }
      return;
    }
    if (!pointerStartRef.current) return;
    if (Math.hypot(e.clientX - pointerStartRef.current.x, e.clientY - pointerStartRef.current.y) > 10) {
      if (wordPressTimerRef.current) clearTimeout(wordPressTimerRef.current);
      if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
      if (superLongPressTimerRef.current) clearTimeout(superLongPressTimerRef.current);
      pointerStartRef.current = null;
    }
  };

  const handleSmartPointerUp = () => {
    tableDragStartCellRef.current = null;
    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
    if (!selectionMode) {
      pointerStartRef.current = null;
      return;
    }
    if (wordPressTimerRef.current) clearTimeout(wordPressTimerRef.current);
    if (superLongPressTimerRef.current) clearTimeout(superLongPressTimerRef.current);
    pointerStartRef.current = null;
  };

  const handleEditorPointerUp = () => {
    handleSmartPointerUp();
    if (formatPainterStyles) {
      applyFormatPainterToSelection();
    }
  };

  const handleSmartClick = (e: React.MouseEvent) => {
    if (!selectionMode) return;
    if (smartSelectionTriggeredRef.current) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (e.detail === 2) {
      selectSentence();
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handlePageClick = (e: React.MouseEvent) => {
    const clickedEl = e.target as HTMLElement;
    if (
      selectedImage &&
      clickedEl !== selectedImage &&
      clickedEl.closest('.prodoc-shape') !== selectedImage &&
      clickedEl.closest('.prodoc-smartart') !== selectedImage
    ) {
      setSelectedImage(null);
    }
    if (!clickedEl.closest('table')) setSelectedTable(null);
    if (!clickedEl.closest('.prodoc-smartart')) selectSmartArtElement?.(null);
    if (!clickedEl.closest('.prodoc-shape')) {
      selectShapeElement?.(null);
      document.querySelectorAll('.prodoc-shape[data-editing-text="true"]').forEach((node) => {
        node.removeAttribute('data-editing-text');
      });
    }
    if (selectionMode) return;
    if (isHeaderFooterMode) {
      if (setActiveEditingArea) setActiveEditingArea('body');
      if (editorRef.current) {
        editorRef.current.focus();
      }
      return;
    }
    if (editorRef.current && !editorRef.current.contains(e.target as Node)) {
      e.preventDefault();
      editorRef.current.focus({ preventScroll: true });
      const rect = editorRef.current.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(editorRef.current);
      range.collapse(e.clientY > rect.bottom ? false : true);
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(range);
    }
  };


  const getMarginsInches = () => {
    const m = config.margins;
    let top = m.top;
    const bottom = m.bottom;
    let left = m.left;
    let right = m.right;
    const gutter = m.gutter || 0;
    const isMirroredOrBookFold = ['mirrorMargins', 'bookFold'].includes(config.multiplePages || '');
    if (isMirroredOrBookFold) {
      const inside = m.left;
      const outside = m.right;
      const isOdd = pageNumber % 2 !== 0; 
      if (isOdd) {
        left = inside + (config.gutterPosition === 'left' ? gutter : 0);
        right = outside;
      } else {
        left = outside;
        right = inside + (config.gutterPosition === 'left' ? gutter : 0);
      }
    } else {
      if (config.gutterPosition === 'top') top += gutter;
      else left += gutter;
    }
    return { top, right, bottom, left };
  };
  const margins = getMarginsInches();

  const defaultHeaderDist = config.headerDistance || 0.5;
  const effectiveHeaderDist = Math.min(defaultHeaderDist, margins.top / 2);

  const defaultFooterDist = config.footerDistance || 0.5;
  const effectiveFooterDist = Math.min(defaultFooterDist, margins.bottom / 2);

  const getBackgroundStyle = (): React.CSSProperties => {
    const baseColor = config.pageColor || defaultPaperBg;
    const base: React.CSSProperties = { backgroundColor: baseColor };
    const gridColor = isDarkMode ? 'rgba(255,255,255,0.08)' : '#e2e8f0';
    if (config.background === 'ruled') {
      return { ...base, backgroundImage: `linear-gradient(${gridColor} 1px, transparent 1px)`, backgroundSize: '100% 0.33in' };
    } else if (config.background === 'grid') {
      return { ...base, backgroundImage: `linear-gradient(${gridColor} 1px, transparent 1px), linear-gradient(90deg, ${gridColor} 1px, transparent 1px)`, backgroundSize: '0.2in 0.2in' };
    }
    return base;
  };

  const getVerticalAlignStyle = (): React.CSSProperties => {
    const style: React.CSSProperties = { display: 'flex', flexDirection: 'column' };
    let justifyContent: 'center' | 'flex-end' | 'space-between' | 'flex-start' = 'flex-start';
    if (config.verticalAlign === 'center') justifyContent = 'center';
    else if (config.verticalAlign === 'bottom') justifyContent = 'flex-end';
    else if (config.verticalAlign === 'justify') justifyContent = 'space-between';
    return { ...style, justifyContent };
  };

  const onHeaderDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (setActiveEditingArea && !isKeyboardLocked && !selectionMode) {
      setActiveEditingArea('header');
      setTimeout(() => {
        if (headerRef.current) {
          headerRef.current.focus();
          document.execCommand('selectAll', false, '');
        }
      }, 10);
    }
  };

  const onFooterDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (setActiveEditingArea && !isKeyboardLocked && !selectionMode) {
      setActiveEditingArea('footer');
      setTimeout(() => {
        if (footerRef.current) {
          footerRef.current.focus();
          document.execCommand('selectAll', false, '');
        }
      }, 10);
    }
  };

  const exitHeaderFooterToBody = useCallback((clientX?: number, clientY?: number) => {
    if (activeEditingArea !== 'body' && setActiveEditingArea && !isKeyboardLocked && !selectionMode) {
      setActiveEditingArea('body');
      requestAnimationFrame(() => {
        if (editorRef.current) {
          editorRef.current.focus();
          if (clientX !== undefined && clientY !== undefined && document.caretRangeFromPoint) {
            const range = document.caretRangeFromPoint(clientX, clientY);
            if (range && editorRef.current.contains(range.startContainer)) {
              const sel = window.getSelection();
              sel?.removeAllRanges();
              sel?.addRange(range);
              return;
            }
          }
          const sel = window.getSelection();
          const range = document.createRange();
          range.selectNodeContents(editorRef.current);
          range.collapse(false);
          sel?.removeAllRanges();
          sel?.addRange(range);
        }
      });
    }
  }, [activeEditingArea, setActiveEditingArea, isKeyboardLocked, selectionMode]);

  useEffect(() => {
    if (!isHeaderFooterMode) return;
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        exitHeaderFooterToBody();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isHeaderFooterMode, exitHeaderFooterToBody]);

  const onBodyDoubleClick = (e: React.MouseEvent) => {
    if (activeEditingArea !== 'body' && setActiveEditingArea && !isKeyboardLocked && !selectionMode) {
      e.stopPropagation();
      exitHeaderFooterToBody(e.clientX, e.clientY);
    }
  };

  const safeMaxHeaderHeight = (heightIn - MIN_BODY_GAP_IN) / 2;
  const safeMaxFooterHeight = (heightIn - MIN_BODY_GAP_IN) / 2;
  const isBodyEditable = !readOnly && !isKeyboardLocked && !isGestureLocked && !selectionMode; 
  const isHeaderFooterEditable = isHeaderFooterMode && !readOnly && !isKeyboardLocked && !isGestureLocked && !selectionMode;
  let cursorStyle = 'cursor-text';
  if (selectionMode || formatPainterStyles) cursorStyle = 'cursor-crosshair';
  else if (isKeyboardLocked || isGestureLocked) cursorStyle = 'cursor-default';

  const columnCount = config.columns || 1;
  const bodyHeightIn = Math.max(1, heightIn - margins.top - margins.bottom);

  const [lineNumberRows, setLineNumberRows] = useState<{ topPx: number; num: number; visible: boolean }[]>([]);
  const lineNumbersEnabled = Boolean(config.lineNumbers?.enabled);
  const lineStartAt = Math.max(1, config.lineNumbers?.startAt ?? 1);
  const lineCountBy = Math.max(1, config.lineNumbers?.countBy ?? 1);
  const lineRestartEachPage = config.lineNumbers?.restartEachPage ?? true;

  useLayoutEffect(() => {
    if (!lineNumbersEnabled || !editorRef.current) {
      setLineNumberRows([]);
      return;
    }
    const ed = editorRef.current;
    const edRect = ed.getBoundingClientRect();
    const safeScale = scale || 1;
    const startNumber = lineRestartEachPage
      ? lineStartAt
      : lineStartAt + (pageNumber - 1) * 40;

    const rows: { topPx: number; num: number; visible: boolean }[] = [];
    const blocks = Array.from(
      ed.querySelectorAll<HTMLElement>('p, h1, h2, h3, h4, h5, h6, li, blockquote, pre')
    );

    let lineIdx = 0;
    const pushLine = (screenTop: number) => {
      const topPx = (screenTop - edRect.top) / safeScale;
      const num = startNumber + lineIdx;
      rows.push({
        topPx,
        num,
        visible: lineIdx % lineCountBy === 0,
      });
      lineIdx++;
    };

    for (const block of blocks) {
      if (
        block.classList.contains('prodoc-page-break') ||
        block.classList.contains('prodoc-column-break') ||
        block.classList.contains('prodoc-section-break')
      ) {
        continue;
      }
      const bRect = block.getBoundingClientRect();
      if (bRect.height <= 0) continue;

      let lineTops: number[] = [];
      try {
        const range = document.createRange();
        range.selectNodeContents(block);
        const rects = Array.from(range.getClientRects()).filter((r) => r.height > 2 && r.width > 0.5);
        for (const r of rects) {
          const lastTop = lineTops[lineTops.length - 1];
          if (lastTop === undefined || Math.abs(r.top - lastTop) > 4 * safeScale) {
            lineTops.push(r.top);
          }
        }
      } catch {
        lineTops = [];
      }

      if (lineTops.length === 0) {
        pushLine(bRect.top);
      } else {
        for (const t of lineTops) {
          pushLine(t);
        }
      }
    }

    setLineNumberRows(rows);
  }, [
    lineNumbersEnabled,
    lineStartAt,
    lineCountBy,
    lineRestartEachPage,
    pageNumber,
    content,
    scale,
    margins.left,
    margins.right,
    margins.top,
    margins.bottom,
    columnCount,
    config.size,
    config.orientation,
  ]);

  const pageBorder = config.pageBorder;
  const hasPageBorder = Boolean(pageBorder && pageBorder.style !== 'none');
  const pageBorderSides = pageBorder?.sides || { top: true, right: true, bottom: true, left: true };
  const pageBorderMarginPt = pageBorder?.marginPt ?? 24;
  const pageBorderWidthPt =
    pageBorder?.lineStyle === 'double'
      ? Math.max(3, pageBorder?.widthPt || 1)
      : Math.max(0.5, pageBorder?.widthPt || 1);
  const pageBorderLineStyle = pageBorder?.lineStyle || 'solid';
  const pageBorderColor = pageBorder?.color || '#1e293b';
  const lineNumberDistIn = Math.min(
    config.lineNumbers?.distanceFromText ?? 0.25,
    Math.max(0.1, margins.left - 0.15)
  );


  return (
    <div 
      ref={containerRef}
      className="prodoc-page-container relative group mx-auto origin-top"
      style={{ width: `${widthIn * scale}in`, height: `${heightIn * scale}in` }}
    >
      <div 
        className={`prodoc-page-sheet absolute top-0 left-0 overflow-clip ${cursorStyle} ${selectionMode ? 'smart-selection-active' : ''}`}
        style={{
          zoom: scale,
          width: `${widthIn}in`,
          height: `${heightIn}in`,
          boxShadow: isDarkMode 
            ? '0 10px 30px -5px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.08)' 
            : '0 4px 24px -2px rgba(15,23,42,0.09), 0 2px 6px -1px rgba(15,23,42,0.04), 0 0 0 1px rgba(15,23,42,0.06)',
          paddingTop: `${margins.top}in`,
          paddingBottom: `${margins.bottom}in`,
          paddingLeft: `${margins.left}in`,
          paddingRight: `${margins.right}in`,
          boxSizing: 'border-box',
          ...getBackgroundStyle(),
        }}
        onMouseDown={handlePageClick}
      >
        {/* Header Area */}
        <div 
          className={`absolute left-0 right-0 z-30 ${isHeaderFooterMode ? 'z-50' : ''}`}
          style={{
            top: 0,
            height: `${margins.top}in`,
            maxHeight: `${safeMaxHeaderHeight}in`,
            paddingTop: `${effectiveHeaderDist}in`,
            paddingLeft: `${margins.left}in`,
            paddingRight: `${margins.right}in`,
          }}
          onDoubleClick={onHeaderDoubleClick}
          onMouseDown={(e) => e.stopPropagation()} 
        >
          <div className={`w-full h-full relative ${isHeaderFooterMode ? 'border-b-2 border-dashed border-indigo-500 print:border-none' : isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50/50'}`}>
            {isHeaderFooterMode && (
              <div className="header-footer-label bg-indigo-600 text-white print:hidden" style={{ left: 0, bottom: -2, transform: 'translateY(100%)' }}>
                {isFirstPage && useDifferentFirstPage ? "First Page Header" : "Header"}
              </div>
            )}
            <div 
              ref={headerRef}
              className={`prodoc-header w-full min-h-full outline-none ${isHeaderFooterEditable ? 'cursor-text pointer-events-auto' : 'cursor-default pointer-events-none'}`}
              contentEditable={isHeaderFooterEditable}
              inputMode={isKeyboardLocked || isGestureLocked || selectionMode ? "none" : "text"}
              suppressContentEditableWarning
              onCompositionStart={() => { isHeaderComposingRef.current = true; }}
              onCompositionEnd={(e) => {
                isHeaderComposingRef.current = false;
                handleHeaderInput(e as unknown as React.FormEvent<HTMLDivElement>);
              }}
              onInput={handleHeaderInput}
              onFocus={() => setActiveEditingArea && setActiveEditingArea('header')}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  exitHeaderFooterToBody();
                }
              }}
              style={{ minHeight: '1em', color: config.pageColor ? '#000000' : defaultPaperInk }}
            />
          </div>
        </div>

        {config.watermark && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-clip z-0">
            <div className="transform -rotate-45 font-bold text-[8rem] whitespace-nowrap select-none" style={{ color: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)' }}>
              {config.watermark}
            </div>
          </div>
        )}

        {hasPageBorder && (
          <div
            className="prodoc-page-border-frame pointer-events-none absolute z-20"
            style={{
              top: `${pageBorderMarginPt}pt`,
              right: `${pageBorderMarginPt}pt`,
              bottom: `${pageBorderMarginPt}pt`,
              left: `${pageBorderMarginPt}pt`,
              borderTop: pageBorderSides.top ? `${pageBorderWidthPt}pt ${pageBorderLineStyle} ${pageBorderColor}` : 'none',
              borderRight: pageBorderSides.right ? `${pageBorderWidthPt}pt ${pageBorderLineStyle} ${pageBorderColor}` : 'none',
              borderBottom: pageBorderSides.bottom ? `${pageBorderWidthPt}pt ${pageBorderLineStyle} ${pageBorderColor}` : 'none',
              borderLeft: pageBorderSides.left ? `${pageBorderWidthPt}pt ${pageBorderLineStyle} ${pageBorderColor}` : 'none',
              boxShadow:
                pageBorder?.style === 'shadow'
                  ? `3pt 3pt 0 0 ${pageBorderColor}55`
                  : pageBorder?.style === '3d'
                  ? 'inset 1.5pt 1.5pt 0 rgba(255,255,255,0.65), inset -1.5pt -1.5pt 0 rgba(15,23,42,0.28)'
                  : undefined,
            }}
          />
        )}

        {lineNumbersEnabled && lineNumberRows.length > 0 && (
          <div
            className="prodoc-line-numbers pointer-events-none select-none absolute z-20"
            style={{
              top: `${margins.top}in`,
              left: 0,
              width: `calc(${margins.left}in - ${lineNumberDistIn}in)`,
              height: `${bodyHeightIn}in`,
            }}
            aria-hidden="true"
          >
            {lineNumberRows.map(
              (row) =>
                row.visible && (
                  <span
                    key={row.num}
                    className="absolute right-0 text-[8.5pt] leading-none font-mono text-slate-400 dark:text-slate-500"
                    style={{ top: `${row.topPx + 2}px` }}
                  >
                    {row.num}
                  </span>
                )
            )}
          </div>
        )}

        {/* Body */}
        <div 
          className={`relative w-full h-full overflow-clip transition-opacity duration-300 ${isHeaderFooterMode ? 'opacity-60 cursor-pointer' : 'opacity-100'}`}
          style={{ ...getVerticalAlignStyle() }}
          onDoubleClick={onBodyDoubleClick}
          onMouseDown={(e) => {
            if (isHeaderFooterMode) {
              e.stopPropagation();
              exitHeaderFooterToBody(e.clientX, e.clientY);
            } else {
              e.stopPropagation();
            }
          }}
          onClick={(e) => {
            if (isHeaderFooterMode) {
              e.stopPropagation();
              exitHeaderFooterToBody(e.clientX, e.clientY);
            }
          }}
        >
          <div
            id={`prodoc-editor-${pageNumber}`}
            ref={(el) => {
              editorRef.current = el;
              if (el && el !== editorElement) {
                setEditorElement(el);
              }
            }}
            className={`prodoc-editor w-full outline-none break-words z-10 ${showFormattingMarks ? 'show-formatting-marks' : ''} ${isHeaderFooterMode || isGestureLocked ? 'pointer-events-none select-none' : ''}`}
            contentEditable={!isHeaderFooterMode && isBodyEditable}

            inputMode={isKeyboardLocked || isGestureLocked || selectionMode ? "none" : "text"}
            onCompositionStart={(e) => {
              isComposingRef.current = true;
              e.currentTarget.dataset.composing = 'true';
            }}
            onCompositionEnd={(e) => {
              isComposingRef.current = false;
              delete e.currentTarget.dataset.composing;
              pendingExternalSyncRef.current = false;
              handleInput(e as unknown as React.FormEvent<HTMLDivElement>);
            }}
            onInput={handleInput}
            onPaste={handleEditorPaste}
            onKeyDown={handleKeyDown}
            onFocus={onFocus}
            onClick={handleEditorClick}
            onDoubleClick={handleEditorDoubleClick}
            onContextMenu={handleContextMenu}
            onPointerDown={handleSmartPointerDown}
            onPointerMove={handleSmartPointerMove}
            onPointerUp={handleEditorPointerUp}
            onPointerCancel={handleSmartPointerUp}
            suppressContentEditableWarning={true}
            style={{ 
              fontFamily: 'Calibri, Inter, sans-serif', 
              fontSize: '11pt',
              lineHeight: '1.35',
              color: config.pageColor ? '#000000' : defaultPaperInk, 
              flex: config.verticalAlign === 'justify' ? '1 1 auto' : undefined, 
              minHeight: columnCount > 1 ? undefined : '100%',
              height: columnCount > 1 ? `${bodyHeightIn}in` : undefined,
              maxHeight: columnCount > 1 ? `${bodyHeightIn}in` : undefined,
              columnCount,
              columnGap: `${config.columnGap || 0.5}in`,
              columnFill: 'auto',
              hyphens: config.hyphenation ? 'auto' : 'none',
              WebkitHyphens: config.hyphenation ? 'auto' : 'none',
            }}
          />
          {showEmptyState && (
            <EditorEmptyState
              onStartWriting={handleStartWriting}
              onInsertOutline={handleInsertOutline}
              onOpenDocument={handleOpenDocument}
            />
          )}
          {selectedImage && editorElement && (
            <ResizerOverlay
              target={selectedImage}
              container={editorElement}
              scale={scale}
              onUpdate={handleImageUpdate}
              onClear={() => setSelectedImage(null)}
              onDelete={() => {
                if (selectedImage && editorRef.current?.contains(selectedImage)) {
                  const wasShape = selectedImage.classList.contains('prodoc-shape');
                  const wasSmartArt = selectedImage.classList.contains('prodoc-smartart');
                  selectedImage.remove();
                  setSelectedImage(null);
                  if (wasShape) {
                    selectShapeElement?.(null);
                    setActiveElementType('text');
                  }
                  if (wasSmartArt) {
                    selectSmartArtElement?.(null);
                    setActiveElementType('text');
                  }
                  ensureEditorHasBlock(editorRef.current);
                  if (onContentChange && editorRef.current) {
                    editorRef.current.dataset.commitImmediate = 'true';
                    onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
                  }
                }
              }}
            />
          )}
          {!isTableResizerEnabled && editorElement && tables.map((t, i) => (
            <TableResizerOverlay key={`table-resizer-${i}`} target={t} container={editorElement} scale={scale} onUpdate={handleImageUpdate} />
          ))}

          {/* Footnotes Section at Bottom of Body */}
          {pageFootnotes && pageFootnotes.length > 0 && (
            <div className="mt-auto pt-2 border-t border-slate-300 select-none z-20 print:border-slate-400 w-full" contentEditable={false}>
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Footnotes</div>
              <div className="space-y-1">
                {pageFootnotes.map((fn, idx) => (
                  <div key={fn.id} className="text-xs flex items-start gap-1.5 group/fn py-0.5">
                    <span className="font-bold text-indigo-600 shrink-0 select-none bg-indigo-50 dark:bg-indigo-950/40 px-1 rounded text-[10px]">
                      {idx + 1}
                    </span>
                    <div
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={(e) => updateFootnote(fn.id, e.currentTarget.textContent || '')}
                      className="flex-1 outline-none focus:bg-indigo-50/50 dark:focus:bg-indigo-900/10 rounded px-1 min-h-[1.2em] transition-colors cursor-text text-slate-800 dark:text-slate-200"
                    >
                      {fn.content}
                    </div>
                    <button
                      onClick={() => removeFootnote(fn.id)}
                      className="opacity-0 group-hover/fn:opacity-100 text-rose-500 hover:text-rose-700 p-0.5 rounded transition-all text-[10px] uppercase font-bold shrink-0 self-center cursor-pointer"
                      title="Delete footnote"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Endnotes Section at Bottom of Last Page */}
          {isLastPage && endnotes && endnotes.length > 0 && (
            <div className="mt-4 pt-3 border-t-2 border-double border-slate-400 select-none z-20 w-full" contentEditable={false}>
              <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-1 uppercase tracking-wider">Endnotes</div>
              <div className="space-y-1">
                {endnotes.map((en, idx) => (
                  <div key={en.id} className="text-xs flex items-start gap-1.5 group/en py-0.5">
                    <span className="font-bold text-emerald-600 shrink-0 select-none bg-emerald-50 dark:bg-emerald-950/40 px-1 rounded text-[10px]">
                      {String.fromCharCode(idx + 97)}
                    </span>
                    <div
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={(e) => updateEndnote(en.id, e.currentTarget.textContent || '')}
                      className="flex-1 outline-none focus:bg-emerald-50/50 dark:focus:bg-emerald-900/10 rounded px-1 min-h-[1.2em] transition-colors cursor-text text-slate-800 dark:text-slate-200"
                    >
                      {en.content}
                    </div>
                    <button
                      onClick={() => removeEndnote(en.id)}
                      className="opacity-0 group-hover/en:opacity-100 text-rose-500 hover:text-rose-700 p-0.5 rounded transition-all text-[10px] uppercase font-bold shrink-0 self-center cursor-pointer"
                      title="Delete endnote"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Area */}
        <div 
          className={`absolute left-0 right-0 z-30 ${isHeaderFooterMode ? 'z-50' : ''}`}
          style={{
            bottom: 0,
            height: `${margins.bottom}in`,
            maxHeight: `${safeMaxFooterHeight}in`,
            paddingBottom: `${effectiveFooterDist}in`,
            paddingLeft: `${margins.left}in`,
            paddingRight: `${margins.right}in`,
          }}
          onDoubleClick={onFooterDoubleClick}
          onMouseDown={(e) => e.stopPropagation()} 
        >
          <div className={`w-full h-full relative flex flex-col justify-end ${isHeaderFooterMode ? 'border-t-2 border-dashed border-indigo-500 print:border-none' : 'hover:bg-slate-50/50'}`}>
            {isHeaderFooterMode && (
              <div className="header-footer-label footer-tag bg-indigo-600 text-white print:hidden" style={{ left: 0, top: -2, transform: 'translateY(-100%)' }}>
                {isFirstPage && useDifferentFirstPage ? "First Page Footer" : "Footer"}
              </div>
            )}
            <div 
              ref={footerRef}
              className={`prodoc-footer w-full min-h-full outline-none ${isHeaderFooterEditable ? 'cursor-text pointer-events-auto' : 'cursor-default pointer-events-none'}`}
              contentEditable={isHeaderFooterEditable}
              inputMode={isKeyboardLocked || isGestureLocked || selectionMode ? "none" : "text"}
              suppressContentEditableWarning
              onCompositionStart={() => { isFooterComposingRef.current = true; }}
              onCompositionEnd={(e) => {
                isFooterComposingRef.current = false;
                handleFooterInput(e as unknown as React.FormEvent<HTMLDivElement>);
              }}
              onInput={handleFooterInput}
              onFocus={() => setActiveEditingArea && setActiveEditingArea('footer')}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  exitHeaderFooterToBody();
                }
              }}
              style={{ minHeight: '1em', color: config.pageColor ? '#000000' : defaultPaperInk }}

            />
          </div>
        </div>
      </div>
      
      {/* Context Menu Overlay & Modals (Mounted only for active page) */}
      {isActivePage && (
        <>
          <TableContextMenu
            visible={contextMenu.visible}
            x={contextMenu.x}
            y={contextMenu.y}
            cell={contextMenu.cell}
            table={contextMenu.table}
            contextMenuRef={contextMenuRef}
            onClose={() => setContextMenu((prev) => ({ ...prev, visible: false }))}
            onAction={handleContextAction}
            onKeyDown={handleMenuKeyDown}
          />

          {/* Beautiful Table Properties Dialog Modal */}
          <TablePropertiesModal
            isOpen={isTablePropertiesOpen}
            onClose={() => setIsTablePropertiesOpen(false)}
            propertiesTable={propertiesTable}
            applyProperties={applyProperties}
            markFieldDirty={markPropFieldDirty}
            tableWidth={tableWidth}
            setTableWidth={setTableWidth}
            tableAlign={tableAlign}
            setTableAlign={setTableAlign}
            textWrapping={textWrapping}
            setTextWrapping={setTextWrapping}
            customCellPadding={customCellPadding}
            setCustomCellPadding={setCustomCellPadding}
            cellPadding={cellPadding}
            setCellPadding={setCellPadding}
            padTopBottom={padTopBottom}
            setPadTopBottom={setPadTopBottom}
            padLeftRight={padLeftRight}
            setPadLeftRight={setPadLeftRight}
            verticalAlign={verticalAlign}
            setVerticalAlign={setVerticalAlign}
            specifyRowHeight={specifyRowHeight}
            setSpecifyRowHeight={setSpecifyRowHeight}
            rowHeightVal={rowHeightVal}
            setRowHeightVal={setRowHeightVal}
            rowHeightMode={rowHeightMode}
            setRowHeightMode={setRowHeightMode}
            specifyColWidth={specifyColWidth}
            setSpecifyColWidth={setSpecifyColWidth}
            colWidthVal={colWidthVal}
            setColWidthVal={setColWidthVal}
            colWidthUnit={colWidthUnit}
            setColWidthUnit={setColWidthUnit}
            headerColor={headerColor}
            setHeaderColor={setHeaderColor}
            borderColor={borderColor}
            setBorderColor={setBorderColor}
            borderWidth={borderWidth}
            setBorderWidth={setBorderWidth}
            zebraStriping={zebraStriping}
            setZebraStriping={setZebraStriping}
            cantSplit={cantSplit}
            setCantSplit={setCantSplit}
            repeatHeader={repeatHeader}
            setRepeatHeader={setRepeatHeader}
            keepTogether={keepTogether}
            setKeepTogether={setKeepTogether}
          />

          {/* Beautiful Table Column Sort Modal */}
          <SortModal
            isOpen={isSortModalOpen}
            table={contextMenu.table}
            sortColIndex={sortColIndex}
            sortDirection={sortDirection}
            setSortDirection={setSortDirection}
            sortExcludeHeader={sortExcludeHeader}
            setSortExcludeHeader={setSortExcludeHeader}
            sortType={sortType}
            setSortType={setSortType}
            onClose={() => setIsSortModalOpen(false)}
            onApply={applySortColumn}
          />

          {/* Split Cells Modal triggered from Context Menu */}
          <SplitCellsModal
            isOpen={!!splitCellsTarget}
            hasMultiSelection={!!splitCellsTarget?.hasMulti}
            onClose={() => setSplitCellsTarget(null)}
            onApply={(cols, rows, mergeBefore) => {
              if (!splitCellsTarget) return;
              if (splitTableCellCustom(splitCellsTarget.table, splitCellsTarget.cell, cols, rows, mergeBefore)) {
                if (onContentChange && editorRef.current) {
                  editorRef.current.dataset.commitImmediate = 'true';
                  onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
                }
              }
            }}
          />

          {/* Formula Modal triggered from Context Menu */}
          {formulaDialogTarget && (
            <TableFormulaDialog
              isOpen={true}
              onClose={() => setFormulaDialogTarget(null)}
              table={formulaDialogTarget.table}
              activeCell={formulaDialogTarget.cell}
            />
          )}

          {/* Draw Table / Eraser Active Indicator */}
          {tableDrawMode !== 'none' && createPortal(
            <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[10040] flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/95 text-white text-xs shadow-xl border border-slate-700 print:hidden">
              {tableDrawMode === 'draw' ? <PenLine size={12} className="text-emerald-400" /> : <Eraser size={12} className="text-amber-400" />}
              <span>{tableDrawMode === 'draw' ? 'Draw Table active — click cell to split' : 'Table Eraser active — click border to merge'}</span>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('prodoc:table-draw-mode', { detail: { mode: 'none' } }))}
                className="ml-1 px-2 py-0.5 rounded-full bg-white/15 hover:bg-white/25 text-[11px] font-semibold flex items-center gap-1"
              >
                <X size={11} /> Done
              </button>
            </div>,
            document.body
          )}

          {/* Responsive Mobile & Tablet Floating Table Quick Bar */}
          {selectedTable && editorElement?.contains(selectedTable) && tableDrawMode === 'none' && !contextMenu.visible && createPortal(
            <div
              role="toolbar"
              aria-label="Mobile table actions"
              className="lg:hidden fixed bottom-[calc(var(--ds-status-bar-height,40px)+10px+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-[9980] max-w-[calc(100vw-16px)] flex items-center gap-[var(--ds-table-bar-gap,6px)] px-[var(--ds-table-bar-px,10px)] py-[var(--ds-table-bar-py,8px)] rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-2xl overflow-x-auto no-scrollbar print:hidden"
              onMouseDown={(e) => e.preventDefault()}
            >
              <button
                type="button"
                onClick={() => {
                  const sel = window.getSelection();
                  const anchor = sel?.anchorNode;
                  const el = anchor instanceof Element ? anchor : anchor?.parentElement;
                  const cell = (el?.closest('td, th') as HTMLTableCellElement | null) || (selectedTable.querySelector('td, th') as HTMLTableCellElement | null);
                  if (!cell) return;
                  insertTableRow(selectedTable, cell, 'below');
                  if (onContentChange && editorRef.current) {
                    editorRef.current.dataset.commitImmediate = 'true';
                    onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
                  }
                }}
                className="flex items-center gap-1.5 px-[var(--ds-table-btn-px,12px)] py-[var(--ds-table-btn-py,8px)] rounded-lg text-[length:var(--ds-table-btn-text,13px)] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <Plus className="w-[var(--ds-table-btn-icon,16px)] h-[var(--ds-table-btn-icon,16px)] text-emerald-600 shrink-0" /> Row
              </button>
              <button
                type="button"
                onClick={() => {
                  const sel = window.getSelection();
                  const anchor = sel?.anchorNode;
                  const el = anchor instanceof Element ? anchor : anchor?.parentElement;
                  const cell = (el?.closest('td, th') as HTMLTableCellElement | null) || (selectedTable.querySelector('td, th') as HTMLTableCellElement | null);
                  if (!cell) return;
                  insertTableColumn(selectedTable, cell, 'right');
                  if (onContentChange && editorRef.current) {
                    editorRef.current.dataset.commitImmediate = 'true';
                    onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
                  }
                }}
                className="flex items-center gap-1.5 px-[var(--ds-table-btn-px,12px)] py-[var(--ds-table-btn-py,8px)] rounded-lg text-[length:var(--ds-table-btn-text,13px)] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <Plus className="w-[var(--ds-table-btn-icon,16px)] h-[var(--ds-table-btn-icon,16px)] text-cyan-600 shrink-0" /> Col
              </button>
              <button
                type="button"
                onClick={() => {
                  const sel = window.getSelection();
                  const anchor = sel?.anchorNode;
                  const el = anchor instanceof Element ? anchor : anchor?.parentElement;
                  const cell = (el?.closest('td, th') as HTMLTableCellElement | null) || (selectedTable.querySelector('td, th') as HTMLTableCellElement | null);
                  if (!cell) return;
                  if (getSelectedTableCells(selectedTable).length > 1) {
                    mergeTableCells(selectedTable, cell);
                    if (onContentChange && editorRef.current) {
                      editorRef.current.dataset.commitImmediate = 'true';
                      onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
                    }
                  } else {
                    setSplitCellsTarget({ table: selectedTable, cell, hasMulti: false });
                  }
                }}
                className="flex items-center gap-1.5 px-[var(--ds-table-btn-px,12px)] py-[var(--ds-table-btn-py,8px)] rounded-lg text-[length:var(--ds-table-btn-text,13px)] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                {getSelectedTableCells(selectedTable).length > 1 ? (
                  <>
                    <Merge className="w-[var(--ds-table-btn-icon,16px)] h-[var(--ds-table-btn-icon,16px)] text-indigo-600 shrink-0" /> Merge
                  </>
                ) : (
                  <>
                    <Split className="w-[var(--ds-table-btn-icon,16px)] h-[var(--ds-table-btn-icon,16px)] text-purple-600 shrink-0" /> Split
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  dirtyPropFieldsRef.current = new Set();
                  setPropertiesTable(selectedTable);
                  setIsTablePropertiesOpen(true);
                }}
                className="flex items-center gap-1.5 px-[var(--ds-table-btn-px,12px)] py-[var(--ds-table-btn-py,8px)] rounded-lg text-[length:var(--ds-table-btn-text,13px)] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <SlidersHorizontal className="w-[var(--ds-table-btn-icon,16px)] h-[var(--ds-table-btn-icon,16px)] text-blue-600 shrink-0" /> Props
              </button>
              <button
                type="button"
                onClick={(e) => {
                  const sel = window.getSelection();
                  const anchor = sel?.anchorNode;
                  const el = anchor instanceof Element ? anchor : anchor?.parentElement;
                  const cell = (el?.closest('td, th') as HTMLTableCellElement | null) || (selectedTable.querySelector('td, th') as HTMLTableCellElement | null);
                  if (!cell) return;
                  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                  setContextMenu({
                    visible: true,
                    x: Math.max(8, rect.left - 80),
                    y: Math.max(8, rect.top - 420),
                    cell,
                    table: selectedTable,
                  });
                }}
                className="flex items-center gap-1.5 px-[var(--ds-table-btn-px,12px)] py-[var(--ds-table-btn-py,8px)] rounded-lg text-[length:var(--ds-table-btn-text,13px)] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <MoreHorizontal className="w-[var(--ds-table-btn-icon,16px)] h-[var(--ds-table-btn-icon,16px)] shrink-0" /> Menu
              </button>
              <button
                type="button"
                onClick={() => {
                  clearSelectedCellHighlights(selectedTable);
                  selectedTable.remove();
                  setSelectedTable(null);
                  ensureEditorHasBlock(editorRef.current);
                  if (onContentChange && editorRef.current) {
                    editorRef.current.dataset.commitImmediate = 'true';
                    onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
                  }
                }}
                className="flex items-center gap-1.5 px-[var(--ds-table-btn-px,12px)] py-[var(--ds-table-btn-py,8px)] rounded-lg text-[length:var(--ds-table-btn-text,13px)] font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 whitespace-nowrap"
                title="Delete Table"
              >
                <Trash2 className="w-[var(--ds-table-btn-icon,16px)] h-[var(--ds-table-btn-icon,16px)] shrink-0" />
              </button>
            </div>,
            document.body
          )}

          {/* Responsive SmartArt Quick Bar (Mobile, Tablet & Quick Desktop Actions) */}
          {activeSmartArt && !showSmartArtDialog && tableDrawMode === 'none' && !contextMenu.visible && createPortal(
            <div
              role="toolbar"
              aria-label="SmartArt quick actions"
              className="fixed bottom-[calc(var(--ds-status-bar-height,40px)+10px+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-[9980] max-w-[calc(100vw-16px)] flex items-center gap-[var(--ds-table-bar-gap,6px)] px-[var(--ds-table-bar-px,10px)] py-[var(--ds-table-bar-py,8px)] rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-2xl overflow-x-auto no-scrollbar print:hidden"
              onMouseDown={(e) => e.preventDefault()}
            >
              <button
                type="button"
                onClick={() => openSmartArtDialog('edit')}
                className="flex items-center gap-1.5 px-[var(--ds-table-btn-px,12px)] py-[var(--ds-table-btn-py,8px)] rounded-lg text-[length:var(--ds-table-btn-text,13px)] font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50/80 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 whitespace-nowrap"
              >
                <ListTree className="w-[var(--ds-table-btn-icon,16px)] h-[var(--ds-table-btn-icon,16px)] shrink-0" /> Edit Text
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetId = activeSmartArtNodeId || activeSmartArt.nodes[0]?.id || null;
                  applySmartArtConfig(addSmartArtNode(activeSmartArt, targetId, 'after'), 'update');
                }}
                className="flex items-center gap-1.5 px-[var(--ds-table-btn-px,12px)] py-[var(--ds-table-btn-py,8px)] rounded-lg text-[length:var(--ds-table-btn-text,13px)] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <Plus className="w-[var(--ds-table-btn-icon,16px)] h-[var(--ds-table-btn-icon,16px)] text-emerald-600 shrink-0" /> Shape
              </button>
              <button
                type="button"
                onClick={() => {
                  const idx = SMARTART_PALETTES.findIndex((p) => p.id === activeSmartArt.paletteId);
                  const nextPalette = SMARTART_PALETTES[(idx + 1) % SMARTART_PALETTES.length];
                  applySmartArtConfig({ ...activeSmartArt, paletteId: nextPalette.id }, 'update');
                }}
                className="flex items-center gap-1.5 px-[var(--ds-table-btn-px,12px)] py-[var(--ds-table-btn-py,8px)] rounded-lg text-[length:var(--ds-table-btn-text,13px)] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                title="Cycle SmartArt Color Palette"
              >
                <Palette className="w-[var(--ds-table-btn-icon,16px)] h-[var(--ds-table-btn-icon,16px)] text-fuchsia-600 shrink-0" /> Palette
              </button>
              <button
                type="button"
                onClick={() => applySmartArtConfig(toggleSmartArtRtl(activeSmartArt), 'update')}
                className={`flex items-center gap-1.5 px-[var(--ds-table-btn-px,12px)] py-[var(--ds-table-btn-py,8px)] rounded-lg text-[length:var(--ds-table-btn-text,13px)] font-semibold whitespace-nowrap ${
                  activeSmartArt.rtl
                    ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                title="Flip Right to Left"
              >
                <FlipHorizontal2 className="w-[var(--ds-table-btn-icon,16px)] h-[var(--ds-table-btn-icon,16px)] shrink-0" /> RTL
              </button>
              <button
                type="button"
                onClick={() => applySmartArtConfig(resetSmartArtGraphic(activeSmartArt), 'update')}
                className="flex items-center gap-1.5 px-[var(--ds-table-btn-px,12px)] py-[var(--ds-table-btn-py,8px)] rounded-lg text-[length:var(--ds-table-btn-text,13px)] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                title="Reset Graphic Style & Colors"
              >
                <RotateCcw className="w-[var(--ds-table-btn-icon,16px)] h-[var(--ds-table-btn-icon,16px)] text-amber-600 shrink-0" /> Reset
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedImage(null);
                  deleteActiveSmartArt();
                }}
                className="flex items-center gap-1.5 px-[var(--ds-table-btn-px,12px)] py-[var(--ds-table-btn-py,8px)] rounded-lg text-[length:var(--ds-table-btn-text,13px)] font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 whitespace-nowrap"
                title="Delete SmartArt Graphic"
              >
                <Trash2 className="w-[var(--ds-table-btn-icon,16px)] h-[var(--ds-table-btn-icon,16px)] shrink-0" />
              </button>
            </div>,
            document.body
          )}

          {/* Floating Equation Options Popover (triggered by ▼ handle) */}
          {equationMenu && createPortal(
            <div
              ref={equationMenuRef}
              className="fixed z-[9999] w-64 max-w-[calc(100vw-16px)] max-h-[calc(100dvh-16px)] overflow-y-auto rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl py-1.5 text-xs text-slate-700 dark:text-slate-200 print:hidden overscroll-contain"
              style={{
                left: Math.max(8, Math.min(equationMenu.x, (typeof window !== 'undefined' ? (window.visualViewport?.width || window.innerWidth) : 1024) - 264)),
                top: Math.max(8, Math.min(equationMenu.y, (typeof window !== 'undefined' ? (window.visualViewport?.height || window.innerHeight) : 768) - 348)),
              }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Equation Options
              </div>
              {saveEqDraft ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const raw = equationMenu.mathField.value ?? equationMenu.mathField.getAttribute('value') ?? '';
                    saveCustomEquation(saveEqDraft.title, raw);
                    setSaveEqDraft(null);
                    setEquationMenu(null);
                  }}
                  className="p-2.5 space-y-2"
                >
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                    Save as New Equation
                  </label>
                  <input
                    type="text"
                    value={saveEqDraft.title}
                    onChange={(e) => setSaveEqDraft({ title: e.target.value })}
                    placeholder="Equation name"
                    autoFocus
                    className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSaveEqDraft(null)}
                      className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="px-2.5 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold"
                    >
                      Save
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const isBlock = equationMenu.wrapper.getAttribute('data-display') === 'block';
                      const next = isBlock ? 'inline' : 'block';
                      equationMenu.wrapper.setAttribute('data-display', next);
                      if (next === 'block' && !equationMenu.wrapper.getAttribute('data-justification')) {
                        equationMenu.wrapper.setAttribute('data-justification', 'center');
                      } else if (next === 'inline') {
                        equationMenu.wrapper.removeAttribute('data-justification');
                      }
                      if (onContentChange && editorRef.current) {
                        onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
                      }
                      setEquationMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 flex items-center justify-between transition-colors"
                  >
                    <span>
                      {equationMenu.wrapper.getAttribute('data-display') === 'block'
                        ? 'Change to Inline'
                        : 'Change to Display'}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {equationMenu.wrapper.getAttribute('data-display') === 'block' ? 'Inline' : 'Block'}
                    </span>
                  </button>
                  <div className="px-3 py-1.5 flex items-center justify-between gap-2 border-y border-slate-100 dark:border-slate-800">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">Justification</span>
                    <div className="flex items-center gap-1">
                      {(['left', 'center', 'right'] as EquationJustification[]).map((just) => {
                        const isBlock = equationMenu.wrapper.getAttribute('data-display') === 'block';
                        const currentJust = equationMenu.wrapper.getAttribute('data-justification') || 'center';
                        const active = isBlock && currentJust === just;
                        return (
                          <button
                            key={just}
                            type="button"
                            onClick={() => {
                              equationMenu.wrapper.setAttribute('data-display', 'block');
                              equationMenu.wrapper.setAttribute('data-justification', just);
                              if (onContentChange && editorRef.current) {
                                onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
                              }
                              setEquationMenu(null);
                            }}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-medium capitalize transition-colors ${
                              active
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-900/30'
                            }`}
                          >
                            {just}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const raw = equationMenu.mathField.value ?? equationMenu.mathField.getAttribute('value') ?? '';
                      setSaveEqDraft({ title: latexToLinearUnicode(raw).slice(0, 32) || 'Custom Equation' });
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
                  >
                    Save as New Equation...
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const raw = equationMenu.mathField.value ?? equationMenu.mathField.getAttribute('value') ?? '';
                      navigator.clipboard?.writeText(raw).catch(() => {});
                      setEquationMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
                  >
                    Copy LaTeX Source
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const raw = equationMenu.mathField.value ?? equationMenu.mathField.getAttribute('value') ?? '';
                      navigator.clipboard?.writeText(latexToLinearUnicode(raw)).catch(() => {});
                      setEquationMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
                  >
                    Copy Linear Text
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const raw = equationMenu.mathField.value ?? equationMenu.mathField.getAttribute('value') ?? '';
                      const span = document.createElement('span');
                      span.className = 'prodoc-linear-eq';
                      span.dataset.rawLatex = raw;
                      span.textContent = latexToLinearUnicode(raw);
                      equationMenu.wrapper.replaceWith(span);
                      setLastActiveMathField(null);
                      if (onContentChange && editorRef.current) {
                        onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
                      }
                      setEquationMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
                  >
                    Linear (Convert to Text)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveElementType('equation');
                      window.dispatchEvent(new CustomEvent('prodoc:switchTab', { detail: RibbonTab.EQUATION }));
                      equationMenu.mathField.focus();
                      setEquationMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
                  >
                    Equation Tools Tab
                  </button>
                  <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                  <button
                    type="button"
                    onClick={() => {
                      equationMenu.wrapper.remove();
                      setLastActiveMathField(null);
                      if (onContentChange && editorRef.current) {
                        onContentChange(editorRef.current.innerHTML, pageNumber - 1, 'immediate');
                      }
                      setEquationMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                  >
                    Delete Equation
                  </button>
                </>
              )}
            </div>,
            document.body
          )}
        </>
      )}
    </div>
  );
};

const arePropsEqual = (prev: EditorPageProps, next: EditorPageProps) => {
  return (
    prev.isActivePage === next.isActivePage &&
    prev.historyApplySeq === next.historyApplySeq &&
    prev.content === next.content &&
    prev.pageNumber === next.pageNumber &&
    prev.totalPages === next.totalPages &&
    prev.zoom === next.zoom &&
    prev.calibrationScale === next.calibrationScale &&
    prev.readOnly === next.readOnly &&
    prev.showFormattingMarks === next.showFormattingMarks &&
    prev.activeEditingArea === next.activeEditingArea &&
    prev.headerContent === next.headerContent &&
    prev.footerContent === next.footerContent &&
    prev.firstHeaderContent === next.firstHeaderContent &&
    prev.firstFooterContent === next.firstFooterContent &&
    prev.config.size === next.config.size &&
    prev.config.orientation === next.config.orientation &&
    prev.config.customWidth === next.config.customWidth &&
    prev.config.customHeight === next.config.customHeight &&
    prev.config.verticalAlign === next.config.verticalAlign &&
    prev.config.margins.top === next.config.margins.top &&
    prev.config.margins.bottom === next.config.margins.bottom &&
    prev.config.margins.left === next.config.margins.left &&
    prev.config.margins.right === next.config.margins.right &&
    prev.config.margins.gutter === next.config.margins.gutter &&
    prev.config.differentFirstPage === next.config.differentFirstPage &&
    prev.config.headerDistance === next.config.headerDistance &&
    prev.config.footerDistance === next.config.footerDistance &&
    prev.config.pageColor === next.config.pageColor &&
    prev.config.watermark === next.config.watermark &&
    prev.config.background === next.config.background &&
    prev.config.columns === next.config.columns &&
    prev.config.columnGap === next.config.columnGap &&
    prev.config.hyphenation === next.config.hyphenation &&
    JSON.stringify(prev.config.lineNumbers) === JSON.stringify(next.config.lineNumbers) &&
    JSON.stringify(prev.config.pageBorder) === JSON.stringify(next.config.pageBorder)
  );
};


export const EditorPage = React.memo(EditorPageComponent, arePropsEqual);
