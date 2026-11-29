
import React, { useRef, useState } from 'react';

export const TableGridPicker: React.FC<{ onInsert: (r: number, c: number) => void }> = ({ onInsert }) => {
    const [hover, setHover] = useState({ r: 0, c: 0 });
    const isTouchDraggingRef = useRef(false);

    const maxRows = 8;
    const maxCols = 10;

    const resolveCellFromPoint = (clientX: number, clientY: number) => {
        const el = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
        const cellEl = el?.closest('[data-grid-row][data-grid-col]') as HTMLElement | null;
        if (!cellEl) return null;
        const r = Number(cellEl.getAttribute('data-grid-row'));
        const c = Number(cellEl.getAttribute('data-grid-col'));
        if (Number.isFinite(r) && Number.isFinite(c)) return { r, c };
        return null;
    };

    return (
        <div className="p-3 flex flex-col items-center select-none">
            <div className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-full px-0.5 flex items-center justify-between">
              <span>Insert Table</span>
              {hover.r > 0 && <span className="font-mono text-blue-600 dark:text-blue-400">{hover.c}×{hover.r}</span>}
            </div>
            <div 
              className="grid grid-cols-10 gap-0.5 p-1 bg-white dark:bg-[#1e293b] rounded border border-slate-200 dark:border-slate-700 shadow-sm cursor-pointer touch-none"
              onMouseLeave={() => { if (!isTouchDraggingRef.current) setHover({ r: 0, c: 0 }); }}
              onPointerDown={(e) => {
                if (e.pointerType !== 'mouse') {
                  isTouchDraggingRef.current = true;
                  const pt = resolveCellFromPoint(e.clientX, e.clientY);
                  if (pt) setHover(pt);
                }
              }}
              onPointerMove={(e) => {
                if (isTouchDraggingRef.current) {
                  const pt = resolveCellFromPoint(e.clientX, e.clientY);
                  if (pt) setHover(pt);
                }
              }}
              onPointerUp={(e) => {
                if (isTouchDraggingRef.current) {
                  isTouchDraggingRef.current = false;
                  const pt = resolveCellFromPoint(e.clientX, e.clientY) || hover;
                  if (pt.r > 0 && pt.c > 0) {
                    e.preventDefault();
                    e.stopPropagation();
                    onInsert(pt.r, pt.c);
                  }
                  setHover({ r: 0, c: 0 });
                }
              }}
              onPointerCancel={() => {
                isTouchDraggingRef.current = false;
                setHover({ r: 0, c: 0 });
              }}
            >
                {[...Array(maxRows)].map((_, r) => (
                    [...Array(maxCols)].map((_, c) => {
                        const active = r < hover.r && c < hover.c;
                        return (
                            <button
                                key={`${r}-${c}`}
                                type="button"
                                data-grid-row={r + 1}
                                data-grid-col={c + 1}
                                aria-label={`${c + 1} columns by ${r + 1} rows`}
                                className={`w-6 h-6 sm:w-5 sm:h-5 border rounded-[1px] transition-all duration-75 ${active ? 'bg-blue-100 border-blue-500 dark:bg-blue-900/50 dark:border-blue-400' : 'bg-white border-slate-200 dark:bg-slate-800 dark:border-slate-600'}`}
                                onMouseEnter={() => setHover({ r: r + 1, c: c + 1 })}
                                onFocus={() => setHover({ r: r + 1, c: c + 1 })}
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    onInsert(r + 1, c + 1);
                                    setHover({ r: 0, c: 0 });
                                }}
                            />
                        );
                    })
                ))}
            </div>
            <div className="text-center text-xs font-medium text-slate-700 dark:text-slate-300 h-4 mt-2">
                {hover.r > 0 ? `${hover.c} × ${hover.r} Table` : 'Hover or drag to select size'}
            </div>
        </div>
    );
};

