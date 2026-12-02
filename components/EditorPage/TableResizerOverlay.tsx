/* eslint-disable react-hooks/immutability, @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useRef } from 'react';
import { useEditor } from '../../contexts/EditorContext';
import { getDeviceType } from '../../hooks/useResponsive';
import { resolveDeviceSizing } from '../../config/deviceSizing';
import { autoFitTableColumnToContent, buildTableGrid, getCellsInLogicalColumn, mergeContinuationTables } from '../../utils/tableUtils';

interface TableResizerOverlayProps {
  target: HTMLTableElement;
  container: HTMLElement;
  scale: number;
  isActiveTable?: boolean;
  onUpdate: () => void;
}

const getLogicalTableAndRowIndex = (targetTable: HTMLTableElement, targetRow: HTMLTableRowElement) => {
  const allPageTables = Array.from(document.querySelectorAll('.prodoc-page-wrapper table'));

  let logicalTableIndex = -1;
  let logicalRowIndex = -1;

  let currentLogicalTableIndex = -1;
  let currentRowCountInLogicalTable = 0;

  for (let t = 0; t < allPageTables.length; t++) {
    const tbl = allPageTables[t] as HTMLTableElement;
    const isContinuation = tbl.getAttribute('data-continuation') === 'true';

    if (!isContinuation) {
      currentLogicalTableIndex++;
      currentRowCountInLogicalTable = 0;
    }

    if (tbl === targetTable) {
      logicalTableIndex = currentLogicalTableIndex;
      const rows = Array.from(tbl.rows);
      let localRowIndex = 0;
      for (let r = 0; r < rows.length; r++) {
        if (rows[r] === targetRow) {
          logicalRowIndex = currentRowCountInLogicalTable + localRowIndex;
          break;
        }
        if (rows[r].getAttribute('data-repeated-header-row') !== 'true') {
          localRowIndex++;
        }
      }
      break;
    }

    const rows = Array.from(tbl.rows);
    let validRowsCount = 0;
    for (let r = 0; r < rows.length; r++) {
      if (rows[r].getAttribute('data-repeated-header-row') !== 'true') {
        validRowsCount++;
      }
    }
    currentRowCountInLogicalTable += validRowsCount;
  }

  return { logicalTableIndex, logicalRowIndex };
};

export const TableResizerOverlay: React.FC<TableResizerOverlayProps> = ({
  target,
  container,
  scale,
  isActiveTable = false,
  onUpdate,
}) => {
  const [handles, setHandles] = useState<{ cols: any[]; rows: any[] }>({ cols: [], rows: [] });
  const [isResizing, setIsResizing] = useState(false);
  const [activeHandle, setActiveHandle] = useState<{ type: 'col' | 'row'; index: number } | null>(null);
  const [liveReadout, setLiveReadout] = useState<{ label: string; left: number; top: number } | null>(null);
  const lastColTapRef = useRef<{ index: number; time: number } | null>(null);

  const { content, setContent, setIsTableResizing } = useEditor();

  const safeScale = scale || 1;
  const isTouchViewport = typeof window !== 'undefined' && window.innerWidth < 768;
  const baseHitPx = typeof window !== 'undefined'
    ? resolveDeviceSizing(getDeviceType(window.innerWidth)).table.resizeHitPx
    : 15;
  const hitSize = Math.max(12, baseHitPx / safeScale);
  const hitOffset = hitSize / 2;

  useEffect(() => {
    return () => {
      document.body.classList.remove('is-table-resizing');
      document.body.style.cursor = '';
    };
  }, []);

  useEffect(() => {
    const updateHandles = () => {
      const parentEl = container.parentElement;
      if (!parentEl) return;
      const containerRect = parentEl.getBoundingClientRect();
      const tableRect = target.getBoundingClientRect();

      const cols = [];
      const grid = buildTableGrid(target);
      for (let colIdx = 0; colIdx < grid.colCount; colIdx++) {
        let repCell: HTMLTableCellElement | null = null;
        for (let r = 0; r < grid.matrix.length; r++) {
          const slot = grid.matrix[r][colIdx];
          if (slot && slot.originCol + slot.colSpan - 1 === colIdx && slot.colSpan === 1) {
            repCell = slot.cell;
            break;
          }
        }
        if (!repCell) {
          for (let r = 0; r < grid.matrix.length; r++) {
            const slot = grid.matrix[r][colIdx];
            if (slot && slot.originCol + slot.colSpan - 1 === colIdx) {
              repCell = slot.cell;
              break;
            }
          }
        }
        if (repCell) {
          const cellRect = repCell.getBoundingClientRect();
          cols.push({
            index: colIdx,
            left: (cellRect.right - containerRect.left) / safeScale,
            top: (tableRect.top - containerRect.top) / safeScale,
            height: tableRect.height / safeScale,
            cell: repCell,
          });
        }
      }

      const rows = [];
      for (let i = 0; i < target.rows.length; i++) {
        const row = target.rows[i];
        const rowRect = row.getBoundingClientRect();
        rows.push({
          index: i,
          left: (tableRect.left - containerRect.left) / safeScale,
          top: (rowRect.bottom - containerRect.top) / safeScale,
          width: tableRect.width / safeScale,
          row,
        });
      }

      setHandles({ cols, rows });
    };

    let rafId: number | null = null;
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;

    const scheduleUpdateHandles = () => {
      if (debounceTimer !== null) clearTimeout(debounceTimer);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      debounceTimer = setTimeout(() => {
        debounceTimer = null;
        rafId = requestAnimationFrame(() => {
          rafId = null;
          updateHandles();
        });
      }, 32);
    };

    updateHandles();

    const observer = new MutationObserver(scheduleUpdateHandles);
    observer.observe(target, { attributes: true, childList: true, subtree: true, characterData: true });

    const resizeObserver = new ResizeObserver(scheduleUpdateHandles);
    resizeObserver.observe(target);

    window.addEventListener('resize', scheduleUpdateHandles);
    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('resize', scheduleUpdateHandles);
      if (debounceTimer !== null) clearTimeout(debounceTimer);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [target, container, safeScale, isResizing]);

  const applyAutoFitColumn = (colIndex: number) => {
    const firstRow = target.rows[0];
    if (!firstRow) return;
    const { logicalTableIndex } = getLogicalTableAndRowIndex(target, firstRow);
    if (logicalTableIndex === -1) return;

    if (!autoFitTableColumnToContent(target, colIndex)) return;

    const grid = buildTableGrid(target);
    const colWidths: (string | null)[] = [];
    for (let c = 0; c < grid.colCount; c++) {
      const cells = getCellsInLogicalColumn(target, c);
      const rep = cells.find((cl) => (cl.colSpan || 1) === 1 && cl.style.width);
      colWidths.push(rep ? rep.style.width : null);
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(content, 'text/html');
    const body = doc.body;
    mergeContinuationTables(body);

    const tables = Array.from(body.querySelectorAll('table')) as HTMLTableElement[];
    const tbl = tables[logicalTableIndex];
    if (tbl) {
      tbl.style.tableLayout = 'fixed';
      colWidths.forEach((w, cIdx) => {
        if (!w) return;
        const tblCells = getCellsInLogicalColumn(tbl, cIdx);
        tblCells.forEach((cl) => {
          if ((cl.colSpan || 1) === 1) {
            cl.style.width = w;
            cl.style.minWidth = '';
          }
        });
      });
      setContent(body.innerHTML, true, { historyMode: 'immediate' });
    } else {
      onUpdate();
    }
  };

  const handleColPointerDown = (e: React.PointerEvent<HTMLDivElement>, cell: HTMLTableCellElement, colIndex: number) => {
    e.preventDefault();
    e.stopPropagation();

    // Support touch double-tap AutoFit (within 320ms without dragging)
    if (e.pointerType === 'touch') {
      const now = e.timeStamp;
      if (lastColTapRef.current && lastColTapRef.current.index === colIndex && now - lastColTapRef.current.time <= 320) {
        lastColTapRef.current = null;
        applyAutoFitColumn(colIndex);
        return;
      }
      lastColTapRef.current = { index: colIndex, time: now };
    }

    const firstRow = target.rows[0];
    if (!firstRow) return;
    const { logicalTableIndex } = getLogicalTableAndRowIndex(target, firstRow);
    if (logicalTableIndex === -1) return;

    const grid = buildTableGrid(target);
    if (colIndex < 0 || colIndex >= grid.colCount) return;

    const leftColCells = getCellsInLogicalColumn(target, colIndex);
    const hasNextCol = colIndex + 1 < grid.colCount;
    const rightColCells = hasNextCol ? getCellsInLogicalColumn(target, colIndex + 1) : [];

    const leftRepCell = leftColCells.find((c) => (c.colSpan || 1) === 1) || cell;
    const rightRepCell = hasNextCol
      ? (rightColCells.find((c) => (c.colSpan || 1) === 1) || rightColCells[0] || null)
      : null;

    setIsResizing(true);
    setIsTableResizing(true);
    setActiveHandle({ type: 'col', index: colIndex });
    document.body.style.cursor = 'col-resize';
    document.body.classList.add('is-table-resizing');

    const handleEl = e.currentTarget as HTMLDivElement;
    const pointerId = e.pointerId;
    try {
      handleEl.setPointerCapture(pointerId);
    } catch {
      // ignore
    }

    target.classList.add('is-dragging');
    target.style.tableLayout = 'fixed';

    for (let c = 0; c < grid.colCount; c++) {
      const colCells = getCellsInLogicalColumn(target, c);
      const singleSpan = colCells.find((cl) => (cl.colSpan || 1) === 1);
      if (singleSpan && !singleSpan.style.width) {
        const measuredW = singleSpan.offsetWidth;
        colCells.forEach((cl) => {
          if ((cl.colSpan || 1) === 1) {
            cl.style.width = `${measuredW}px`;
            cl.style.minWidth = '';
          }
        });
      } else {
        colCells.forEach((cl) => {
          cl.style.minWidth = '';
        });
      }
    }

    if (!target.style.width) {
      target.style.width = `${target.offsetWidth}px`;
    }

    const parentEl = container.parentElement;
    const containerRect = parentEl ? parentEl.getBoundingClientRect() : { left: 0, top: 0 };
    const tableRect = target.getBoundingClientRect();
    const cellRect = leftRepCell.getBoundingClientRect();
    const startLeft = (cellRect.right - containerRect.left) / safeScale - hitOffset;
    const readoutTop = Math.max(4, (tableRect.top - containerRect.top) / safeScale - 26);

    const startX = e.clientX;
    const startWidth = leftRepCell.offsetWidth;
    const nextStartWidth = rightRepCell ? rightRepCell.offsetWidth : 0;
    const tableStartWidth = target.offsetWidth;
    const initialContent = content;

    let didMove = false;
    let latestActualWidth = startWidth;
    let latestNewNextWidth = nextStartWidth;
    let latestNewTableWidth = tableStartWidth;
    let latestActualNewWidth = startWidth;

    setLiveReadout({
      label: `${Math.round(startWidth)} px`,
      left: startLeft + hitOffset,
      top: readoutTop,
    });

    const handlePointerMove = (ev: PointerEvent) => {
      const deltaX = (ev.clientX - startX) / safeScale;
      if (Math.abs(deltaX) > 2) {
        didMove = true;
      }

      if (handleEl) {
        handleEl.style.left = `${startLeft + deltaX}px`;
      }

      if (rightRepCell) {
        const newWidth = Math.max(20, startWidth + deltaX);
        latestNewNextWidth = Math.max(20, nextStartWidth - (newWidth - startWidth));
        latestActualWidth = startWidth + (nextStartWidth - latestNewNextWidth);

        leftColCells.forEach((c) => {
          if ((c.colSpan || 1) === 1) {
            c.style.width = `${latestActualWidth}px`;
            c.style.minWidth = '';
          }
        });
        rightColCells.forEach((c) => {
          if ((c.colSpan || 1) === 1) {
            c.style.width = `${latestNewNextWidth}px`;
            c.style.minWidth = '';
          }
        });
        setLiveReadout({
          label: `${Math.round(latestActualWidth)} px | ${Math.round(latestNewNextWidth)} px`,
          left: startLeft + deltaX + hitOffset,
          top: readoutTop,
        });
      } else {
        const newWidth = Math.max(20, startWidth + deltaX);
        const maxTableWidth = container.offsetWidth;
        latestNewTableWidth = tableStartWidth + (newWidth - startWidth);
        if (latestNewTableWidth > maxTableWidth) {
          latestNewTableWidth = maxTableWidth;
        }
        latestActualNewWidth = latestNewTableWidth - tableStartWidth + startWidth;

        target.style.width = `${latestNewTableWidth}px`;
        leftColCells.forEach((c) => {
          if ((c.colSpan || 1) === 1) {
            c.style.width = `${latestActualNewWidth}px`;
            c.style.minWidth = '';
          }
        });
        setLiveReadout({
          label: `${Math.round(latestActualNewWidth)} px`,
          left: startLeft + deltaX + hitOffset,
          top: readoutTop,
        });
      }
    };

    const handlePointerUp = () => {
      setIsResizing(false);
      setIsTableResizing(false);
      setActiveHandle(null);
      setLiveReadout(null);
      document.body.style.cursor = '';
      document.body.classList.remove('is-table-resizing');
      target.classList.remove('is-dragging');
      try {
        if (handleEl.hasPointerCapture?.(pointerId)) {
          handleEl.releasePointerCapture(pointerId);
        }
      } catch {
        // ignore
      }
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);

      if (!didMove) return;

      const parser = new DOMParser();
      const doc = parser.parseFromString(initialContent, 'text/html');
      const body = doc.body;
      mergeContinuationTables(body);

      const tables = Array.from(body.querySelectorAll('table')) as HTMLTableElement[];
      const tbl = tables[logicalTableIndex];
      if (tbl) {
        tbl.style.tableLayout = 'fixed';
        const tblLeftCells = getCellsInLogicalColumn(tbl, colIndex);
        if (rightRepCell) {
          const tblRightCells = getCellsInLogicalColumn(tbl, colIndex + 1);
          tblLeftCells.forEach((c) => {
            if ((c.colSpan || 1) === 1) {
              c.style.width = `${latestActualWidth}px`;
              c.style.minWidth = '';
            }
          });
          tblRightCells.forEach((c) => {
            if ((c.colSpan || 1) === 1) {
              c.style.width = `${latestNewNextWidth}px`;
              c.style.minWidth = '';
            }
          });
        } else {
          tbl.style.width = `${latestNewTableWidth}px`;
          tblLeftCells.forEach((c) => {
            if ((c.colSpan || 1) === 1) {
              c.style.width = `${latestActualNewWidth}px`;
              c.style.minWidth = '';
            }
          });
        }
        setContent(body.innerHTML, true, { historyMode: 'immediate' });
      } else {
        onUpdate();
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
  };

  const handleRowPointerDown = (e: React.PointerEvent<HTMLDivElement>, row: HTMLTableRowElement, index: number) => {
    e.preventDefault();
    e.stopPropagation();

    const { logicalTableIndex, logicalRowIndex } = getLogicalTableAndRowIndex(target, row);
    if (logicalTableIndex === -1 || logicalRowIndex === -1) return;

    setIsResizing(true);
    setIsTableResizing(true);
    setActiveHandle({ type: 'row', index });
    document.body.style.cursor = 'row-resize';
    document.body.classList.add('is-table-resizing');

    const handleEl = e.currentTarget as HTMLDivElement;
    const pointerId = e.pointerId;
    try {
      handleEl.setPointerCapture(pointerId);
    } catch {
      // ignore
    }

    target.classList.add('is-dragging');

    const parentEl = container.parentElement;
    const containerRect = parentEl ? parentEl.getBoundingClientRect() : { left: 0, top: 0 };
    const tableRect = target.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    const startTop = (rowRect.bottom - containerRect.top) / safeScale - hitOffset;
    const readoutLeft = (tableRect.left - containerRect.left + tableRect.width / 2) / safeScale;

    const startY = e.clientY;
    const startHeight = row.offsetHeight;
    const initialContent = content;
    let latestNewHeight = startHeight;
    let didMove = false;

    setLiveReadout({
      label: `Row · ${Math.round(startHeight)} px`,
      left: readoutLeft,
      top: startTop + hitOffset + 8,
    });

    const handlePointerMove = (ev: PointerEvent) => {
      const deltaY = (ev.clientY - startY) / safeScale;
      if (Math.abs(deltaY) > 2) {
        didMove = true;
      }
      if (handleEl) {
        handleEl.style.top = `${startTop + deltaY}px`;
      }
      latestNewHeight = Math.max(20, startHeight + deltaY);
      row.style.height = `${latestNewHeight}px`;
      setLiveReadout({
        label: `Row · ${Math.round(latestNewHeight)} px`,
        left: readoutLeft,
        top: startTop + deltaY + hitOffset + 8,
      });
    };

    const handlePointerUp = () => {
      setIsResizing(false);
      setIsTableResizing(false);
      setActiveHandle(null);
      setLiveReadout(null);
      document.body.style.cursor = '';
      document.body.classList.remove('is-table-resizing');
      target.classList.remove('is-dragging');
      try {
        if (handleEl.hasPointerCapture?.(pointerId)) {
          handleEl.releasePointerCapture(pointerId);
        }
      } catch {
        // ignore
      }
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);

      if (!didMove) return;

      const parser = new DOMParser();
      const doc = parser.parseFromString(initialContent, 'text/html');
      const body = doc.body;
      mergeContinuationTables(body);

      const tables = Array.from(body.querySelectorAll('table')) as HTMLTableElement[];
      const tbl = tables[logicalTableIndex];
      if (tbl && tbl.rows[logicalRowIndex]) {
        tbl.rows[logicalRowIndex].style.height = `${latestNewHeight}px`;
        setContent(body.innerHTML, true, { historyMode: 'immediate' });
      } else {
        onUpdate();
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
  };

  const handleColDoubleClick = (e: React.MouseEvent<HTMLDivElement>, colIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    applyAutoFitColumn(colIndex);
  };

  // On narrow touch viewports (< 768px), avoid visual clutter across unselected tables
  const showPassiveMobileGrips = !isTouchViewport || isActiveTable || isResizing;

  return (
    <div className="absolute z-50 pointer-events-none" style={{ top: 0, left: 0, right: 0, bottom: 0 }}>
      {handles.cols.map((col, i) => {
        const isActive = activeHandle?.type === 'col' && activeHandle.index === col.index;
        return (
          <div
            key={`col-${i}`}
            title="Drag to resize column • Double-click or double-tap to AutoFit"
            className={`group/colhandle absolute transition-opacity flex items-center justify-center ${
              showPassiveMobileGrips ? 'pointer-events-auto' : 'pointer-events-none'
            } ${
              isActive
                ? 'opacity-100'
                : showPassiveMobileGrips
                ? (isActiveTable && isTouchViewport ? 'opacity-65' : 'opacity-0 md:opacity-0 hover:opacity-100')
                : 'opacity-0'
            }`}
            style={{
              left: col.left - hitOffset,
              top: col.top,
              width: hitSize,
              height: col.height,
              cursor: 'col-resize',
              touchAction: 'none',
            }}
            onPointerDown={(e) => handleColPointerDown(e, col.cell, col.index)}
            onDoubleClick={(e) => handleColDoubleClick(e, col.index)}
          >
            <div className={`w-[2px] h-full rounded-full ${isActive ? 'bg-blue-600' : 'bg-blue-500/80'}`} />
            <div
              className={`absolute rounded-full shadow-sm ${
                isTouchViewport
                  ? 'w-2.5 h-6 bg-blue-600 ring-2 ring-white dark:ring-slate-900'
                  : 'w-1.5 h-4 bg-blue-600/90'
              }`}
            />
          </div>
        );
      })}
      {handles.rows.map((row, i) => {
        const isActive = activeHandle?.type === 'row' && activeHandle.index === row.index;
        return (
          <div
            key={`row-${i}`}
            title="Drag to resize row"
            className={`group/rowhandle absolute transition-opacity flex items-center justify-center ${
              showPassiveMobileGrips ? 'pointer-events-auto' : 'pointer-events-none'
            } ${
              isActive
                ? 'opacity-100'
                : showPassiveMobileGrips
                ? (isActiveTable && isTouchViewport ? 'opacity-65' : 'opacity-0 md:opacity-0 hover:opacity-100')
                : 'opacity-0'
            }`}
            style={{
              left: row.left,
              top: row.top - hitOffset,
              width: row.width,
              height: hitSize,
              cursor: 'row-resize',
              touchAction: 'none',
            }}
            onPointerDown={(e) => handleRowPointerDown(e, row.row, row.index)}
          >
            <div className={`h-[2px] w-full rounded-full ${isActive ? 'bg-blue-600' : 'bg-blue-500/80'}`} />
            <div
              className={`absolute rounded-full shadow-sm ${
                isTouchViewport
                  ? 'h-2.5 w-7 bg-blue-600 ring-2 ring-white dark:ring-slate-900'
                  : 'h-1.5 w-4 bg-blue-600/90'
              }`}
            />
          </div>
        );
      })}
      {liveReadout && (
        <div
          role="status"
          aria-live="polite"
          className="fixed sm:absolute z-[60] pointer-events-none -translate-x-1/2 px-2 py-0.5 rounded-md bg-slate-900/95 text-white text-[11px] font-mono tabular-nums shadow-lg whitespace-nowrap border border-slate-700"
          style={{
            left: liveReadout.left,
            top: liveReadout.top,
          }}
        >
          {liveReadout.label}
        </div>
      )}
    </div>
  );
};
