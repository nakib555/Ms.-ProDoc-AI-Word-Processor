import React from 'react';
import { 
  Rows, Trash2, Merge, Split, 
  PaintBucket, Table as TableIcon, ArrowUp, ArrowDown, ArrowLeft, ArrowRight
} from 'lucide-react';
import { useEditor } from '../../../contexts/EditorContext';
import { StudioButton } from '../common/StudioButton';
import { StudioButtonGroup } from '../common/StudioButtonGroup';
import { StudioDivider } from '../common/StudioDivider';
import { StudioDropdown } from '../common/StudioDropdown';
import { WordColorPicker } from '../../common/WordColorPicker';
import {
  clearSelectedCellHighlights,
  deleteTableColumn,
  deleteTableRow,
  ensureEditorHasBlock,
  getSelectedTableCells,
  insertTableColumn,
  insertTableRow,
  mergeTableCells,
  splitTableCell,
  toggleRepeatHeaderRow,
} from '../../../utils/tableUtils';

export const TableStudioTray: React.FC = () => {
  const { editor } = useEditor();
  const [lastShadingColor, setLastShadingColor] = React.useState('#f1f5f9');

  const getPrintLayoutTableCell = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return null;
    const anchor = sel.anchorNode;
    const el = anchor?.nodeType === Node.ELEMENT_NODE ? (anchor as HTMLElement) : anchor?.parentElement;
    const cell = el?.closest('.prodoc-editor td, .prodoc-editor th') as HTMLTableCellElement | null;
    const table = cell?.closest('table') as HTMLTableElement | null;
    if (!cell || !table) return null;
    return { cell, table, editorEl: table.closest('.prodoc-editor') as HTMLElement | null };
  };

  const commitPrintLayoutTable = (editorEl: HTMLElement | null) => {
    if (editorEl) {
      editorEl.dataset.commitImmediate = 'true';
      editorEl.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };

  const addRowAbove = () => {
    if (editor) return editor.chain().focus().addRowBefore().run();
    const ctx = getPrintLayoutTableCell();
    if (ctx) { insertTableRow(ctx.table, ctx.cell, 'above'); commitPrintLayoutTable(ctx.editorEl); }
  };
  const addRowBelow = () => {
    if (editor) return editor.chain().focus().addRowAfter().run();
    const ctx = getPrintLayoutTableCell();
    if (ctx) { insertTableRow(ctx.table, ctx.cell, 'below'); commitPrintLayoutTable(ctx.editorEl); }
  };
  const addColLeft = () => {
    if (editor) return editor.chain().focus().addColumnBefore().run();
    const ctx = getPrintLayoutTableCell();
    if (ctx) { insertTableColumn(ctx.table, ctx.cell, 'left'); commitPrintLayoutTable(ctx.editorEl); }
  };
  const addColRight = () => {
    if (editor) return editor.chain().focus().addColumnAfter().run();
    const ctx = getPrintLayoutTableCell();
    if (ctx) { insertTableColumn(ctx.table, ctx.cell, 'right'); commitPrintLayoutTable(ctx.editorEl); }
  };
  const deleteRow = () => {
    if (editor) return editor.chain().focus().deleteRow().run();
    const ctx = getPrintLayoutTableCell();
    if (ctx) { deleteTableRow(ctx.table, ctx.cell); commitPrintLayoutTable(ctx.editorEl); }
  };
  const deleteCol = () => {
    if (editor) return editor.chain().focus().deleteColumn().run();
    const ctx = getPrintLayoutTableCell();
    if (ctx) { deleteTableColumn(ctx.table, ctx.cell); commitPrintLayoutTable(ctx.editorEl); }
  };
  const deleteTable = () => {
    if (editor) return editor.chain().focus().deleteTable().run();
    const ctx = getPrintLayoutTableCell();
    if (ctx) {
      clearSelectedCellHighlights(ctx.table);
      ctx.table.remove();
      ensureEditorHasBlock(ctx.editorEl);
      commitPrintLayoutTable(ctx.editorEl);
    }
  };
  const mergeCells = () => {
    if (editor) return editor.chain().focus().mergeCells().run();
    const ctx = getPrintLayoutTableCell();
    if (ctx && mergeTableCells(ctx.table, ctx.cell)) commitPrintLayoutTable(ctx.editorEl);
  };
  const splitCell = () => {
    if (editor) return editor.chain().focus().splitCell().run();
    const ctx = getPrintLayoutTableCell();
    if (ctx && splitTableCell(ctx.table, ctx.cell)) commitPrintLayoutTable(ctx.editorEl);
  };
  const toggleHeaderRow = () => {
    if (editor) return editor.chain().focus().toggleHeaderRow().run();
    const ctx = getPrintLayoutTableCell();
    if (ctx) { toggleRepeatHeaderRow(ctx.table); commitPrintLayoutTable(ctx.editorEl); }
  };

  const setCellColor = (color: string) => {
    const clean = color === 'transparent' ? '' : color;
    setLastShadingColor(color);
    if (editor) {
      editor.chain().focus().setCellAttribute('style', clean ? `background-color: ${clean}` : '').run();
      return;
    }
    const ctx = getPrintLayoutTableCell();
    if (ctx) {
      const selected = getSelectedTableCells(ctx.table);
      const targets = selected.length > 0 ? selected : [ctx.cell];
      targets.forEach((c) => {
        c.style.backgroundColor = clean;
        if (clean) {
          c.setAttribute('data-cell-shading', clean);
        } else {
          c.removeAttribute('data-cell-shading');
        }
      });
      commitPrintLayoutTable(ctx.editorEl);
    }
  };

  return (
    <div className="flex items-center gap-1.5 px-3 py-1 overflow-x-auto no-scrollbar w-full bg-amber-50/20 dark:bg-amber-950/10">
      <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400 mr-1 flex-shrink-0">
        <TableIcon size={14} />
        <span>Table Tools:</span>
      </div>

      {/* Row Operations */}
      <StudioButtonGroup ariaLabel="Row operations">
        <StudioButton
          icon={ArrowUp}
          label="Row Above"
          onClick={addRowAbove}
          title="Insert Row Above"
          size="sm"
          variant="segmented"
        />
        <StudioButton
          icon={ArrowDown}
          label="Row Below"
          onClick={addRowBelow}
          title="Insert Row Below"
          size="sm"
          variant="segmented"
        />
        <StudioButton
          icon={Trash2}
          onClick={deleteRow}
          title="Delete Current Row"
          size="sm"
          variant="segmented"
          className="text-rose-600 hover:text-rose-700"
        />
      </StudioButtonGroup>

      <StudioDivider />

      {/* Column Operations */}
      <StudioButtonGroup ariaLabel="Column operations">
        <StudioButton
          icon={ArrowLeft}
          label="Col Left"
          onClick={addColLeft}
          title="Insert Column Left"
          size="sm"
          variant="segmented"
        />
        <StudioButton
          icon={ArrowRight}
          label="Col Right"
          onClick={addColRight}
          title="Insert Column Right"
          size="sm"
          variant="segmented"
        />
        <StudioButton
          icon={Trash2}
          onClick={deleteCol}
          title="Delete Current Column"
          size="sm"
          variant="segmented"
          className="text-rose-600 hover:text-rose-700"
        />
      </StudioButtonGroup>

      <StudioDivider />

      {/* Cell Merging */}
      <StudioButtonGroup ariaLabel="Cell merge operations">
        <StudioButton
          icon={Merge}
          label="Merge"
          onClick={mergeCells}
          title="Merge Selected Cells"
          size="sm"
          variant="segmented"
        />
        <StudioButton
          icon={Split}
          label="Split"
          onClick={splitCell}
          title="Split Merged Cell"
          size="sm"
          variant="segmented"
        />
      </StudioButtonGroup>

      <StudioDivider />

      {/* Shading Popover */}
      <StudioDropdown
        icon={PaintBucket}
        indicatorColor={lastShadingColor === 'transparent' ? undefined : lastShadingColor}
        label="Cell Shading"
        size="sm"
        title="Background Color for Cell"
        menuClassName="!p-0"
        customContent={(close) => (
          <WordColorPicker
            variant="shading"
            compact
            title="Cell Shading"
            currentColor={lastShadingColor}
            onSelectColor={(color) => setCellColor(color)}
            onClearColor={() => setCellColor('transparent')}
            onClose={close}
          />
        )}
      />

      {/* Header Row Toggle */}
      <StudioButton
        icon={Rows}
        label="Header Row"
        onClick={toggleHeaderRow}
        title="Toggle Table Header Row"
        size="sm"
      />

      <StudioDivider />

      {/* Delete Entire Table */}
      <StudioButton
        icon={Trash2}
        label="Delete Table"
        onClick={deleteTable}
        title="Delete Entire Table"
        size="sm"
        className="text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
      />
    </div>
  );
};
