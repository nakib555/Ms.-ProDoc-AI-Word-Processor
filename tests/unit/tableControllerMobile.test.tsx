import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MobileTableController } from '../../components/EditorPage/MobileTableController';
import { TableContextMenu } from '../../components/EditorPage/TableContextMenu';
import { TableResizerOverlay } from '../../components/EditorPage/TableResizerOverlay';
import { EditorContext } from '../../contexts/EditorContext';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { DEFAULT_EXPORT_PAGE_CONFIG as DEFAULT_PAGE_CONFIG } from '../../utils/exportEngine';

const setViewportWidth = (width: number) => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width,
  });
  window.dispatchEvent(new Event('resize'));
};

const createTestTable = () => {
  const container = document.createElement('div');
  container.className = 'prodoc-page-wrapper';
  const editorEl = document.createElement('div');
  editorEl.setAttribute('contenteditable', 'true');
  editorEl.innerHTML = `
    <table>
      <thead><tr><th>Name</th><th>Role</th></tr></thead>
      <tbody>
        <tr><td>Alice</td><td>Engineer</td></tr>
        <tr><td>Bob</td><td>Designer</td></tr>
      </tbody>
    </table>
  `;
  container.appendChild(editorEl);
  document.body.appendChild(container);
  const table = editorEl.querySelector('table') as HTMLTableElement;
  return { container, editorEl, table };
};

const placeCaretInCell = (cell: HTMLTableCellElement) => {
  const sel = window.getSelection();
  if (!sel) return;
  const range = document.createRange();
  range.selectNodeContents(cell);
  sel.removeAllRanges();
  sel.addRange(range);
};

describe('Mobile Table Controller & Responsive Table Experience', () => {
  let mountedContainers: HTMLElement[] = [];

  beforeEach(() => {
    setViewportWidth(390);
    mountedContainers = [];
  });

  afterEach(() => {
    mountedContainers.forEach((el) => el.remove());
    mountedContainers = [];
    setViewportWidth(1024);
    document.body.classList.remove('is-table-resizing');
  });

  it('navigates Previous/Next cell without Tab, inserts Row/Col, and commits updates', () => {
    const { container, editorEl, table } = createTestTable();
    mountedContainers.push(container);

    const firstCell = table.rows[0].cells[0];
    placeCaretInCell(firstCell);

    const onCommitContent = vi.fn();
    render(
      <MobileTableController
        table={table}
        editorEl={editorEl}
        isResizeLocked={false}
        onToggleResizeLock={vi.fn()}
        onCommitContent={onCommitContent}
        onOpenProperties={vi.fn()}
        onOpenSplitCells={vi.fn()}
        onOpenSort={vi.fn()}
        onOpenFormula={vi.fn()}
        onTableDeleted={vi.fn()}
      />
    );

    expect(screen.getByText('R1·C1')).toBeTruthy();

    // Next Cell -> moves to R1·C2
    fireEvent.click(screen.getByLabelText('Next Cell'));
    expect(screen.getByText('R1·C2')).toBeTruthy();

    // Insert Row -> adds row cleanly
    const initialRows = table.rows.length;
    fireEvent.click(screen.getByRole('button', { name: 'Row' }));
    expect(table.rows.length).toBe(initialRows + 1);
    expect(onCommitContent).toHaveBeenCalled();

    // Insert Col -> adds column cleanly
    const initialCols = table.rows[0].cells.length;
    fireEvent.click(screen.getByRole('button', { name: 'Col' }));
    expect(table.rows[0].cells.length).toBe(initialCols + 1);
  });

  it('opens 3-tab Table Controller Bottom Sheet with Quick Select, Column Width Steppers, Cell Shading, and Delete Table', () => {
    const { container, editorEl, table } = createTestTable();
    mountedContainers.push(container);
    const aliceCell = table.rows[1].cells[0];
    placeCaretInCell(aliceCell);

    const onToggleResizeLock = vi.fn();
    const onCommitContent = vi.fn();
    const onTableDeleted = vi.fn();

    render(
      <MobileTableController
        table={table}
        editorEl={editorEl}
        isResizeLocked={false}
        onToggleResizeLock={onToggleResizeLock}
        onCommitContent={onCommitContent}
        onOpenProperties={vi.fn()}
        onOpenSplitCells={vi.fn()}
        onOpenSort={vi.fn()}
        onOpenFormula={vi.fn()}
        onTableDeleted={onTableDeleted}
      />
    );

    // Open Bottom Sheet
    fireEvent.click(screen.getByLabelText('Open Table Controller'));
    expect(screen.getByRole('dialog', { name: 'Table Controller' })).toBeTruthy();

    // Quick Select Row -> marks both cells in row with .selectedCell
    fireEvent.click(screen.getByRole('button', { name: 'Select Row' }));
    expect(table.querySelectorAll('td.selectedCell, th.selectedCell').length).toBe(2);

    // Switch to Size & Fit tab -> test Col Width stepper + Drag Handles toggle
    fireEvent.click(screen.getByRole('tab', { name: 'Size & Fit' }));
    fireEvent.click(screen.getByRole('button', { name: '+ 16 px Wider' }));
    expect(table.style.tableLayout).toBe('fixed');
    expect(aliceCell.style.width).toMatch(/px$/);

    fireEvent.click(screen.getByRole('button', { name: /On-Table Drag Handles/i }));
    expect(onToggleResizeLock).toHaveBeenCalledTimes(1);

    // Switch to Style & Data -> test Cell Shading preset
    fireEvent.click(screen.getByRole('tab', { name: 'Style & Data' }));
    fireEvent.click(screen.getByLabelText('Shade Ice Blue'));
    expect(aliceCell.getAttribute('data-cell-shading')).toBe('#eff6ff');

    // Switch back to Structure and test Delete Table
    fireEvent.click(screen.getByRole('tab', { name: 'Structure' }));
    fireEvent.click(screen.getByRole('button', { name: 'Del Table' }));
    expect(onTableDeleted).toHaveBeenCalledTimes(1);
    expect(editorEl.querySelector('table')).toBeNull();
  });

  it('renders TableContextMenu as a mobile bottom sheet < 768px and clamped menu on desktop', () => {
    const { container, table } = createTestTable();
    mountedContainers.push(container);
    const ref = React.createRef<HTMLDivElement>();
    const onAction = vi.fn();

    // Mobile viewport -> role="dialog" bottom sheet
    setViewportWidth(390);
    const { rerender } = render(
      <TableContextMenu
        visible
        x={40}
        y={100}
        cell={table.rows[0].cells[0]}
        table={table}
        contextMenuRef={ref}
        onClose={vi.fn()}
        onAction={onAction}
        onKeyDown={vi.fn()}
      />
    );
    expect(screen.getByRole('dialog', { name: 'Table context menu' })).toBeTruthy();

    // Desktop viewport -> role="menu"
    setViewportWidth(1280);
    rerender(
      <TableContextMenu
        visible
        x={40}
        y={100}
        cell={table.rows[0].cells[0]}
        table={table}
        contextMenuRef={ref}
        onClose={vi.fn()}
        onAction={onAction}
        onKeyDown={vi.fn()}
      />
    );
    expect(screen.getByRole('menu', { name: 'Table context menu' })).toBeTruthy();
  });

  it('cleans up is-table-resizing state on pointercancel in TableResizerOverlay', () => {
    const { container, editorEl, table } = createTestTable();
    mountedContainers.push(container);
    const mockCtx: any = {
      content: editorEl.innerHTML,
      setContent: vi.fn(),
      setIsTableResizing: vi.fn(),
      pageConfig: { ...DEFAULT_PAGE_CONFIG },
    };

    render(
      <ThemeProvider>
        <EditorContext.Provider value={mockCtx}>
          <TableResizerOverlay
            target={table}
            container={editorEl}
            scale={1}
            isActiveTable
            onUpdate={vi.fn()}
          />
        </EditorContext.Provider>
      </ThemeProvider>
    );

    const colHandle = screen.getAllByTitle(/Drag to resize column/i)[0];
    fireEvent.pointerDown(colHandle, { clientX: 50, pointerId: 1, pointerType: 'touch' });
    expect(document.body.classList.contains('is-table-resizing')).toBe(true);

    // Firing pointercancel must cleanly reset body lock and resizing indicator
    fireEvent(window, new Event('pointercancel'));
    expect(document.body.classList.contains('is-table-resizing')).toBe(false);
    expect(mockCtx.setIsTableResizing).toHaveBeenLastCalledWith(false);
  });
});
