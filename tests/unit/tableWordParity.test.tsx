import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import {
  applyTableBorders,
  applyTableCellMargins,
  applyTableDesignOptions,
  autoFitTableColumnToContent,
  convertTableToText,
  createWordTableHTML,
  cycleTableTextDirection,
  deleteTableCellsWithShift,
  evaluateWordPositionalFormula,
  getAdjacentRowCellInColumn,
  moveTableRow,
  parseClipboardTableMatrix,
  pasteMatrixIntoTable,
  recalculateTableFormulas,
  selectTableCellsRect,
  sortTableRows,
  splitTableAtRow,
  splitTableCellCustom,
  toggleRepeatHeaderRow,
} from '../../utils/tableUtils';
import { TableDesignTab } from '../../components/ribbon/tabs/InsertTab/tables/tabledesign_subTab/tabledesign';
import { TableLayoutTab } from '../../components/ribbon/tabs/InsertTab/tables/tablelayout_subTab/tablelayout';
import { EditorContext } from '../../contexts/EditorContext';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { GestureProvider } from '../../contexts/GestureContext';
import { DocumentModelProvider } from '../../contexts/DocumentModelContext';

const createTable = (html: string): { root: HTMLDivElement; table: HTMLTableElement } => {
  const root = document.createElement('div');
  root.className = 'prodoc-editor';
  root.innerHTML = html;
  const table = root.querySelector('table') as HTMLTableElement;
  return { root, table };
};

describe('MS Word Table Parity Utilities', () => {
  it('createWordTableHTML creates Word-style 100% fixed table with metadata and clean cell padding', () => {
    const html = createWordTableHTML(2, 5, { themeKey: 'grid' });
    const { table } = createTable(html);
    expect(table.rows.length).toBe(2);
    expect(table.rows[0].cells.length).toBe(5);
    expect(table.style.width).toBe('100%');
    expect(table.style.tableLayout).toBe('fixed');
    expect(table.getAttribute('data-table-theme')).toBe('grid');
  });

  it('applyTableDesignOptions preserves custom data-cell-shading across option toggles', () => {
    const { table } = createTable(createWordTableHTML(3, 3, { themeKey: 'slate' }));
    const customCell = table.rows[1].cells[1];
    customCell.style.backgroundColor = '#fde047';
    customCell.setAttribute('data-cell-shading', '#fde047');

    applyTableDesignOptions(
      table,
      { headerRow: true, firstColumn: true, totalRow: false, lastColumn: false, bandedRows: true, bandedCols: false },
      'blue'
    );

    expect(customCell.style.backgroundColor).toMatch(/253,\s*224,\s*71|#fde047/i);
    expect(table.rows[2].cells[1].style.backgroundColor).toBeTruthy();
  });

  it('applyTableBorders applies outside borders strictly to outer edges of rectangular selection', () => {
    const { table } = createTable(createWordTableHTML(3, 3));
    selectTableCellsRect(table, table.rows[0].cells[0], table.rows[1].cells[1]);
    applyTableBorders(table, 'none', 'none', Array.from(table.querySelectorAll('td')));
    applyTableBorders(table, 'outside', '2px solid #dc2626');

    expect(table.rows[0].cells[0].style.borderTop).toContain('2px solid');
    expect(table.rows[0].cells[0].style.borderLeft).toContain('2px solid');
    expect(table.rows[0].cells[0].style.borderRightStyle).toBe('none');
    expect(table.rows[1].cells[1].style.borderBottom).toContain('2px solid');
    expect(table.rows[1].cells[1].style.borderRight).toContain('2px solid');
    // Unselected column stays unaffected ('none')
    expect(table.rows[0].cells[2].style.borderTopStyle).toBe('none');
  });

  it('splitTableCellCustom splits a cell into 2x2 grid preserving rectangular symmetry', () => {
    const { table } = createTable(createWordTableHTML(2, 2));
    const target = table.rows[0].cells[0];
    const ok = splitTableCellCustom(table, target, 2, 2, false);
    expect(ok).toBe(true);
    // Original 2 rows gained 1 extra row = 3 rows; original 2 cols gained 1 extra col -> row 0 has 3 cells (split cell x2 + expanded neighbor)
    expect(table.rows.length).toBe(3);
    expect(table.rows[0].cells[2].rowSpan).toBe(2);
    expect(table.rows[2].cells[0].colSpan).toBe(2);
  });

  it('splitTableAtRow clamps crossing rowSpans and removes transient split attributes', () => {
    const { root, table } = createTable(`
      <table data-split-bottom="true">
        <tbody>
          <tr><td rowspan="3">Span</td><td>R0C1</td></tr>
          <tr><td>R1C1</td></tr>
          <tr><td>R2C1</td></tr>
        </tbody>
      </table>
    `);
    const newTable = splitTableAtRow(table, table.rows[1]);
    expect(newTable).toBeTruthy();
    expect(root.querySelectorAll('table').length).toBe(2);
    expect(table.rows[0].cells[0].rowSpan).toBe(1);
    expect(newTable!.getAttribute('data-split-bottom')).toBeNull();
    expect(newTable!.rows.length).toBe(2);
    expect(newTable!.rows[0].cells.length).toBe(2);
    expect(newTable!.rows[0].cells[0].rowSpan).toBe(2);
  });

  it('deleteTableCellsWithShift shifts cells left and up cleanly', () => {
    const { table } = createTable(`
      <table><tbody>
        <tr><td>A1</td><td>B1</td><td>C1</td></tr>
        <tr><td>A2</td><td>B2</td><td>C2</td></tr>
      </tbody></table>
    `);
    deleteTableCellsWithShift(table, table.rows[0].cells[0], 'shiftLeft');
    expect(table.rows[0].cells[0].textContent).toBe('B1');
    expect(table.rows[0].cells[2].textContent).toBe('');

    deleteTableCellsWithShift(table, table.rows[0].cells[0], 'shiftUp');
    expect(table.rows[0].cells[0].textContent).toBe('A2');
    expect(table.rows[1].cells[0].textContent).toBe('');
  });

  it('convertTableToText replaces table with separated paragraphs', () => {
    const { root, table } = createTable(`
      <table><tbody>
        <tr><td>Name</td><td>Score</td></tr>
        <tr><td>Ada</td><td>99</td></tr>
      </tbody></table>
    `);
    const ok = convertTableToText(table, 'commas');
    expect(ok).toBe(true);
    expect(root.querySelector('table')).toBeNull();
    const paragraphs = Array.from(root.querySelectorAll('p')).map((p) => p.textContent);
    expect(paragraphs).toEqual(['Name, Score', 'Ada, 99']);
  });

  it('sortTableRows supports numeric, date, and multi-column sorting while keeping header row', () => {
    const { table } = createTable(`
      <table><tbody>
        <tr><th>Dept</th><th>Date</th><th>Amount</th></tr>
        <tr><td>Sales</td><td>2026-03-01</td><td>$20</td></tr>
        <tr><td>Eng</td><td>2026-01-15</td><td>$100</td></tr>
        <tr><td>Sales</td><td>2026-01-10</td><td>$50</td></tr>
      </tbody></table>
    `);

    sortTableRows(
      table,
      [
        { colIndex: 0, type: 'text', direction: 'asc' },
        { colIndex: 2, type: 'number', direction: 'desc' },
      ],
      true
    );

    const rowTexts = Array.from(table.rows).map((r) => Array.from(r.cells).map((c) => c.textContent));
    expect(rowTexts[0]).toEqual(['Dept', 'Date', 'Amount']);
    expect(rowTexts[1][0]).toBe('Eng');
    expect(rowTexts[2]).toEqual(['Sales', '2026-01-10', '$50']);
    expect(rowTexts[3]).toEqual(['Sales', '2026-03-01', '$20']);
  });

  it('evaluates and recalculates MS Word positional formulas (=SUM(ABOVE), =AVERAGE(LEFT))', () => {
    const { table } = createTable(`
      <table><tbody>
        <tr><td>10</td><td>20</td><td></td></tr>
        <tr><td>30</td><td>40</td><td data-formula="=SUM(LEFT)" data-formula-format="0">0</td></tr>
        <tr><td data-formula="=SUM(ABOVE)" data-formula-format="$">$0.00</td><td data-formula="=AVERAGE(ABOVE)" data-formula-format="0.00">0.00</td><td></td></tr>
      </tbody></table>
    `);

    const direct = evaluateWordPositionalFormula(table, 2, 0, '=SUM(ABOVE)', '$');
    expect(direct?.formatted).toBe('$40.00');

    const updated = recalculateTableFormulas(table);
    expect(updated).toBe(3);
    expect(table.rows[1].cells[2].textContent).toBe('70');
    expect(table.rows[2].cells[0].textContent).toBe('$40.00');
    expect(table.rows[2].cells[1].textContent).toBe('30.00');
  });

  it('applies cell margins, cycles text direction, and toggles repeat header row', () => {
    const { table } = createTable(createWordTableHTML(2, 2));
    applyTableCellMargins(table, { top: 10, bottom: 10, left: 14, right: 14 }, 4);
    expect(table.style.borderCollapse).toBe('separate');
    expect(table.style.borderSpacing).toBe('4px');
    expect(table.rows[0].cells[0].style.paddingLeft).toBe('14px');

    const cell = table.rows[0].cells[0];
    expect(cycleTableTextDirection([cell])).toBe('vertical-rl');
    expect(cycleTableTextDirection([cell])).toBe('vertical-lr');
    expect(cycleTableTextDirection([cell])).toBe('horizontal-tb');

    expect(toggleRepeatHeaderRow(table)).toBe(true);
    expect(table.getAttribute('data-repeat-header')).toBe('true');
    expect(toggleRepeatHeaderRow(table)).toBe(false);
    expect(table.getAttribute('data-repeat-header')).toBeNull();
  });

  it('supports double-click AutoFit column sizing, Alt+Shift row move, vertical logical navigation, and TSV/HTML paste expansion', () => {
    const { table } = createTable(`
      <table><tbody>
        <tr><td>Short</td><td>ColB</td></tr>
        <tr><td>Much longer sample header</td><td>B2</td></tr>
        <tr><td>Row3</td><td>B3</td></tr>
      </tbody></table>
    `);
    document.body.appendChild(table);

    expect(autoFitTableColumnToContent(table, 0)).toBe(true);
    expect(table.style.tableLayout).toBe('fixed');
    expect(parseFloat(table.rows[0].cells[0].style.width)).toBeGreaterThan(80);

    // Move row 2 ("Row3") up before row 1
    expect(moveTableRow(table, table.rows[2].cells[0], 'up')).toBe(true);
    expect(table.rows[1].cells[0].textContent).toBe('Row3');
    expect(getAdjacentRowCellInColumn(table, table.rows[1].cells[1], 'down')).toBe(table.rows[2].cells[1]);
    expect(getAdjacentRowCellInColumn(table, table.rows[1].cells[1], 'up')).toBe(table.rows[0].cells[1]);

    // Paste a 2x3 spreadsheet matrix starting at bottom-right cell (1,1) -> auto-expands to 3 rows, 4 cols
    const matrix = parseClipboardTableMatrix('', 'X1\tY1\tZ1\nX2\tY2\tZ2');
    expect(matrix).toEqual([['X1', 'Y1', 'Z1'], ['X2', 'Y2', 'Z2']]);
    expect(pasteMatrixIntoTable(table, table.rows[1].cells[1], matrix!)).toBe(true);
    expect(table.rows[0].cells.length).toBe(4);
    expect(table.rows[1].cells[1].textContent).toBe('X1');
    expect(table.rows[2].cells[3].textContent).toBe('Z2');
    table.remove();
  });
});

describe('TableDesignTab & TableLayoutTab MS Word Separation', () => {
  const renderWithProviders = (ui: React.ReactNode) =>
    render(
      <ThemeProvider>
        <GestureProvider>
          <EditorContext.Provider value={{ theme: 'light' } as any}>
            <DocumentModelProvider>{ui}</DocumentModelProvider>
          </EditorContext.Provider>
        </GestureProvider>
      </ThemeProvider>
    );

  it('renders MS Word Layout groups in TableLayoutTab without duplicating Table Styles', () => {
    renderWithProviders(<TableLayoutTab />);
    expect(screen.getByTitle('Table')).toBeTruthy();
    expect(screen.getByTitle('Draw')).toBeTruthy();
    expect(screen.getByTitle('Rows & Columns')).toBeTruthy();
    expect(screen.getByTitle('Merge')).toBeTruthy();
    expect(screen.getByTitle('Cell Size')).toBeTruthy();
    expect(screen.getByTitle('Alignment')).toBeTruthy();
    expect(screen.getByTitle('Data')).toBeTruthy();
    expect(screen.queryByTitle('Table Styles')).toBeNull();
    expect(screen.getByText('Draw Table')).toBeTruthy();
    expect(screen.getByText('Eraser')).toBeTruthy();
    expect(screen.getByText('Repeat Header')).toBeTruthy();
    expect(screen.getByText('Convert to Text')).toBeTruthy();
  });

  it('renders Pen Color trigger alongside Pen Style & Line Weight in TableDesignTab', () => {
    renderWithProviders(<TableDesignTab />);
    expect(screen.getByTitle('Pen Color')).toBeTruthy();
    expect(screen.getByTitle('Pen Style')).toBeTruthy();
    expect(screen.getByTitle('Line Weight')).toBeTruthy();
  });
});
