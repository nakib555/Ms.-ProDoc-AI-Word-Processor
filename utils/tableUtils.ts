/**
 * Canonical MS Word-compatible Table Manipulation & Styling Engine.
 * Handles logical cell grids with colSpan/rowSpan, multi-cell selection,
 * header-aware row/col insertion, full-table cleanup on last row/col delete,
 * multi-cell merge & grid-preserving split, keyboard navigation, and Table Design styles.
 */

export interface GridSlot {
  cell: HTMLTableCellElement;
  isOrigin: boolean;
  originRow: number;
  originCol: number;
  colSpan: number;
  rowSpan: number;
}

export interface TableGrid {
  rows: HTMLTableRowElement[];
  matrix: (GridSlot | null)[][];
  colCount: number;
}

export interface CellGridPos {
  rowIndex: number;
  colIndex: number;
  colSpan: number;
  rowSpan: number;
  maxCols: number;
}

/** Build a logical 2D matrix of a table accounting for colSpan and rowSpan. */
export function buildTableGrid(table: HTMLTableElement): TableGrid {
  const rows = Array.from(table.rows);
  const matrix: (GridSlot | null)[][] = rows.map(() => []);
  let maxCols = 0;

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    let c = 0;
    const cells = Array.from(row.cells);
    for (let cellIdx = 0; cellIdx < cells.length; cellIdx++) {
      while (matrix[r][c]) c++;
      const cell = cells[cellIdx];
      const colSpan = Math.max(1, cell.colSpan || 1);
      const rowSpan = Math.max(1, cell.rowSpan || 1);

      for (let dr = 0; dr < rowSpan; dr++) {
        const targetRow = r + dr;
        if (targetRow >= rows.length) break;
        for (let dc = 0; dc < colSpan; dc++) {
          const targetCol = c + dc;
          if (!matrix[targetRow][targetCol]) {
            matrix[targetRow][targetCol] = {
              cell,
              isOrigin: dr === 0 && dc === 0,
              originRow: r,
              originCol: c,
              colSpan,
              rowSpan,
            };
          }
          if (targetCol + 1 > maxCols) maxCols = targetCol + 1;
        }
      }
      c += colSpan;
    }
  }

  for (let r = 0; r < rows.length; r++) {
    for (let col = 0; col < maxCols; col++) {
      if (matrix[r][col] === undefined) matrix[r][col] = null;
    }
  }

  return { rows, matrix, colCount: maxCols };
}

export function getCellGridPosition(table: HTMLTableElement, targetCell: HTMLTableCellElement): CellGridPos | null {
  const grid = buildTableGrid(table);
  for (let r = 0; r < grid.matrix.length; r++) {
    for (let c = 0; c < grid.colCount; c++) {
      const slot = grid.matrix[r][c];
      if (slot && slot.isOrigin && slot.cell === targetCell) {
        return {
          rowIndex: r,
          colIndex: c,
          colSpan: slot.colSpan,
          rowSpan: slot.rowSpan,
          maxCols: grid.colCount,
        };
      }
    }
  }
  return null;
}

export function getCellsInLogicalColumn(table: HTMLTableElement, colIndex: number): HTMLTableCellElement[] {
  const grid = buildTableGrid(table);
  const seen = new Set<HTMLTableCellElement>();
  const result: HTMLTableCellElement[] = [];
  for (let r = 0; r < grid.matrix.length; r++) {
    const slot = grid.matrix[r][colIndex];
    if (slot && !seen.has(slot.cell)) {
      seen.add(slot.cell);
      result.push(slot.cell);
    }
  }
  return result;
}

export function isCellVisuallyEmpty(cell: HTMLTableCellElement): boolean {
  const text = (cell.textContent || '').replace(/\u00a0/g, '').trim();
  if (text.length > 0) return false;
  return !cell.querySelector('img, math-field, table, svg, hr');
}

/**
 * MS Word Tab/Shift+Tab selection rule:
 * - If cell is empty, collapse caret at offset 0 (never highlight `<br>`).
 * - If cell has content, select its contents cleanly so typing replaces it.
 */
export function focusTableCellLikeWord(cell: HTMLTableCellElement, scroll = true): void {
  const sel = window.getSelection();
  if (!sel) return;
  const range = document.createRange();
  if (isCellVisuallyEmpty(cell)) {
    range.setStart(cell, 0);
    range.collapse(true);
  } else {
    range.selectNodeContents(cell);
  }
  sel.removeAllRanges();
  sel.addRange(range);
  if (scroll && typeof cell.scrollIntoView === 'function') {
    cell.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

/**
 * Collapse the caret cleanly at the start or end of a table cell without selecting all contents
 * (used for ArrowUp / ArrowDown vertical cell navigation and Backspace boundary jumps).
 */
export function placeCaretInTableCell(
  cell: HTMLTableCellElement,
  edge: 'start' | 'end' = 'start',
  scroll = false
): void {
  const sel = window.getSelection();
  if (!sel) return;
  const range = document.createRange();
  if (isCellVisuallyEmpty(cell)) {
    range.setStart(cell, 0);
    range.collapse(true);
  } else {
    const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
    const textNodes: Text[] = [];
    let current = walker.nextNode();
    while (current) {
      if ((current.nodeValue || '').length > 0) {
        textNodes.push(current as Text);
      }
      current = walker.nextNode();
    }
    if (textNodes.length > 0) {
      const targetText = edge === 'start' ? textNodes[0] : textNodes[textNodes.length - 1];
      range.setStart(targetText, edge === 'start' ? 0 : targetText.length);
      range.collapse(true);
    } else {
      range.selectNodeContents(cell);
      range.collapse(edge === 'start');
    }
  }
  sel.removeAllRanges();
  sel.addRange(range);
  if (scroll && typeof cell.scrollIntoView === 'function') {
    cell.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

export function clearSelectedCellHighlights(scope?: ParentNode): void {
  const root = scope || (typeof document !== 'undefined' ? document : null);
  if (!root) return;
  root.querySelectorAll('.selectedCell').forEach((el) => el.classList.remove('selectedCell'));
}

export function getSelectedTableCells(table: HTMLTableElement): HTMLTableCellElement[] {
  const marked = Array.from(table.querySelectorAll('td.selectedCell, th.selectedCell')) as HTMLTableCellElement[];
  if (marked.length > 0) return marked;

  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return [];
  const range = sel.getRangeAt(0);
  if (range.collapsed) {
    const anchorEl = range.startContainer instanceof Element
      ? range.startContainer
      : range.startContainer?.parentElement;
    const cell = anchorEl?.closest('td, th') as HTMLTableCellElement | null;
    return cell && table.contains(cell) ? [cell] : [];
  }

  const allCells = Array.from(table.querySelectorAll('td, th')) as HTMLTableCellElement[];
  const intersecting = allCells.filter((cell) => {
    try {
      return range.intersectsNode(cell);
    } catch {
      return false;
    }
  });
  return intersecting;
}

export function selectTableCellsRect(
  table: HTMLTableElement,
  startCell: HTMLTableCellElement,
  endCell: HTMLTableCellElement
): HTMLTableCellElement[] {
  const startPos = getCellGridPosition(table, startCell);
  const endPos = getCellGridPosition(table, endCell);
  if (!startPos || !endPos) return [];

  const minRow = Math.min(startPos.rowIndex, endPos.rowIndex);
  const maxRow = Math.max(startPos.rowIndex + startPos.rowSpan - 1, endPos.rowIndex + endPos.rowSpan - 1);
  const minCol = Math.min(startPos.colIndex, endPos.colIndex);
  const maxCol = Math.max(startPos.colIndex + startPos.colSpan - 1, endPos.colIndex + endPos.colSpan - 1);

  clearSelectedCellHighlights(table);
  const grid = buildTableGrid(table);
  const selected = new Set<HTMLTableCellElement>();

  for (let r = minRow; r <= maxRow && r < grid.matrix.length; r++) {
    for (let c = minCol; c <= maxCol && c < grid.colCount; c++) {
      const slot = grid.matrix[r][c];
      if (slot) {
        slot.cell.classList.add('selectedCell');
        selected.add(slot.cell);
      }
    }
  }
  return Array.from(selected);
}

export function selectTableTarget(
  table: HTMLTableElement,
  cell: HTMLTableCellElement,
  scope: 'cell' | 'row' | 'col' | 'table'
): void {
  clearSelectedCellHighlights(table);
  let cellsToMark: HTMLTableCellElement[] = [];

  if (scope === 'table') {
    cellsToMark = Array.from(table.querySelectorAll('td, th')) as HTMLTableCellElement[];
  } else if (scope === 'row') {
    const row = cell.closest('tr');
    if (row) cellsToMark = Array.from(row.cells);
  } else if (scope === 'col') {
    const pos = getCellGridPosition(table, cell);
    if (pos) cellsToMark = getCellsInLogicalColumn(table, pos.colIndex);
  } else {
    cellsToMark = [cell];
  }

  cellsToMark.forEach((c) => c.classList.add('selectedCell'));

  const sel = window.getSelection();
  if (sel && cellsToMark.length > 0) {
    const range = document.createRange();
    if (scope === 'table') {
      range.selectNodeContents(table);
    } else if (scope === 'row' && cell.closest('tr')) {
      range.selectNodeContents(cell.closest('tr')!);
    } else {
      range.selectNodeContents(cellsToMark[0]);
    }
    sel.removeAllRanges();
    sel.addRange(range);
  }
}

export function ensureEditorHasBlock(editorEl: Element | null): void {
  if (!editorEl) return;
  const hasContent = editorEl.children.length > 0 || (editorEl.textContent || '').trim().length > 0;
  if (!hasContent) {
    const p = document.createElement('p');
    p.innerHTML = '<br>';
    editorEl.appendChild(p);
    const sel = window.getSelection();
    if (sel) {
      const r = document.createRange();
      r.setStart(p, 0);
      r.collapse(true);
      sel.removeAllRanges();
      sel.addRange(r);
    }
  }
}

function getOrCreateTBody(table: HTMLTableElement): HTMLTableSectionElement {
  if (table.tBodies.length > 0) return table.tBodies[0];
  const tbody = document.createElement('tbody');
  table.appendChild(tbody);
  return tbody;
}

function copyTemplateCellStyle(src: HTMLTableCellElement, dest: HTMLTableCellElement): void {
  dest.style.border = src.style.border;
  dest.style.borderTop = src.style.borderTop;
  dest.style.borderRight = src.style.borderRight;
  dest.style.borderBottom = src.style.borderBottom;
  dest.style.borderLeft = src.style.borderLeft;
  dest.style.padding = src.style.padding;
  if (src.style.paddingTop) dest.style.paddingTop = src.style.paddingTop;
  if (src.style.paddingBottom) dest.style.paddingBottom = src.style.paddingBottom;
  if (src.style.paddingLeft) dest.style.paddingLeft = src.style.paddingLeft;
  if (src.style.paddingRight) dest.style.paddingRight = src.style.paddingRight;
  dest.style.verticalAlign = src.style.verticalAlign || 'top';
  dest.style.textAlign = src.style.textAlign;
  dest.style.backgroundColor = src.style.backgroundColor;
  dest.style.color = src.style.color;
  dest.style.width = src.style.width;
  dest.style.minWidth = '';
}

/**
 * Insert row above/below with full MS Word semantics:
 * - Inserting below a `<thead>` row creates a `<tbody>` row with `<td>` cells (not a second `<th>` header).
 * - Cleans up `rowSpan` safely and places caret into first cell of new row.
 */
export function insertTableRow(
  table: HTMLTableElement,
  refCell: HTMLTableCellElement,
  where: 'above' | 'below'
): HTMLTableRowElement | null {
  const row = refCell.closest('tr') as HTMLTableRowElement | null;
  if (!row) return null;

  const grid = buildTableGrid(table);
  const rowIndex = grid.rows.indexOf(row);
  const inThead = row.parentElement?.tagName === 'THEAD';

  const newRow = document.createElement('tr');
  const shouldBeHeaderRow = inThead && where === 'above';
  const cellTag = shouldBeHeaderRow ? 'th' : 'td';

  // Determine exact logical cells from reference row
  const refRowCells = Array.from(row.cells);
  if (refRowCells.length > 0 && grid.colCount === refRowCells.reduce((acc, c) => acc + (c.colSpan || 1), 0)) {
    for (const template of refRowCells) {
      const nc = document.createElement(cellTag) as HTMLTableCellElement;
      if (template.colSpan > 1) nc.colSpan = template.colSpan;
      copyTemplateCellStyle(template, nc);
      if (inThead && !shouldBeHeaderRow) {
        // Data row below header should not inherit solid dark header shading if possible
        nc.style.backgroundColor = '';
        nc.style.color = '';
        nc.style.fontWeight = 'normal';
        if (!nc.style.border) nc.style.border = template.style.border;
      }
      nc.innerHTML = '<br>';
      newRow.appendChild(nc);
    }
  } else {
    // Handle rows containing rowSpanned cells from earlier rows
    const refSlots = rowIndex >= 0 ? grid.matrix[rowIndex] : [];
    for (let c = 0; c < grid.colCount; c++) {
      const slot = refSlots[c];
      if (slot && !slot.isOrigin && where === 'below' && slot.originRow + slot.rowSpan - 1 > rowIndex) {
        // Active rowSpan passes across this boundary: extend it
        slot.cell.rowSpan = slot.rowSpan + 1;
        c += slot.colSpan - 1;
        continue;
      }
      if (slot && !slot.isOrigin && where === 'above' && slot.originRow < rowIndex) {
        slot.cell.rowSpan = slot.rowSpan + 1;
        c += slot.colSpan - 1;
        continue;
      }
      const nc = document.createElement(cellTag) as HTMLTableCellElement;
      if (slot?.cell) {
        copyTemplateCellStyle(slot.cell, nc);
        if (inThead && !shouldBeHeaderRow) {
          nc.style.backgroundColor = '';
          nc.style.color = '';
          nc.style.fontWeight = 'normal';
        }
      }
      nc.innerHTML = '<br>';
      newRow.appendChild(nc);
    }
  }

  if (inThead && where === 'below') {
    const tbody = getOrCreateTBody(table);
    tbody.insertBefore(newRow, tbody.firstChild);
  } else if (row.parentElement) {
    row.parentElement.insertBefore(newRow, where === 'above' ? row : row.nextSibling);
  }

  if (newRow.cells.length > 0) {
    focusTableCellLikeWord(newRow.cells[0], false);
  }
  return newRow;
}

/**
 * Insert column left/right with MS Word semantics:
 * - Fixes the left-insert self-copy bug by snapping neighbor styles BEFORE inserting.
 * - Uses `<th>` in `<thead>` and `<td>` elsewhere.
 * - Expands `colSpan` cleanly when inserting inside a horizontally merged region.
 */
export function insertTableColumn(
  table: HTMLTableElement,
  refCell: HTMLTableCellElement,
  where: 'left' | 'right'
): HTMLTableCellElement | null {
  const pos = getCellGridPosition(table, refCell);
  if (!pos) return null;

  const insertAtCol = where === 'left' ? pos.colIndex : pos.colIndex + pos.colSpan;
  const grid = buildTableGrid(table);
  let insertedFocusCell: HTMLTableCellElement | null = null;

  for (let r = 0; r < grid.rows.length; r++) {
    const row = grid.rows[r];
    const inThead = row.parentElement?.tagName === 'THEAD';
    const slots = grid.matrix[r];

    // Check if an existing merged cell strictly spans across insertAtCol
    const crossingSlot = insertAtCol > 0 && insertAtCol < grid.colCount ? slots[insertAtCol] : null;
    if (crossingSlot && crossingSlot.originCol < insertAtCol) {
      if (crossingSlot.originRow === r) {
        crossingSlot.cell.colSpan = crossingSlot.colSpan + 1;
      }
      continue;
    }

    // Choose neighbor template BEFORE inserting DOM node
    const neighborSlot = where === 'left'
      ? (slots[insertAtCol] || slots[insertAtCol - 1])
      : (slots[pos.colIndex] || slots[insertAtCol - 1] || slots[insertAtCol]);
    const neighborCell = neighborSlot?.cell || refCell;

    const newCell = document.createElement(inThead || neighborCell.tagName === 'TH' && inThead ? 'th' : 'td') as HTMLTableCellElement;
    copyTemplateCellStyle(neighborCell, newCell);
    newCell.style.width = ''; // Allow natural/distributed fit instead of overflowing table
    newCell.innerHTML = '<br>';

    // Find physical DOM child before which to insert
    let beforeNode: HTMLTableCellElement | null = null;
    for (let c = insertAtCol; c < grid.colCount; c++) {
      const s = slots[c];
      if (s && s.isOrigin && s.cell.parentElement === row) {
        beforeNode = s.cell;
        break;
      }
    }

    row.insertBefore(newCell, beforeNode);
    if (r === pos.rowIndex) {
      insertedFocusCell = newCell;
    }
  }

  // Rebalance percentage/pixel column widths if table uses fixed layout with explicit widths
  if (table.style.tableLayout === 'fixed' && grid.rows[0]) {
    const firstRowCells = Array.from(grid.rows[0].cells);
    const hasPct = firstRowCells.some((c) => c.style.width.endsWith('%'));
    if (hasPct && firstRowCells.length > 0) {
      const totalSpan = firstRowCells.reduce((sum, c) => sum + (c.colSpan || 1), 0);
      firstRowCells.forEach((c) => {
        const span = c.colSpan || 1;
        c.style.width = `${((100 * span) / Math.max(1, totalSpan)).toFixed(2)}%`;
      });
    } else {
      const pxCells = firstRowCells.filter((c) => c.style.width.endsWith('px'));
      if (pxCells.length > 0 && firstRowCells.length > 1) {
        const existingSum = pxCells.reduce((acc, c) => acc + (parseFloat(c.style.width) || 80), 0);
        const containerW = table.clientWidth || existingSum;
        const targetTotal = Math.max(containerW, existingSum);
        const avgColW = Math.max(36, Math.round(targetTotal / firstRowCells.length));
        const remainingForExisting = Math.max(firstRowCells.length * 24, targetTotal - avgColW);
        const scaleRatio = existingSum > 0 ? remainingForExisting / existingSum : 1;
        firstRowCells.forEach((c) => {
          if (c.style.width.endsWith('px')) {
            const curW = parseFloat(c.style.width) || avgColW;
            c.style.width = `${Math.max(24, Math.round(curW * scaleRatio))}px`;
          } else {
            c.style.width = `${avgColW}px`;
          }
        });
      }
    }
  }

  if (insertedFocusCell) {
    focusTableCellLikeWord(insertedFocusCell, false);
  }
  return insertedFocusCell;
}

/**
 * Delete row(s) containing selected cells or refCell.
 * Preserves and adjusts rowSpan for merged cells intersecting deleted rows.
 * If all rows are deleted, deletes the entire table cleanly (MS Word behavior).
 */
export function deleteTableRow(
  table: HTMLTableElement,
  refCell: HTMLTableCellElement
): { tableRemoved: boolean } {
  const editorEl = table.closest('.prodoc-editor');
  const selected = getSelectedTableCells(table);
  const targetCells = selected.length > 0 ? selected : [refCell];
  const rowsToDelete = Array.from(
    new Set(targetCells.map((c) => c.closest('tr') as HTMLTableRowElement | null).filter(Boolean) as HTMLTableRowElement[])
  );

  if (rowsToDelete.length === 0) return { tableRemoved: false };

  const allRows = Array.from(table.rows);
  if (rowsToDelete.length >= allRows.length) {
    table.remove();
    ensureEditorHasBlock(editorEl);
    return { tableRemoved: true };
  }

  const grid = buildTableGrid(table);
  const refPos = getCellGridPosition(table, refCell);
  const deletedRowIdxSet = new Set<number>(
    rowsToDelete.map((r) => grid.rows.indexOf(r)).filter((idx) => idx >= 0)
  );

  // Adjust rowSpan on spanning cells before removing DOM rows
  const handledMerged = new Set<HTMLTableCellElement>();
  for (let r = 0; r < grid.rows.length; r++) {
    for (let c = 0; c < grid.colCount; c++) {
      const slot = grid.matrix[r][c];
      if (!slot || !slot.isOrigin || handledMerged.has(slot.cell) || slot.rowSpan <= 1) continue;
      handledMerged.add(slot.cell);

      const endRow = slot.originRow + slot.rowSpan - 1;
      let deletedInSpan = 0;
      let firstSurvivingRow = -1;
      for (let sr = slot.originRow; sr <= endRow && sr < grid.rows.length; sr++) {
        if (deletedRowIdxSet.has(sr)) {
          deletedInSpan += 1;
        } else if (firstSurvivingRow === -1) {
          firstSurvivingRow = sr;
        }
      }

      if (deletedInSpan === 0 || firstSurvivingRow === -1) continue;
      const newSpan = Math.max(1, slot.rowSpan - deletedInSpan);

      if (deletedRowIdxSet.has(slot.originRow)) {
        // Migrate surviving portion of row-spanning cell into the first surviving row
        const destRow = grid.rows[firstSurvivingRow];
        let beforeNode: HTMLTableCellElement | null = null;
        for (let sc = slot.originCol + 1; sc < grid.colCount; sc++) {
          const destSlot = grid.matrix[firstSurvivingRow]?.[sc];
          if (destSlot && destSlot.isOrigin && destSlot.cell.parentElement === destRow) {
            beforeNode = destSlot.cell;
            break;
          }
        }
        slot.cell.rowSpan = newSpan;
        destRow.insertBefore(slot.cell, beforeNode);
      } else {
        slot.cell.rowSpan = newSpan;
      }
    }
  }

  // Determine focus destination before deleting
  const firstDelIdx = Math.min(...Array.from(deletedRowIdxSet));
  const lastDelIdx = Math.max(...Array.from(deletedRowIdxSet));
  const focusTargetRow = allRows[lastDelIdx + 1] || allRows[firstDelIdx - 1] || null;
  const targetColIdx = refPos?.colIndex ?? refCell.cellIndex ?? 0;

  rowsToDelete.forEach((r) => r.remove());
  clearSelectedCellHighlights(table);

  if (table.rows.length === 0) {
    table.remove();
    ensureEditorHasBlock(editorEl);
    return { tableRemoved: true };
  }

  const nextGrid = buildTableGrid(table);
  const focusRowIdx = focusTargetRow ? nextGrid.rows.indexOf(focusTargetRow) : Math.min(firstDelIdx, nextGrid.rows.length - 1);
  if (focusRowIdx >= 0 && nextGrid.rows[focusRowIdx]) {
    const clampedCol = Math.min(targetColIdx, Math.max(0, nextGrid.colCount - 1));
    const targetCell = nextGrid.matrix[focusRowIdx]?.[clampedCol]?.cell || nextGrid.rows[focusRowIdx].cells[0];
    if (targetCell) focusTableCellLikeWord(targetCell, false);
  }
  return { tableRemoved: false };
}

/**
 * Delete column(s) corresponding to selected cells or refCell using logical grid coordinates.
 * Supports multi-column selection and removes the entire table if all columns are deleted (MS Word behavior).
 */
export function deleteTableColumn(
  table: HTMLTableElement,
  refCell: HTMLTableCellElement
): { tableRemoved: boolean } {
  const editorEl = table.closest('.prodoc-editor');
  const grid = buildTableGrid(table);
  if (grid.colCount <= 1) {
    table.remove();
    ensureEditorHasBlock(editorEl);
    return { tableRemoved: true };
  }

  const selected = getSelectedTableCells(table);
  const targetCells = selected.length > 0 ? selected : [refCell];
  const colsSet = new Set<number>();

  targetCells.forEach((cell) => {
    const pos = getCellGridPosition(table, cell);
    if (!pos) return;
    if (selected.length > 1) {
      for (let c = pos.colIndex; c < pos.colIndex + pos.colSpan; c++) {
        colsSet.add(c);
      }
    } else {
      colsSet.add(pos.colIndex);
    }
  });

  if (colsSet.size === 0) return { tableRemoved: false };
  if (colsSet.size >= grid.colCount) {
    table.remove();
    ensureEditorHasBlock(editorEl);
    return { tableRemoved: true };
  }

  const refPos = getCellGridPosition(table, refCell);
  const colsDesc = Array.from(colsSet).sort((a, b) => b - a);
  const minDeletedCol = colsDesc[colsDesc.length - 1];

  colsDesc.forEach((colToDelete) => {
    const currentGrid = buildTableGrid(table);
    const touchedCells = new Set<HTMLTableCellElement>();
    for (let r = 0; r < currentGrid.rows.length; r++) {
      const slot = currentGrid.matrix[r]?.[colToDelete];
      if (!slot || touchedCells.has(slot.cell)) continue;
      touchedCells.add(slot.cell);

      if (slot.colSpan > 1) {
        slot.cell.colSpan = slot.colSpan - 1;
      } else {
        slot.cell.remove();
      }
    }
  });

  clearSelectedCellHighlights(table);

  if (table.querySelectorAll('td, th').length === 0 || table.rows.length === 0) {
    table.remove();
    ensureEditorHasBlock(editorEl);
    return { tableRemoved: true };
  }

  const nextGrid = buildTableGrid(table);
  if (table.style.tableLayout === 'fixed' && nextGrid.rows[0]) {
    const firstRowCells = Array.from(nextGrid.rows[0].cells);
    const hasPct = firstRowCells.some((c) => c.style.width.endsWith('%'));
    if (hasPct && firstRowCells.length > 0) {
      const totalSpan = firstRowCells.reduce((sum, c) => sum + (c.colSpan || 1), 0);
      firstRowCells.forEach((c) => {
        const span = c.colSpan || 1;
        c.style.width = `${((100 * span) / Math.max(1, totalSpan)).toFixed(2)}%`;
      });
    }
  }

  const focusRowIdx = Math.min(refPos?.rowIndex ?? 0, nextGrid.rows.length - 1);
  const focusRow = nextGrid.rows[focusRowIdx];
  if (focusRow && focusRow.cells.length > 0) {
    const nextCell = nextGrid.matrix[focusRowIdx]?.[Math.min(minDeletedCol, nextGrid.colCount - 1)]?.cell || focusRow.cells[0];
    if (nextCell) focusTableCellLikeWord(nextCell, false);
  }

  return { tableRemoved: false };
}

/**
 * Merge either a multi-cell selection (including rowSpan + colSpan)
 * OR merge `refCell` with its right adjacent sibling cell cleanly.
 */
export function mergeTableCells(table: HTMLTableElement, refCell: HTMLTableCellElement): boolean {
  const selected = getSelectedTableCells(table);

  if (selected.length > 1) {
    const grid = buildTableGrid(table);
    let minRow = Infinity;
    let maxRow = -1;
    let minCol = Infinity;
    let maxCol = -1;

    for (const c of selected) {
      const p = getCellGridPosition(table, c);
      if (!p) continue;
      minRow = Math.min(minRow, p.rowIndex);
      maxRow = Math.max(maxRow, p.rowIndex + p.rowSpan - 1);
      minCol = Math.min(minCol, p.colIndex);
      maxCol = Math.max(maxCol, p.colIndex + p.colSpan - 1);
    }

    if (maxRow < minRow || maxCol < minCol) return false;
    const anchorSlot = grid.matrix[minRow]?.[minCol];
    if (!anchorSlot) return false;
    const anchor = anchorSlot.cell;

    const toMerge = new Set<HTMLTableCellElement>();
    for (let r = minRow; r <= maxRow && r < grid.matrix.length; r++) {
      for (let c = minCol; c <= maxCol && c < grid.colCount; c++) {
        const s = grid.matrix[r][c];
        if (s && s.cell !== anchor) {
          toMerge.add(s.cell);
        }
      }
    }

    const combinedChunks: string[] = [];
    if (!isCellVisuallyEmpty(anchor)) {
      combinedChunks.push(anchor.innerHTML.trim());
    }
    toMerge.forEach((c) => {
      if (!isCellVisuallyEmpty(c)) {
        combinedChunks.push(c.innerHTML.trim());
      }
      c.remove();
    });

    anchor.colSpan = maxCol - minCol + 1;
    anchor.rowSpan = maxRow - minRow + 1;
    anchor.innerHTML = combinedChunks.length > 0 ? combinedChunks.join('<br>') : '<br>';
    clearSelectedCellHighlights(table);
    focusTableCellLikeWord(anchor, false);
    return true;
  }

  // Single cell fallback: merge with immediate right neighbor
  const nextSibling = refCell.nextElementSibling as HTMLTableCellElement | null;
  if (!nextSibling) return false;

  const currentColSpan = refCell.colSpan || 1;
  const nextColSpan = nextSibling.colSpan || 1;
  refCell.colSpan = currentColSpan + nextColSpan;

  const leftEmpty = isCellVisuallyEmpty(refCell);
  const rightEmpty = isCellVisuallyEmpty(nextSibling);
  if (leftEmpty && !rightEmpty) {
    refCell.innerHTML = nextSibling.innerHTML;
  } else if (!leftEmpty && !rightEmpty) {
    refCell.innerHTML = `${refCell.innerHTML.trim()} ${nextSibling.innerHTML.trim()}`;
  }
  nextSibling.remove();
  clearSelectedCellHighlights(table);
  focusTableCellLikeWord(refCell, false);
  return true;
}

/**
 * Split a table cell while preserving rectangular table geometry.
 */
export function splitTableCell(table: HTMLTableElement, cell: HTMLTableCellElement): boolean {
  const pos = getCellGridPosition(table, cell);
  if (!pos) return false;

  if (pos.colSpan > 1) {
    const firstSpan = Math.floor(pos.colSpan / 2);
    const secondSpan = pos.colSpan - firstSpan;
    cell.colSpan = firstSpan;
    const newCell = document.createElement(cell.tagName.toLowerCase()) as HTMLTableCellElement;
    copyTemplateCellStyle(cell, newCell);
    newCell.colSpan = secondSpan;
    if (pos.rowSpan > 1) newCell.rowSpan = pos.rowSpan;
    newCell.style.width = '';
    newCell.innerHTML = '<br>';
    cell.parentNode?.insertBefore(newCell, cell.nextSibling);
    focusTableCellLikeWord(cell, false);
    return true;
  }

  if (pos.rowSpan > 1) {
    const newRowSpan = pos.rowSpan - 1;
    cell.rowSpan = 1;
    const grid = buildTableGrid(table);
    const nextRow = grid.rows[pos.rowIndex + 1];
    if (nextRow) {
      const newCell = document.createElement(nextRow.parentElement?.tagName === 'THEAD' ? 'th' : 'td') as HTMLTableCellElement;
      copyTemplateCellStyle(cell, newCell);
      if (newRowSpan > 1) newCell.rowSpan = newRowSpan;
      newCell.innerHTML = '<br>';
      // Insert in logical column order
      let beforeNode: HTMLTableCellElement | null = null;
      for (let c = pos.colIndex + 1; c < grid.colCount; c++) {
        const s = grid.matrix[pos.rowIndex + 1][c];
        if (s && s.isOrigin && s.cell.parentElement === nextRow) {
          beforeNode = s.cell;
          break;
        }
      }
      nextRow.insertBefore(newCell, beforeNode);
      return true;
    }
  }

  // Standard 1x1 cell split: insert a new cell next to it AND expand colSpan in sibling rows at this column
  const grid = buildTableGrid(table);
  const newCell = document.createElement(cell.tagName.toLowerCase()) as HTMLTableCellElement;
  copyTemplateCellStyle(cell, newCell);
  newCell.style.width = '';
  newCell.innerHTML = '<br>';
  cell.parentNode?.insertBefore(newCell, cell.nextSibling);

  for (let r = 0; r < grid.rows.length; r++) {
    if (r === pos.rowIndex) continue;
    const slot = grid.matrix[r][pos.colIndex];
    if (slot && slot.originRow === r) {
      slot.cell.colSpan = (slot.cell.colSpan || 1) + 1;
    }
  }
  focusTableCellLikeWord(cell, false);
  return true;
}

export function distributeTableRows(table: HTMLTableElement): void {
  const rows = Array.from(table.rows);
  if (rows.length === 0) return;
  let maxH = 0;
  rows.forEach((r) => {
    const h = r.offsetHeight || r.getBoundingClientRect().height || 0;
    if (h > maxH) maxH = h;
  });
  if (maxH <= 0) maxH = 30;
  rows.forEach((r) => {
    r.style.height = `${Math.round(maxH)}px`;
    Array.from(r.cells).forEach((c) => {
      c.style.height = '';
      c.style.minHeight = '';
    });
  });
}

export function distributeTableColumns(table: HTMLTableElement): void {
  const grid = buildTableGrid(table);
  if (grid.colCount === 0) return;
  table.style.tableLayout = 'fixed';
  const pct = 100 / grid.colCount;
  Array.from(table.querySelectorAll('td, th')).forEach((el) => {
    const cell = el as HTMLTableCellElement;
    const span = Math.max(1, cell.colSpan || 1);
    cell.style.width = `${(pct * span).toFixed(2)}%`;
    cell.style.minWidth = '';
  });
}

/**
 * Cleanly merge `table[data-continuation="true"]` back into its preceding `<table>`
 * moving `<tr>` elements into the preceding table's `<tbody>` instead of nesting duplicate `<tbody>` nodes.
 */
export function mergeContinuationTables(root: ParentNode): void {
  const splitTables = Array.from(root.querySelectorAll('table[data-continuation="true"]')) as HTMLTableElement[];
  for (const splitTable of splitTables) {
    const repeatedHeaders = Array.from(splitTable.querySelectorAll('tr[data-repeated-header-row="true"]'));
    repeatedHeaders.forEach((rh) => rh.remove());

    const prev = splitTable.previousElementSibling as HTMLTableElement | null;
    if (prev && prev.tagName === 'TABLE') {
      let targetBody = prev.tBodies[0] || null;
      if (!targetBody) {
        const doc = prev.ownerDocument || document;
        targetBody = doc.createElement('tbody');
        prev.appendChild(targetBody);
      }

      const rows = Array.from(splitTable.rows);
      for (const row of rows) {
        if (row.getAttribute('data-split-row-continuation') === 'true') {
          const prevRows = Array.from(prev.rows);
          const targetRow = prevRows[prevRows.length - 1];
          if (targetRow && targetRow.getAttribute('data-split-row-bottom') === 'true') {
            targetRow.removeAttribute('data-split-row-bottom');
            const contCells = Array.from(row.cells);
            const baseCells = Array.from(targetRow.cells);
            contCells.forEach((contCell, idx) => {
              const baseCell = baseCells[idx];
              if (!baseCell) return;
              // Remove placeholder trailing <br> if base cell was padded
              const onlyEmptyBr =
                baseCell.childNodes.length === 1 &&
                baseCell.firstChild?.nodeName === 'BR';
              if (onlyEmptyBr && contCell.childNodes.length > 0) {
                baseCell.innerHTML = '';
              }
              while (contCell.firstChild) {
                const child = contCell.firstChild;
                // Merge split paragraph fragment if tagged
                if (
                  child.nodeType === Node.ELEMENT_NODE &&
                  (child as HTMLElement).getAttribute('data-split-fragment-cont') === 'true' &&
                  baseCell.lastElementChild &&
                  baseCell.lastElementChild.tagName === (child as HTMLElement).tagName
                ) {
                  const targetBlock = baseCell.lastElementChild as HTMLElement;
                  const textToAppend = child.textContent || '';
                  if (textToAppend) {
                    const needsSpace =
                      targetBlock.textContent &&
                      !/\s$/.test(targetBlock.textContent) &&
                      !/^\s/.test(textToAppend);
                    targetBlock.appendChild(
                      (prev.ownerDocument || document).createTextNode(
                        (needsSpace ? ' ' : '') + textToAppend
                      )
                    );
                  }
                  contCell.removeChild(child);
                } else {
                  baseCell.appendChild(child);
                }
              }
            });
            row.remove();
            continue;
          }
        }
        row.removeAttribute('data-split-row-continuation');
        row.removeAttribute('data-split-row-bottom');
        targetBody.appendChild(row);
      }
      prev.removeAttribute('data-split-bottom');
      splitTable.remove();
    } else {
      splitTable.removeAttribute('data-continuation');
      splitTable.querySelectorAll('tr[data-split-row-continuation]').forEach((r) => {
        r.removeAttribute('data-split-row-continuation');
      });
    }
  }
}

export function toggleTableGridlines(force?: boolean): boolean {
  if (typeof document === 'undefined') return false;
  const editors = Array.from(document.querySelectorAll('.prodoc-editor'));
  if (editors.length === 0) return false;
  const currentlyOn = editors.some((ed) => ed.classList.contains('show-table-gridlines'));
  const next = typeof force === 'boolean' ? force : !currentlyOn;
  editors.forEach((ed) => {
    ed.classList.toggle('show-table-gridlines', next);
  });
  return next;
}

export interface TableDesignOptionsState {
  headerRow: boolean;
  firstColumn: boolean;
  totalRow: boolean;
  lastColumn: boolean;
  bandedRows: boolean;
  bandedCols: boolean;
}

export interface TablePresetTheme {
  label: string;
  headerBg: string;
  headerFg: string;
  bandBg: string;
  accentBg: string;
  border: string;
  firstColFg?: string;
}

export const TABLE_DESIGN_THEMES: Record<string, TablePresetTheme> = {
  grid: {
    label: 'Table Grid',
    headerBg: 'transparent',
    headerFg: 'inherit',
    bandBg: 'transparent',
    accentBg: '#f8fafc',
    border: '1px solid #000000',
  },
  plainMinimal: {
    label: 'Plain Minimal',
    headerBg: 'transparent',
    headerFg: 'inherit',
    bandBg: '#f8fafc',
    accentBg: '#f1f5f9',
    border: '1px solid #cbd5e1',
  },
  slate: {
    label: 'Slate Grid',
    headerBg: '#1e293b',
    headerFg: '#ffffff',
    bandBg: '#f1f5f9',
    accentBg: '#e2e8f0',
    border: '1px solid #cbd5e1',
  },
  blue: {
    label: 'Accent Blue',
    headerBg: '#2563eb',
    headerFg: '#ffffff',
    bandBg: '#eff6ff',
    accentBg: '#dbeafe',
    border: '1px solid #bfdbfe',
  },
  orange: {
    label: 'Accent Orange',
    headerBg: '#ea580c',
    headerFg: '#ffffff',
    bandBg: '#fff7ed',
    accentBg: '#ffedd5',
    border: '1px solid #fed7aa',
  },
  emerald: {
    label: 'Accent Emerald',
    headerBg: '#0f766e',
    headerFg: '#ffffff',
    bandBg: '#f0fdfa',
    accentBg: '#ccfbf1',
    border: '1px solid #99f6e4',
  },
  purple: {
    label: 'Accent Indigo',
    headerBg: '#4f46e5',
    headerFg: '#ffffff',
    bandBg: '#eef2ff',
    accentBg: '#e0e7ff',
    border: '1px solid #c7d2fe',
  },
  dark: {
    label: 'Midnight Contrast',
    headerBg: '#0f172a',
    headerFg: '#f8fafc',
    bandBg: '#f8fafc',
    accentBg: '#e2e8f0',
    border: '1px solid #475569',
  },
};

export interface WordTableCreateOptions {
  themeKey?: string;
  headerRow?: boolean;
  bandedRows?: boolean;
  cellPadding?: string;
  border?: string;
}

export function createWordTableHTML(
  rows: number,
  cols: number,
  options: WordTableCreateOptions = {}
): string {
  const safeRows = Math.max(1, Math.min(50, Math.floor(rows)));
  const safeCols = Math.max(1, Math.min(20, Math.floor(cols)));
  const themeKey = options.themeKey || 'grid';
  const theme = TABLE_DESIGN_THEMES[themeKey] || TABLE_DESIGN_THEMES.grid;
  const headerRow = options.headerRow ?? true;
  const bandedRows = options.bandedRows ?? true;
  const cellPadding = options.cellPadding || '6px 10px';
  const border = options.border || theme.border;

  let html = `<table border="1" data-table-theme="${themeKey}" data-header-row="${headerRow}" data-first-column="false" data-total-row="false" data-last-column="false" data-banded-rows="${bandedRows}" data-banded-cols="false" style="width: 100%; border-collapse: collapse; table-layout: fixed;"><tbody>`;
  for (let r = 0; r < safeRows; r++) {
    html += '<tr>';
    const isHeader = headerRow && r === 0 && theme.headerBg !== 'transparent';
    const bg = isHeader ? theme.headerBg : '';
    const fg = isHeader ? theme.headerFg : '';
    const fw = headerRow && r === 0 && themeKey !== 'grid' ? 'bold' : '';
    for (let c = 0; c < safeCols; c++) {
      const styleParts = [
        `border: ${border}`,
        `padding: ${cellPadding}`,
        'vertical-align: top',
      ];
      if (bg) styleParts.push(`background-color: ${bg}`);
      if (fg && fg !== 'inherit') styleParts.push(`color: ${fg}`);
      if (fw) styleParts.push(`font-weight: ${fw}`);
      html += `<td style="${styleParts.join('; ')};"><br></td>`;
    }
    html += '</tr>';
  }
  html += '</tbody></table><p><br></p>';
  return html;
}

export function focusInsertedTableFirstCell(root?: Element | null): boolean {
  if (typeof document === 'undefined') return false;
  const scope = root || document;
  const tables = Array.from(scope.querySelectorAll('.prodoc-editor table, table')) as HTMLTableElement[];
  const lastTable = tables[tables.length - 1];
  const sel = window.getSelection();
  if (sel && sel.rangeCount > 0) {
    const anchorEl = sel.anchorNode instanceof Element ? sel.anchorNode : sel.anchorNode?.parentElement;
    const nearbyTable =
      (anchorEl?.previousElementSibling?.tagName === 'TABLE' ? (anchorEl.previousElementSibling as HTMLTableElement) : null) ||
      (anchorEl?.closest('table') as HTMLTableElement | null) ||
      lastTable;
    const firstCell = nearbyTable?.querySelector('td, th') as HTMLTableCellElement | null;
    if (firstCell) {
      focusTableCellLikeWord(firstCell, false);
      return true;
    }
  }
  return false;
}

export function readTableDesignState(table: HTMLTableElement): {
  options: TableDesignOptionsState;
  themeKey: string;
} {
  const themeKey = table.getAttribute('data-table-theme') || 'grid';
  const readFlag = (attr: string, fallback: boolean): boolean => {
    const val = table.getAttribute(attr);
    if (val === 'true') return true;
    if (val === 'false') return false;
    return fallback;
  };
  return {
    themeKey,
    options: {
      headerRow: readFlag('data-header-row', true),
      firstColumn: readFlag('data-first-column', false),
      totalRow: readFlag('data-total-row', false),
      lastColumn: readFlag('data-last-column', false),
      bandedRows: readFlag('data-banded-rows', true),
      bandedCols: readFlag('data-banded-cols', false),
    },
  };
}

export function applyTableDesignOptions(
  table: HTMLTableElement,
  options: TableDesignOptionsState,
  themeKey: string = 'slate',
  config?: { preserveCustomBorders?: boolean }
): void {
  const preserveCustomBorders = config?.preserveCustomBorders ?? true;
  const theme = TABLE_DESIGN_THEMES[themeKey] || TABLE_DESIGN_THEMES.slate;
  table.setAttribute('data-table-theme', themeKey);
  table.setAttribute('data-header-row', String(options.headerRow));
  table.setAttribute('data-first-column', String(options.firstColumn));
  table.setAttribute('data-total-row', String(options.totalRow));
  table.setAttribute('data-last-column', String(options.lastColumn));
  table.setAttribute('data-banded-rows', String(options.bandedRows));
  table.setAttribute('data-banded-cols', String(options.bandedCols));
  table.style.borderCollapse = 'collapse';

  const grid = buildTableGrid(table);
  const rowCount = grid.rows.length;
  const colCount = grid.colCount;

  for (let r = 0; r < rowCount; r++) {
    for (let c = 0; c < colCount; c++) {
      const slot = grid.matrix[r][c];
      if (!slot || !slot.isOrigin) continue;
      const cell = slot.cell;
      const isHeader = options.headerRow && r === 0;
      const isTotal = options.totalRow && rowCount > 1 && r === rowCount - 1;
      const isFirstCol = options.firstColumn && c === 0;
      const isLastCol = options.lastColumn && colCount > 1 && c + slot.colSpan >= colCount;
      const manualShading = cell.getAttribute('data-cell-shading');
      const hasCustomBorder = preserveCustomBorders && cell.getAttribute('data-custom-border') === 'true';

      if (!preserveCustomBorders) {
        cell.removeAttribute('data-custom-border');
      }

      if (!hasCustomBorder) {
        cell.style.border = theme.border;
        cell.style.borderTop = '';
        cell.style.borderBottom = '';
      }
      cell.style.backgroundColor = '';
      cell.style.color = '';
      cell.style.fontWeight = 'normal';

      if (isHeader) {
        cell.style.backgroundColor = manualShading || theme.headerBg;
        cell.style.color = manualShading ? '' : theme.headerFg;
        cell.style.fontWeight = 'bold';
      } else if (isTotal) {
        cell.style.fontWeight = 'bold';
        if (!hasCustomBorder) {
          cell.style.borderTop = '2px double #475569';
          cell.style.borderBottom = '2px solid #475569';
        }
        cell.style.backgroundColor = manualShading || theme.accentBg;
      } else {
        const bodyRowIndex = options.headerRow ? r - 1 : r;
        const rowBanded = options.bandedRows && bodyRowIndex % 2 === 1;
        const colBanded = options.bandedCols && c % 2 === 1;
        if (manualShading) {
          cell.style.backgroundColor = manualShading;
        } else if (rowBanded || colBanded) {
          cell.style.backgroundColor = theme.bandBg;
        }
        if (isFirstCol || isLastCol) {
          cell.style.fontWeight = 'bold';
          if (!manualShading && theme.accentBg && themeKey !== 'grid') {
            cell.style.backgroundColor = theme.accentBg;
          }
        }
      }
    }
  }
}

export type BorderPresetMode =
  | 'all'
  | 'outside'
  | 'inside'
  | 'insideH'
  | 'insideV'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'topBottom'
  | 'diagDown'
  | 'diagUp'
  | 'none';

export function applyTableBorders(
  table: HTMLTableElement,
  mode: BorderPresetMode,
  borderSpec: string,
  targetCells?: HTMLTableCellElement[]
): void {
  const grid = buildTableGrid(table);
  if (grid.rows.length === 0 || grid.colCount === 0) return;

  const selected = targetCells && targetCells.length > 0 ? targetCells : getSelectedTableCells(table);
  const useSelection = selected.length > 1;
  const selectedSet = new Set(selected);

  let minR = 0;
  let maxR = grid.rows.length - 1;
  let minC = 0;
  let maxC = grid.colCount - 1;

  if (useSelection) {
    minR = Infinity;
    maxR = -1;
    minC = Infinity;
    maxC = -1;
    selected.forEach((cell) => {
      const pos = getCellGridPosition(table, cell);
      if (!pos) return;
      minR = Math.min(minR, pos.rowIndex);
      maxR = Math.max(maxR, pos.rowIndex + pos.rowSpan - 1);
      minC = Math.min(minC, pos.colIndex);
      maxC = Math.max(maxC, pos.colIndex + pos.colSpan - 1);
    });
  } else if (selected.length === 1 && (mode === 'top' || mode === 'bottom' || mode === 'left' || mode === 'right' || mode === 'diagDown' || mode === 'diagUp')) {
    const pos = getCellGridPosition(table, selected[0]);
    if (pos) {
      minR = pos.rowIndex;
      maxR = pos.rowIndex + pos.rowSpan - 1;
      minC = pos.colIndex;
      maxC = pos.colIndex + pos.colSpan - 1;
    }
  }

  const visited = new Set<HTMLTableCellElement>();
  const colorMatch = borderSpec.match(/#[0-9a-f]{3,6}|rgba?\([^)]+\)/i);
  const strokeColor = colorMatch ? colorMatch[0] : '#334155';

  for (let r = minR; r <= maxR && r < grid.rows.length; r++) {
    for (let c = minC; c <= maxC && c < grid.colCount; c++) {
      const slot = grid.matrix[r][c];
      if (!slot || !slot.isOrigin) continue;
      if (useSelection && !selectedSet.has(slot.cell)) continue;
      if (visited.has(slot.cell)) continue;
      visited.add(slot.cell);

      const cell = slot.cell;
      cell.setAttribute('data-custom-border', 'true');
      const cellTop = r === minR;
      const cellBottom = r + slot.rowSpan - 1 >= maxR;
      const cellLeft = c === minC;
      const cellRight = c + slot.colSpan - 1 >= maxC;

      if (mode === 'none') {
        cell.style.border = 'none';
        cell.style.borderTop = 'none';
        cell.style.borderRight = 'none';
        cell.style.borderBottom = 'none';
        cell.style.borderLeft = 'none';
        cell.style.backgroundImage = '';
      } else if (mode === 'all') {
        cell.style.border = borderSpec;
      } else if (mode === 'outside') {
        if (cellTop) cell.style.borderTop = borderSpec;
        if (cellBottom) cell.style.borderBottom = borderSpec;
        if (cellLeft) cell.style.borderLeft = borderSpec;
        if (cellRight) cell.style.borderRight = borderSpec;
      } else if (mode === 'inside') {
        if (!cellTop) cell.style.borderTop = borderSpec;
        if (!cellBottom) cell.style.borderBottom = borderSpec;
        if (!cellLeft) cell.style.borderLeft = borderSpec;
        if (!cellRight) cell.style.borderRight = borderSpec;
      } else if (mode === 'insideH') {
        if (!cellTop) cell.style.borderTop = borderSpec;
        if (!cellBottom) cell.style.borderBottom = borderSpec;
      } else if (mode === 'insideV') {
        if (!cellLeft) cell.style.borderLeft = borderSpec;
        if (!cellRight) cell.style.borderRight = borderSpec;
      } else if (mode === 'top') {
        if (cellTop || (!useSelection && selected.length === 1)) cell.style.borderTop = borderSpec;
      } else if (mode === 'bottom') {
        if (cellBottom || (!useSelection && selected.length === 1)) cell.style.borderBottom = borderSpec;
      } else if (mode === 'left') {
        if (cellLeft || (!useSelection && selected.length === 1)) cell.style.borderLeft = borderSpec;
      } else if (mode === 'right') {
        if (cellRight || (!useSelection && selected.length === 1)) cell.style.borderRight = borderSpec;
      } else if (mode === 'topBottom') {
        if (cellTop) cell.style.borderTop = borderSpec;
        if (cellBottom) cell.style.borderBottom = borderSpec;
      } else if (mode === 'diagDown') {
        const svg = encodeURIComponent(
          `<svg xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none' viewBox='0 0 100 100'><line x1='0' y1='0' x2='100' y2='100' stroke='${strokeColor}' stroke-width='2'/></svg>`
        );
        cell.style.backgroundImage = `url("data:image/svg+xml,${svg}")`;
        cell.style.backgroundRepeat = 'no-repeat';
        cell.style.backgroundSize = '100% 100%';
      } else if (mode === 'diagUp') {
        const svg = encodeURIComponent(
          `<svg xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none' viewBox='0 0 100 100'><line x1='0' y1='100' x2='100' y2='0' stroke='${strokeColor}' stroke-width='2'/></svg>`
        );
        cell.style.backgroundImage = `url("data:image/svg+xml,${svg}")`;
        cell.style.backgroundRepeat = 'no-repeat';
        cell.style.backgroundSize = '100% 100%';
      }
    }
  }
}

/**
 * Split a cell into arbitrary rows x cols preserving rectangular table geometry.
 */
export function splitTableCellCustom(
  table: HTMLTableElement,
  cell: HTMLTableCellElement,
  targetCols: number,
  targetRows: number,
  mergeBeforeSplit = false
): boolean {
  const anchorCell = cell;
  if (mergeBeforeSplit && getSelectedTableCells(table).length > 1) {
    mergeTableCells(table, anchorCell);
  }

  const cols = Math.max(1, Math.min(10, Math.floor(targetCols)));
  const rows = Math.max(1, Math.min(10, Math.floor(targetRows)));
  if (cols === 1 && rows === 1) return false;

  // Step 1: Split columns cleanly
  if (cols > 1) {
    const pos = getCellGridPosition(table, anchorCell);
    if (!pos) return false;
    if (pos.colSpan >= cols) {
      const baseSpan = Math.floor(pos.colSpan / cols);
      let rem = pos.colSpan % cols;
      anchorCell.colSpan = baseSpan + (rem > 0 ? 1 : 0);
      if (rem > 0) rem--;
      let insertAfter: HTMLTableCellElement = anchorCell;
      for (let i = 1; i < cols; i++) {
        const nc = document.createElement(anchorCell.tagName.toLowerCase()) as HTMLTableCellElement;
        copyTemplateCellStyle(anchorCell, nc);
        nc.colSpan = baseSpan + (rem > 0 ? 1 : 0);
        if (rem > 0) rem--;
        if (pos.rowSpan > 1) nc.rowSpan = pos.rowSpan;
        nc.style.width = '';
        nc.innerHTML = '<br>';
        insertAfter.parentNode?.insertBefore(nc, insertAfter.nextSibling);
        insertAfter = nc;
      }
    } else {
      const extraColsNeeded = cols - pos.colSpan;
      const grid = buildTableGrid(table);
      for (let r = 0; r < grid.rows.length; r++) {
        if (r === pos.rowIndex) continue;
        const slot = grid.matrix[r][pos.colIndex];
        if (slot && slot.originRow === r) {
          slot.cell.colSpan = (slot.cell.colSpan || 1) + extraColsNeeded;
        }
      }
      anchorCell.colSpan = 1;
      let insertAfter: HTMLTableCellElement = anchorCell;
      for (let i = 1; i < cols; i++) {
        const nc = document.createElement(anchorCell.tagName.toLowerCase()) as HTMLTableCellElement;
        copyTemplateCellStyle(anchorCell, nc);
        if (pos.rowSpan > 1) nc.rowSpan = pos.rowSpan;
        nc.style.width = '';
        nc.innerHTML = '<br>';
        insertAfter.parentNode?.insertBefore(nc, insertAfter.nextSibling);
        insertAfter = nc;
      }
    }
  }

  // Step 2: Split rows across all resulting horizontal cells in that block
  if (rows > 1) {
    const pos = getCellGridPosition(table, anchorCell);
    if (!pos) return false;
    const grid = buildTableGrid(table);
    const parentRow = anchorCell.closest('tr') as HTMLTableRowElement | null;
    if (!parentRow || !parentRow.parentElement) return false;

    // Gather all sibling cells created horizontally during col split
    const splitRowCells: HTMLTableCellElement[] = [];
    for (let c = pos.colIndex; c < pos.colIndex + cols && c < grid.colCount; c++) {
      const s = grid.matrix[pos.rowIndex][c];
      if (s && s.isOrigin && !splitRowCells.includes(s.cell)) {
        splitRowCells.push(s.cell);
      }
    }

    if (pos.rowSpan >= rows) {
      // Distribute existing rowSpan across rows in the table
      const baseRS = Math.floor(pos.rowSpan / rows);
      let remRS = pos.rowSpan % rows;
      const firstRS = baseRS + (remRS > 0 ? 1 : 0);
      if (remRS > 0) remRS--;
      splitRowCells.forEach((sc) => {
        sc.rowSpan = firstRS;
      });
      let cursorRowOffset = firstRS;
      for (let rStep = 1; rStep < rows; rStep++) {
        const spanForStep = baseRS + (remRS > 0 ? 1 : 0);
        if (remRS > 0) remRS--;
        const targetRow = grid.rows[pos.rowIndex + cursorRowOffset];
        if (targetRow) {
          let beforeNode: HTMLTableCellElement | null = null;
          for (let c = pos.colIndex + cols; c < grid.colCount; c++) {
            const s = grid.matrix[pos.rowIndex + cursorRowOffset][c];
            if (s && s.isOrigin && s.cell.parentElement === targetRow) {
              beforeNode = s.cell;
              break;
            }
          }
          splitRowCells.forEach((sc) => {
            const nc = document.createElement(targetRow.parentElement?.tagName === 'THEAD' ? 'th' : 'td') as HTMLTableCellElement;
            copyTemplateCellStyle(sc, nc);
            if (sc.colSpan > 1) nc.colSpan = sc.colSpan;
            if (spanForStep > 1) nc.rowSpan = spanForStep;
            nc.innerHTML = '<br>';
            targetRow.insertBefore(nc, beforeNode);
          });
        }
        cursorRowOffset += spanForStep;
      }
    } else {
      // Insert new physical rows directly below parentRow and increase rowSpan of non-split cells in parentRow
      const extraRows = rows - pos.rowSpan;
      for (let c = 0; c < grid.colCount; c++) {
        if (c >= pos.colIndex && c < pos.colIndex + cols) continue;
        const slot = grid.matrix[pos.rowIndex][c];
        if (slot) {
          slot.cell.rowSpan = (slot.cell.rowSpan || 1) + extraRows;
          c += slot.colSpan - 1;
        }
      }
      splitRowCells.forEach((sc) => {
        sc.rowSpan = 1;
      });
      let insertAfterRow: HTMLTableRowElement = parentRow;
      for (let rStep = 1; rStep < rows; rStep++) {
        const newTr = document.createElement('tr');
        splitRowCells.forEach((sc) => {
          const nc = document.createElement('td') as HTMLTableCellElement;
          copyTemplateCellStyle(sc, nc);
          if (sc.colSpan > 1) nc.colSpan = sc.colSpan;
          nc.innerHTML = '<br>';
          newTr.appendChild(nc);
        });
        insertAfterRow.parentElement?.insertBefore(newTr, insertAfterRow.nextSibling);
        insertAfterRow = newTr;
      }
    }
  }

  clearSelectedCellHighlights(table);
  focusTableCellLikeWord(anchorCell, false);
  return true;
}

/**
 * MS Word Split Table: splits table immediately above `row`, clamping crossing rowSpans
 * and removing transient pagination attributes.
 */
export function splitTableAtRow(
  table: HTMLTableElement,
  row: HTMLTableRowElement
): HTMLTableElement | null {
  const grid = buildTableGrid(table);
  const rowIndex = grid.rows.indexOf(row);
  if (rowIndex <= 0) return null;

  // Clamp any rowSpans from rows < rowIndex that extend into >= rowIndex
  const seenSpanners = new Set<HTMLTableCellElement>();
  for (let r = 0; r < rowIndex; r++) {
    for (let c = 0; c < grid.colCount; c++) {
      const slot = grid.matrix[r][c];
      if (!slot || seenSpanners.has(slot.cell)) continue;
      if (slot.originRow + slot.rowSpan > rowIndex) {
        seenSpanners.add(slot.cell);
        const keepRows = Math.max(1, rowIndex - slot.originRow);
        const moveRows = Math.max(1, slot.originRow + slot.rowSpan - rowIndex);
        slot.cell.rowSpan = keepRows;

        // Materialize replacement cell at rowIndex in original column order
        let beforeNode: HTMLTableCellElement | null = null;
        for (let k = slot.originCol + slot.colSpan; k < grid.colCount; k++) {
          const nextSlot = grid.matrix[rowIndex][k];
          if (nextSlot && nextSlot.isOrigin && nextSlot.cell.parentElement === row) {
            beforeNode = nextSlot.cell;
            break;
          }
        }
        const replacement = document.createElement(slot.cell.tagName.toLowerCase()) as HTMLTableCellElement;
        copyTemplateCellStyle(slot.cell, replacement);
        if (slot.colSpan > 1) replacement.colSpan = slot.colSpan;
        if (moveRows > 1) replacement.rowSpan = moveRows;
        replacement.innerHTML = '<br>';
        row.insertBefore(replacement, beforeNode);
      }
    }
  }

  const newTable = table.cloneNode(false) as HTMLTableElement;
  newTable.removeAttribute('id');
  newTable.removeAttribute('data-split-bottom');
  newTable.removeAttribute('data-continuation');

  const newBody = document.createElement('tbody');
  const allRows = Array.from(table.rows);
  for (let i = rowIndex; i < allRows.length; i++) {
    const movingRow = allRows[i];
    // Convert any <th> in moved data section if parent wasn't thead? Keep existing tag unless needed.
    newBody.appendChild(movingRow);
  }
  newTable.appendChild(newBody);

  const spacer = document.createElement('p');
  spacer.innerHTML = '<br>';
  table.parentNode?.insertBefore(spacer, table.nextSibling);
  table.parentNode?.insertBefore(newTable, spacer.nextSibling);

  clearSelectedCellHighlights(table);
  clearSelectedCellHighlights(newTable);
  const firstCell = newTable.querySelector('td, th') as HTMLTableCellElement | null;
  if (firstCell) focusTableCellLikeWord(firstCell, false);
  return newTable;
}

/**
 * MS Word Delete Cells dialog action: shiftLeft, shiftUp, entire row, or entire column.
 */
export function deleteTableCellsWithShift(
  table: HTMLTableElement,
  refCell: HTMLTableCellElement,
  mode: 'shiftLeft' | 'shiftUp' | 'row' | 'col'
): { tableRemoved: boolean } {
  if (mode === 'row') return deleteTableRow(table, refCell);
  if (mode === 'col') return deleteTableColumn(table, refCell);

  const selected = getSelectedTableCells(table);
  const targets = selected.length > 0 ? selected : [refCell];

  if (mode === 'shiftLeft') {
    const byRow = new Map<HTMLTableRowElement, HTMLTableCellElement[]>();
    targets.forEach((cell) => {
      const tr = cell.closest('tr') as HTMLTableRowElement | null;
      if (!tr) return;
      const list = byRow.get(tr) || [];
      list.push(cell);
      byRow.set(tr, list);
    });

    byRow.forEach((cells, tr) => {
      const template = cells[cells.length - 1];
      const totalSpanRemoved = cells.reduce((acc, c) => acc + (c.colSpan || 1), 0);
      if (cells.length >= tr.cells.length) {
        tr.remove();
        return;
      }
      cells.forEach((c) => c.remove());
      for (let i = 0; i < totalSpanRemoved; i++) {
        const blank = document.createElement(template.tagName.toLowerCase()) as HTMLTableCellElement;
        copyTemplateCellStyle(template, blank);
        blank.innerHTML = '<br>';
        tr.appendChild(blank);
      }
    });

    if (table.rows.length === 0) {
      const editorEl = table.closest('.prodoc-editor');
      table.remove();
      ensureEditorHasBlock(editorEl);
      return { tableRemoved: true };
    }
    clearSelectedCellHighlights(table);
    const first = table.querySelector('td, th') as HTMLTableCellElement | null;
    if (first) focusTableCellLikeWord(first, false);
    return { tableRemoved: false };
  }

  // shiftUp: shift cell contents upward within the affected logical columns
  const grid = buildTableGrid(table);
  const affectedCols = new Set<number>();
  const colMinRow = new Map<number, number>();
  const colDeleteCount = new Map<number, number>();

  targets.forEach((cell) => {
    const pos = getCellGridPosition(table, cell);
    if (!pos) return;
    for (let dc = 0; dc < pos.colSpan; dc++) {
      const colIdx = pos.colIndex + dc;
      affectedCols.add(colIdx);
      const prevMin = colMinRow.get(colIdx);
      colMinRow.set(colIdx, prevMin === undefined ? pos.rowIndex : Math.min(prevMin, pos.rowIndex));
      colDeleteCount.set(colIdx, (colDeleteCount.get(colIdx) || 0) + pos.rowSpan);
    }
  });

  affectedCols.forEach((colIdx) => {
    const startRow = colMinRow.get(colIdx) ?? 0;
    const shiftBy = Math.max(1, colDeleteCount.get(colIdx) ?? 1);
    for (let r = startRow; r < grid.rows.length; r++) {
      const destSlot = grid.matrix[r][colIdx];
      if (!destSlot || !destSlot.isOrigin) continue;
      const srcRow = r + shiftBy;
      const srcSlot = srcRow < grid.rows.length ? grid.matrix[srcRow][colIdx] : null;
      if (srcSlot && srcSlot.isOrigin) {
        destSlot.cell.innerHTML = srcSlot.cell.innerHTML || '<br>';
      } else {
        destSlot.cell.innerHTML = '<br>';
      }
    }
  });

  clearSelectedCellHighlights(table);
  focusTableCellLikeWord(refCell, false);
  return { tableRemoved: false };
}

/**
 * MS Word Convert Table to Text: replaces table cleanly with paragraph blocks.
 */
export function convertTableToText(
  table: HTMLTableElement,
  separator: 'paragraph' | 'tabs' | 'commas' | string
): boolean {
  const parent = table.parentNode;
  if (!parent) return false;
  const doc = table.ownerDocument || document;
  const fragment = doc.createDocumentFragment();
  let firstParagraph: HTMLParagraphElement | null = null;

  const sepText =
    separator === 'tabs'
      ? '\t'
      : separator === 'commas'
      ? ', '
      : separator === 'paragraph'
      ? ''
      : separator;

  Array.from(table.rows).forEach((row) => {
    if (separator === 'paragraph') {
      Array.from(row.cells).forEach((cell) => {
        const p = doc.createElement('p');
        const txt = (cell.textContent || '').trim();
        p.textContent = txt || '';
        if (!txt) p.innerHTML = '<br>';
        if (!firstParagraph) firstParagraph = p;
        fragment.appendChild(p);
      });
    } else {
      const p = doc.createElement('p');
      const parts = Array.from(row.cells).map((c) => (c.textContent || '').replace(/\s+/g, ' ').trim());
      const line = parts.join(sepText);
      if (line) p.textContent = line;
      else p.innerHTML = '<br>';
      if (!firstParagraph) firstParagraph = p;
      fragment.appendChild(p);
    }
  });

  if (!firstParagraph) {
    const p = doc.createElement('p');
    p.innerHTML = '<br>';
    firstParagraph = p;
    fragment.appendChild(p);
  }

  parent.replaceChild(fragment, table);
  if (firstParagraph) {
    const sel = window.getSelection();
    if (sel) {
      const r = doc.createRange();
      r.setStart(firstParagraph, 0);
      r.collapse(true);
      sel.removeAllRanges();
      sel.addRange(r);
    }
  }
  return true;
}

export interface TableSortCriterion {
  colIndex: number;
  type: 'auto' | 'text' | 'number' | 'date';
  direction: 'asc' | 'desc';
}

function parseSortableNumber(raw: string): number | null {
  const cleaned = raw.replace(/[$,\s%]/g, '').replace(/^\((.+)\)$/, '-$1');
  if (!cleaned || !/^[-+]?\d*\.?\d+$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

function parseSortableDate(raw: string): number | null {
  if (!raw || /^\d+$/.test(raw.trim())) return null;
  if (!/[/-]|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/i.test(raw)) return null;
  const ms = Date.parse(raw);
  return Number.isFinite(ms) ? ms : null;
}

/**
 * Multi-column logical-grid table sort (handles colSpan + <thead> + date/number/text/auto).
 */
export function sortTableRows(
  table: HTMLTableElement,
  criteria: TableSortCriterion[],
  excludeHeader: boolean = true
): boolean {
  const grid = buildTableGrid(table);
  if (grid.rows.length <= 1) return false;

  const hasExplicitThead = !!table.tHead && table.tHead.rows.length > 0;
  const theadCount = hasExplicitThead ? table.tHead!.rows.length : 0;
  const startSortIdx = excludeHeader ? Math.max(1, theadCount) : theadCount;
  if (startSortIdx >= grid.rows.length) return false;

  const indexedRows = grid.rows.slice(startSortIdx).map((row, offset) => ({
    row,
    slots: grid.matrix[startSortIdx + offset],
  }));

  const activeCriteria = criteria.length > 0 ? criteria : [{ colIndex: 0, type: 'auto' as const, direction: 'asc' as const }];

  indexedRows.sort((a, b) => {
    for (const crit of activeCriteria) {
      const cellA = a.slots[crit.colIndex]?.cell;
      const cellB = b.slots[crit.colIndex]?.cell;
      const textA = (cellA?.textContent || '').trim();
      const textB = (cellB?.textContent || '').trim();
      const dir = crit.direction === 'desc' ? -1 : 1;

      if (crit.type === 'number' || crit.type === 'auto') {
        const numA = parseSortableNumber(textA);
        const numB = parseSortableNumber(textB);
        if (numA !== null && numB !== null) {
          if (numA !== numB) return (numA - numB) * dir;
          continue;
        }
      }

      if (crit.type === 'date' || crit.type === 'auto') {
        const dateA = parseSortableDate(textA);
        const dateB = parseSortableDate(textB);
        if (dateA !== null && dateB !== null) {
          if (dateA !== dateB) return (dateA - dateB) * dir;
          continue;
        }
      }

      const cmp = textA.localeCompare(textB, undefined, { numeric: true, sensitivity: 'base' });
      if (cmp !== 0) return cmp * dir;
    }
    return 0;
  });

  const parent = indexedRows[0]?.row.parentNode || getOrCreateTBody(table);
  indexedRows.forEach(({ row }) => row.remove());
  indexedRows.forEach(({ row }) => parent.appendChild(row));
  return true;
}

export function applyTableCellMargins(
  table: HTMLTableElement,
  margins: { top: number; bottom: number; left: number; right: number },
  cellSpacingPx?: number
): void {
  const cells = Array.from(table.querySelectorAll('td, th')) as HTMLTableCellElement[];
  cells.forEach((cell) => {
    cell.style.padding = '';
    cell.style.paddingTop = `${Math.max(0, margins.top)}px`;
    cell.style.paddingBottom = `${Math.max(0, margins.bottom)}px`;
    cell.style.paddingLeft = `${Math.max(0, margins.left)}px`;
    cell.style.paddingRight = `${Math.max(0, margins.right)}px`;
  });
  if (typeof cellSpacingPx === 'number') {
    if (cellSpacingPx > 0) {
      table.style.borderCollapse = 'separate';
      table.style.borderSpacing = `${cellSpacingPx}px`;
    } else {
      table.style.borderCollapse = 'collapse';
      table.style.borderSpacing = '';
    }
  }
}

export function cycleTableTextDirection(cells: HTMLTableCellElement[]): 'horizontal-tb' | 'vertical-rl' | 'vertical-lr' {
  const first = cells[0];
  const current = first?.style.writingMode || 'horizontal-tb';
  const next: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr' =
    current === 'horizontal-tb' || !current
      ? 'vertical-rl'
      : current === 'vertical-rl'
      ? 'vertical-lr'
      : 'horizontal-tb';

  cells.forEach((cell) => {
    cell.style.transform = '';
    if (next === 'horizontal-tb') {
      cell.style.writingMode = '';
      cell.style.textOrientation = '';
    } else {
      cell.style.writingMode = next;
      cell.style.textOrientation = 'mixed';
    }
  });
  return next;
}

export function toggleRepeatHeaderRow(table: HTMLTableElement, force?: boolean): boolean {
  const current = table.getAttribute('data-repeat-header') === 'true';
  const next = typeof force === 'boolean' ? force : !current;
  if (next) {
    table.setAttribute('data-repeat-header', 'true');
  } else {
    table.removeAttribute('data-repeat-header');
  }
  return next;
}

export function formatFormulaNumber(val: number, numberFormat: string): string {
  if (!Number.isFinite(val)) return '0';
  switch (numberFormat) {
    case '%':
      return `${(val * 100).toFixed(2)}%`;
    case '$':
      return `$${val.toFixed(2)}`;
    case '0.00':
      return val.toFixed(2);
    case '0':
      return String(Math.round(val));
    default:
      return String(Number(val.toFixed(4)));
  }
}

function collectPositionalValues(
  table: HTMLTableElement,
  targetRow: number,
  targetCol: number,
  direction: 'ABOVE' | 'BELOW' | 'LEFT' | 'RIGHT'
): number[] {
  const grid = buildTableGrid(table);
  const seen = new Set<HTMLTableCellElement>();
  const nums: number[] = [];

  const pushCell = (r: number, c: number) => {
    const slot = grid.matrix[r]?.[c];
    if (!slot || seen.has(slot.cell)) return;
    seen.add(slot.cell);
    const raw = (slot.cell.textContent || '').trim();
    const num = parseSortableNumber(raw);
    if (num !== null) nums.push(num);
  };

  if (direction === 'ABOVE') {
    for (let r = targetRow - 1; r >= 0; r--) pushCell(r, targetCol);
  } else if (direction === 'BELOW') {
    for (let r = targetRow + 1; r < grid.rows.length; r++) pushCell(r, targetCol);
  } else if (direction === 'LEFT') {
    for (let c = targetCol - 1; c >= 0; c--) pushCell(targetRow, c);
  } else if (direction === 'RIGHT') {
    for (let c = targetCol + 1; c < grid.colCount; c++) pushCell(targetRow, c);
  }
  return nums;
}

/**
 * Evaluates MS Word positional formulas (`=SUM(ABOVE)`, `=AVERAGE(LEFT)`, etc.)
 * without requiring spreadsheet coordinates. Returns `null` if formula is not purely positional.
 */
export function evaluateWordPositionalFormula(
  table: HTMLTableElement,
  targetRow: number,
  targetCol: number,
  formulaStr: string,
  numberFormat: string = ''
): { numericValue: number; formatted: string } | null {
  const match = formulaStr.trim().match(/^=?\s*(SUM|AVERAGE|COUNT|MAX|MIN|PRODUCT)\s*\(\s*(ABOVE|BELOW|LEFT|RIGHT)\s*\)\s*$/i);
  if (!match) return null;

  const fn = match[1].toUpperCase();
  const dir = match[2].toUpperCase() as 'ABOVE' | 'BELOW' | 'LEFT' | 'RIGHT';
  const vals = collectPositionalValues(table, targetRow, targetCol, dir);

  let result = 0;
  if (fn === 'SUM') {
    result = vals.reduce((a, b) => a + b, 0);
  } else if (fn === 'AVERAGE') {
    result = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  } else if (fn === 'COUNT') {
    result = vals.length;
  } else if (fn === 'MAX') {
    result = vals.length > 0 ? Math.max(...vals) : 0;
  } else if (fn === 'MIN') {
    result = vals.length > 0 ? Math.min(...vals) : 0;
  } else if (fn === 'PRODUCT') {
    result = vals.length > 0 ? vals.reduce((a, b) => a * b, 1) : 0;
  }

  return {
    numericValue: result,
    formatted: formatFormulaNumber(result, numberFormat),
  };
}

export function suggestWordPositionalFormula(
  table: HTMLTableElement,
  cell: HTMLTableCellElement
): string {
  const pos = getCellGridPosition(table, cell);
  if (!pos) return '=SUM(ABOVE)';
  const above = collectPositionalValues(table, pos.rowIndex, pos.colIndex, 'ABOVE');
  if (above.length > 0) return '=SUM(ABOVE)';
  const left = collectPositionalValues(table, pos.rowIndex, pos.colIndex, 'LEFT');
  if (left.length > 0) return '=SUM(LEFT)';
  return '=SUM(ABOVE)';
}

/**
 * Recalculates all cells marked with `data-formula` inside `table` (MS Word F9 behavior).
 */
export function recalculateTableFormulas(table: HTMLTableElement): number {
  const formulaCells = Array.from(table.querySelectorAll('td[data-formula], th[data-formula]')) as HTMLTableCellElement[];
  let updated = 0;
  formulaCells.forEach((cell) => {
    const formula = cell.getAttribute('data-formula');
    if (!formula) return;
    const format = cell.getAttribute('data-formula-format') || '';
    const pos = getCellGridPosition(table, cell);
    if (!pos) return;

    const positional = evaluateWordPositionalFormula(table, pos.rowIndex, pos.colIndex, formula, format);
    if (positional) {
      cell.textContent = positional.formatted;
      cell.setAttribute('data-formula-result', positional.formatted);
      updated++;
    }
  });
  return updated;
}

/**
 * Draw Table helper: clicks inside a cell split it horizontally or vertically based on click geometry.
 */
export function drawTableSplitByPoint(
  table: HTMLTableElement,
  cell: HTMLTableCellElement,
  clientX: number,
  clientY: number
): boolean {
  const rect = cell.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return false;
  const dx = Math.abs(clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
  const dy = Math.abs(clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
  // If user clicked closer to top/bottom center -> horizontal line splitting cell into 2 rows
  if (dy < dx) {
    return splitTableCellCustom(table, cell, 1, 2, false);
  }
  return splitTableCellCustom(table, cell, 2, 1, false);
}

/**
 * Eraser helper: clicks near an internal cell edge merge across that edge.
 */
export function eraseTableBorderByPoint(
  table: HTMLTableElement,
  cell: HTMLTableCellElement,
  clientX: number,
  clientY: number
): boolean {
  const rect = cell.getBoundingClientRect();
  const pos = getCellGridPosition(table, cell);
  if (!pos || rect.width <= 0 || rect.height <= 0) return false;

  const distLeft = Math.abs(clientX - rect.left);
  const distRight = Math.abs(rect.right - clientX);
  const distTop = Math.abs(clientY - rect.top);
  const distBottom = Math.abs(rect.bottom - clientY);
  const minDist = Math.min(distLeft, distRight, distTop, distBottom);

  const grid = buildTableGrid(table);
  let partner: HTMLTableCellElement | null = null;

  if (minDist === distRight && pos.colIndex + pos.colSpan < grid.colCount) {
    partner = grid.matrix[pos.rowIndex][pos.colIndex + pos.colSpan]?.cell || null;
  } else if (minDist === distLeft && pos.colIndex > 0) {
    partner = grid.matrix[pos.rowIndex][pos.colIndex - 1]?.cell || null;
  } else if (minDist === distBottom && pos.rowIndex + pos.rowSpan < grid.rows.length) {
    partner = grid.matrix[pos.rowIndex + pos.rowSpan][pos.colIndex]?.cell || null;
  } else if (minDist === distTop && pos.rowIndex > 0) {
    partner = grid.matrix[pos.rowIndex - 1][pos.colIndex]?.cell || null;
  }

  if (!partner || partner === cell) {
    // Fallback to right neighbor if possible
    return mergeTableCells(table, cell);
  }

  selectTableCellsRect(table, cell, partner);
  return mergeTableCells(table, cell);
}

export function normalizeBorderColorValue(borderValue: string): string {
  if (!borderValue || borderValue.includes('none')) return 'none';
  const hexMatch = borderValue.match(/#([0-9a-f]{3,6})/i);
  if (hexMatch) {
    const raw = hexMatch[1];
    if (raw.length === 3) {
      return `#${raw[0]}${raw[0]}${raw[1]}${raw[1]}${raw[2]}${raw[2]}`.toLowerCase();
    }
    return `#${raw.toLowerCase()}`;
  }
  const rgbMatch = borderValue.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    const toHex = (n: number) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
    return `#${toHex(Number(rgbMatch[1]))}${toHex(Number(rgbMatch[2]))}${toHex(Number(rgbMatch[3]))}`;
  }
  if (borderValue.toLowerCase().includes('black')) return '#000000';
  return '#cbd5e1';
}

function escapeMatrixCellHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/\r?\n/g, '<br>');
}

function measureIntrinsicCellContentWidth(cell: HTMLTableCellElement): number {
  const text = (cell.textContent || '').replace(/\u00a0/g, ' ').trim();
  const computed = typeof window !== 'undefined' && typeof window.getComputedStyle === 'function'
    ? window.getComputedStyle(cell)
    : null;
  const parsePx = (v?: string | null) => {
    if (!v) return 0;
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : 0;
  };
  const padLeft = parsePx(cell.style.paddingLeft) || parsePx(computed?.paddingLeft) || 10;
  const padRight = parsePx(cell.style.paddingRight) || parsePx(computed?.paddingRight) || 10;
  const horizontalChrome = padLeft + padRight + 8;

  let measuredTextWidth = 0;
  if (text.length > 0 && typeof document !== 'undefined') {
    const probe = document.createElement('span');
    probe.style.position = 'fixed';
    probe.style.left = '-99999px';
    probe.style.top = '-99999px';
    probe.style.whiteSpace = 'pre';
    probe.style.visibility = 'hidden';
    if (computed?.font) {
      probe.style.font = computed.font;
    } else {
      probe.style.fontFamily = computed?.fontFamily || 'Calibri, Inter, sans-serif';
      probe.style.fontSize = computed?.fontSize || '11pt';
      probe.style.fontWeight = cell.tagName === 'TH' ? '700' : (computed?.fontWeight || '400');
    }
    probe.textContent = text;
    document.body.appendChild(probe);
    const rectWidth = probe.getBoundingClientRect().width || probe.offsetWidth || 0;
    probe.remove();
    measuredTextWidth = rectWidth > 0 ? rectWidth : text.length * 8.2;
  }

  let mediaWidth = 0;
  cell.querySelectorAll('img, math-field, svg').forEach((node) => {
    const el = node as HTMLElement;
    const w = el.getBoundingClientRect?.().width || el.offsetWidth || parsePx(el.style.width) || 0;
    if (w > mediaWidth) mediaWidth = w;
  });

  return Math.ceil(Math.max(measuredTextWidth, mediaWidth) + horizontalChrome);
}

/**
 * MS Word double-click column divider behavior:
 * Auto-fits logical column `colIndex` strictly to its widest cell content.
 */
export function autoFitTableColumnToContent(table: HTMLTableElement, colIndex: number): boolean {
  const grid = buildTableGrid(table);
  if (colIndex < 0 || colIndex >= grid.colCount) return false;

  // Snapshot non-target column widths before fixing tableLayout so sibling columns do not collapse
  for (let c = 0; c < grid.colCount; c++) {
    if (c === colIndex) continue;
    const siblingCells = getCellsInLogicalColumn(table, c);
    const rep = siblingCells.find((cl) => (cl.colSpan || 1) === 1);
    if (rep && !rep.style.width && rep.offsetWidth > 0) {
      const w = rep.offsetWidth;
      siblingCells.forEach((cl) => {
        if ((cl.colSpan || 1) === 1) {
          cl.style.width = `${w}px`;
          cl.style.minWidth = '';
        }
      });
    }
  }

  const colCells = getCellsInLogicalColumn(table, colIndex);
  const singleSpanCells = colCells.filter((c) => (c.colSpan || 1) === 1);
  const targetCells = singleSpanCells.length > 0 ? singleSpanCells : colCells;
  if (targetCells.length === 0) return false;

  let maxContentPx = 48;
  for (const cell of targetCells) {
    const w = measureIntrinsicCellContentWidth(cell);
    if (w > maxContentPx) maxContentPx = w;
  }

  const containerWidth =
    table.parentElement?.clientWidth ||
    table.offsetWidth ||
    624;
  const maxAllowedColPx = Math.max(72, containerWidth - Math.max(0, grid.colCount - 1) * 40);
  const fittedPx = Math.max(48, Math.min(maxAllowedColPx, maxContentPx));

  table.style.tableLayout = 'fixed';
  colCells.forEach((cell) => {
    if ((cell.colSpan || 1) === 1) {
      cell.style.width = `${fittedPx}px`;
      cell.style.minWidth = '';
    }
  });
  return true;
}

/**
 * Moves a table row up or down within its section (MS Word Alt+Shift+ArrowUp / ArrowDown),
 * guarding against crossing active vertical `rowSpan` regions and preserving caret focus.
 */
export function moveTableRow(
  table: HTMLTableElement,
  refCell: HTMLTableCellElement,
  direction: 'up' | 'down'
): boolean {
  const row = refCell.closest('tr') as HTMLTableRowElement | null;
  if (!row) return false;

  const grid = buildTableGrid(table);
  const rowIndex = grid.rows.indexOf(row);
  if (rowIndex === -1) return false;

  const targetIndex = direction === 'up' ? rowIndex - 1 : rowIndex + 1;
  if (targetIndex < 0 || targetIndex >= grid.rows.length) return false;

  const targetRow = grid.rows[targetIndex];
  if (!row.parentElement || row.parentElement !== targetRow.parentElement) {
    return false;
  }

  const rowHasRowSpan = grid.matrix[rowIndex]?.some((s) => s && s.rowSpan > 1);
  const targetHasRowSpan = grid.matrix[targetIndex]?.some((s) => s && s.rowSpan > 1);
  if (rowHasRowSpan || targetHasRowSpan) {
    return false;
  }

  const parent = row.parentElement;
  if (direction === 'up') {
    parent.insertBefore(row, targetRow);
  } else {
    parent.insertBefore(targetRow, row);
  }

  clearSelectedCellHighlights(table);
  focusTableCellLikeWord(refCell, false);
  return true;
}

/**
 * Returns the adjacent cell directly above or below `refCell` in the same logical column,
 * skipping repeated header rows and handling colSpan/rowSpan properly.
 */
export function getAdjacentRowCellInColumn(
  table: HTMLTableElement,
  refCell: HTMLTableCellElement,
  direction: 'up' | 'down'
): HTMLTableCellElement | null {
  const pos = getCellGridPosition(table, refCell);
  if (!pos) return null;
  const grid = buildTableGrid(table);

  let r = direction === 'down' ? pos.rowIndex + pos.rowSpan : pos.rowIndex - 1;
  while (r >= 0 && r < grid.rows.length) {
    const rowEl = grid.rows[r];
    if (rowEl.getAttribute('data-repeated-header-row') === 'true') {
      r += direction === 'down' ? 1 : -1;
      continue;
    }
    const rowSlots = grid.matrix[r];
    if (rowSlots && rowSlots.length > 0) {
      const exact = rowSlots[Math.min(pos.colIndex, rowSlots.length - 1)];
      if (exact && exact.cell !== refCell) return exact.cell;
      const fallback = rowSlots.find((s) => s && s.cell !== refCell);
      if (fallback) return fallback.cell;
    }
    r += direction === 'down' ? 1 : -1;
  }
  return null;
}

/**
 * Parses clipboard HTML `<table>` or Excel/Sheets tab-delimited text into a 2D matrix.
 * Returns `null` for plain non-tabular clipboard content so normal paragraph paste runs undisturbed.
 */
export function parseClipboardTableMatrix(htmlData: string, plainTextData: string): string[][] | null {
  if (htmlData && /<table[\s>]/i.test(htmlData) && typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(htmlData, 'text/html');
    const pastedTable = doc.querySelector('table');
    if (pastedTable) {
      const matrix = Array.from(pastedTable.rows).map((row) =>
        Array.from(row.cells).map((cell) => (cell.textContent || '').replace(/\u00a0/g, ' ').trim())
      ).filter((r) => r.length > 0);
      if (matrix.length > 0) return matrix;
    }
  }

  if (plainTextData && plainTextData.includes('\t')) {
    const trimmed = plainTextData.replace(/\r?\n$/, '');
    const lines = trimmed.split(/\r?\n/);
    const matrix = lines.map((line) => line.split('\t'));
    if (matrix.length > 0 && matrix.some((r) => r.length > 1)) {
      return matrix;
    }
  }

  return null;
}

/**
 * Pastes a 2D cell matrix starting at `startCell`, automatically adding rows/columns
 * if the pasted data exceeds the current table dimensions (MS Word / Excel parity).
 */
export function pasteMatrixIntoTable(
  table: HTMLTableElement,
  startCell: HTMLTableCellElement,
  matrix: string[][]
): boolean {
  if (matrix.length === 0) return false;
  const maxPasteCols = Math.max(...matrix.map((r) => r.length), 0);
  if (maxPasteCols === 0) return false;

  const startPos = getCellGridPosition(table, startCell);
  if (!startPos) return false;

  let grid = buildTableGrid(table);
  const neededRows = startPos.rowIndex + matrix.length;
  while (grid.rows.length < neededRows) {
    const lastRow = grid.rows[grid.rows.length - 1];
    const anchor = lastRow?.cells[0];
    if (!anchor) break;
    insertTableRow(table, anchor, 'below');
    grid = buildTableGrid(table);
  }

  const neededCols = startPos.colIndex + maxPasteCols;
  while (grid.colCount < neededCols) {
    const firstRow = grid.rows[0];
    const anchor = firstRow?.cells[firstRow.cells.length - 1];
    if (!anchor) break;
    insertTableColumn(table, anchor, 'right');
    grid = buildTableGrid(table);
  }

  clearSelectedCellHighlights(table);
  const updatedCells = new Set<HTMLTableCellElement>();
  let lastFocusedCell: HTMLTableCellElement = startCell;

  for (let r = 0; r < matrix.length; r++) {
    const targetRowIdx = startPos.rowIndex + r;
    const rowData = matrix[r];
    for (let c = 0; c < rowData.length; c++) {
      const targetColIdx = startPos.colIndex + c;
      const slot = grid.matrix[targetRowIdx]?.[targetColIdx];
      if (!slot || updatedCells.has(slot.cell)) continue;
      updatedCells.add(slot.cell);
      const val = rowData[c] ?? '';
      slot.cell.innerHTML = val.trim().length > 0 ? escapeMatrixCellHtml(val) : '<br>';
      lastFocusedCell = slot.cell;
    }
  }

  focusTableCellLikeWord(lastFocusedCell, false);
  return true;
}
