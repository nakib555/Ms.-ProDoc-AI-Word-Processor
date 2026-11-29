import React, { useState, useMemo, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { BarChart3, X, Plus, Trash2, Check } from 'lucide-react';
import { useEditor } from '../../../../../contexts/EditorContext';
import { SmallRibbonButton } from '../common/InsertTools';
import { getVisualViewportBox } from '../../../../../utils/viewportPosition';

type ChartKind = 'column' | 'bar' | 'line' | 'area' | 'pie' | 'donut';

interface ChartRow {
  id: string;
  label: string;
  value: number;
}

const CHART_PALETTES: { id: string; name: string; colors: string[] }[] = [
  { id: 'indigo', name: 'Corporate Blue', colors: ['#2563eb', '#4f46e5', '#0ea5e9', '#06b6d4', '#6366f1', '#1d4ed8'] },
  { id: 'emerald', name: 'Emerald Sage', colors: ['#059669', '#0d9488', '#10b981', '#14b8a6', '#22c55e', '#0f766e'] },
  { id: 'sunset', name: 'Warm Editorial', colors: ['#e11d48', '#f97316', '#f59e0b', '#ec4899', '#ef4444', '#be123c'] },
  { id: 'slate', name: 'Monochrome Slate', colors: ['#0f172a', '#334155', '#475569', '#64748b', '#94a3b8', '#1e293b'] },
];

const esc = (s: string) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function renderChartSVG(
  kind: ChartKind,
  title: string,
  rows: ChartRow[],
  palette: string[]
): string {
  const safeRows = rows.length > 0 ? rows : [{ id: '1', label: 'Item', value: 10 }];
  const W = 560;
  const H = 310;
  const maxVal = Math.max(10, ...safeRows.map((r) => Math.max(0, Number(r.value) || 0)));
  const niceMax = Math.ceil((maxVal * 1.15) / 10) * 10 || 100;
  const parts: string[] = [];

  parts.push(
    `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5" />`
  );
  parts.push(
    `<text x="${W / 2}" y="28" text-anchor="middle" font-family="Calibri, Inter, sans-serif" font-size="15" font-weight="700" fill="#0f172a">${esc(title || 'Chart Title')}</text>`
  );

  if (kind === 'pie' || kind === 'donut') {
    const cx = 185;
    const cy = 170;
    const r = 98;
    const innerR = kind === 'donut' ? 52 : 0;
    const total = safeRows.reduce((acc, row) => acc + Math.max(0, Number(row.value) || 0), 0) || 1;
    let angle = -Math.PI / 2;

    safeRows.forEach((row, idx) => {
      const val = Math.max(0, Number(row.value) || 0);
      const slice = (val / total) * Math.PI * 2;
      const color = palette[idx % palette.length];
      if (slice >= Math.PI * 1.999) {
        parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" stroke="#ffffff" stroke-width="2" />`);
      } else if (slice > 0.001) {
        const a1 = angle;
        const a2 = angle + slice;
        const x1 = cx + r * Math.cos(a1);
        const y1 = cy + r * Math.sin(a1);
        const x2 = cx + r * Math.cos(a2);
        const y2 = cy + r * Math.sin(a2);
        const large = slice > Math.PI ? 1 : 0;
        const d =
          innerR > 0
            ? [
                `M ${(cx + innerR * Math.cos(a1)).toFixed(1)} ${(cy + innerR * Math.sin(a1)).toFixed(1)}`,
                `L ${x1.toFixed(1)} ${y1.toFixed(1)}`,
                `A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`,
                `L ${(cx + innerR * Math.cos(a2)).toFixed(1)} ${(cy + innerR * Math.sin(a2)).toFixed(1)}`,
                `A ${innerR} ${innerR} 0 ${large} 0 ${(cx + innerR * Math.cos(a1)).toFixed(1)} ${(cy + innerR * Math.sin(a1)).toFixed(1)}`,
                'Z',
              ].join(' ')
            : `M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
        parts.push(`<path d="${d}" fill="${color}" stroke="#ffffff" stroke-width="2" />`);
      }
      angle += slice;
    });

    if (kind === 'donut') {
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${innerR - 1}" fill="#ffffff" />`);
      parts.push(
        `<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-family="Calibri, Inter, sans-serif" font-size="14" font-weight="700" fill="#334155">${total.toLocaleString()}</text>`
      );
    }

    safeRows.slice(0, 7).forEach((row, idx) => {
      const ly = 84 + idx * 28;
      const color = palette[idx % palette.length];
      const pct = Math.round(((Math.max(0, Number(row.value) || 0) / total) * 100));
      parts.push(`<rect x="330" y="${ly - 9}" width="12" height="12" rx="3" fill="${color}" />`);
      parts.push(
        `<text x="350" y="${ly + 2}" font-family="Calibri, Inter, sans-serif" font-size="12" fill="#334155">${esc(row.label.slice(0, 14))} (${pct}%)</text>`
      );
    });
  } else if (kind === 'bar') {
    const plotX = 110;
    const plotY = 52;
    const plotW = W - 150;
    const plotH = H - 94;
    for (let g = 0; g <= 4; g++) {
      const gx = plotX + (plotW * g) / 4;
      const tick = Math.round((niceMax * g) / 4);
      parts.push(`<line x1="${gx}" y1="${plotY}" x2="${gx}" y2="${plotY + plotH}" stroke="#e2e8f0" stroke-width="1" />`);
      parts.push(
        `<text x="${gx}" y="${plotY + plotH + 18}" text-anchor="middle" font-family="Calibri, Inter, sans-serif" font-size="11" fill="#64748b">${tick}</text>`
      );
    }
    const rowH = plotH / safeRows.length;
    const barH = Math.min(28, rowH * 0.62);
    safeRows.forEach((row, idx) => {
      const val = Math.max(0, Number(row.value) || 0);
      const bw = (val / niceMax) * plotW;
      const by = plotY + idx * rowH + (rowH - barH) / 2;
      const color = palette[idx % palette.length];
      parts.push(
        `<text x="${plotX - 10}" y="${by + barH / 2 + 4}" text-anchor="end" font-family="Calibri, Inter, sans-serif" font-size="12" fill="#334155">${esc(row.label.slice(0, 12))}</text>`
      );
      parts.push(`<rect x="${plotX}" y="${by}" width="${Math.max(2, bw)}" height="${barH}" rx="4" fill="${color}" />`);
      parts.push(
        `<text x="${plotX + bw + 6}" y="${by + barH / 2 + 4}" font-family="Calibri, Inter, sans-serif" font-size="11" font-weight="600" fill="#1e293b">${val}</text>`
      );
    });
  } else {
    const plotX = 62;
    const plotY = 54;
    const plotW = W - 96;
    const plotH = H - 108;

    for (let g = 0; g <= 4; g++) {
      const gy = plotY + plotH - (plotH * g) / 4;
      const tick = Math.round((niceMax * g) / 4);
      parts.push(`<line x1="${plotX}" y1="${gy}" x2="${plotX + plotW}" y2="${gy}" stroke="#e2e8f0" stroke-width="1" />`);
      parts.push(
        `<text x="${plotX - 8}" y="${gy + 4}" text-anchor="end" font-family="Calibri, Inter, sans-serif" font-size="11" fill="#64748b">${tick}</text>`
      );
    }
    parts.push(`<line x1="${plotX}" y1="${plotY + plotH}" x2="${plotX + plotW}" y2="${plotY + plotH}" stroke="#cbd5e1" stroke-width="1.5" />`);

    if (kind === 'column') {
      const colW = plotW / safeRows.length;
      const bw = Math.min(48, colW * 0.56);
      safeRows.forEach((row, idx) => {
        const val = Math.max(0, Number(row.value) || 0);
        const bh = (val / niceMax) * plotH;
        const bx = plotX + idx * colW + (colW - bw) / 2;
        const by = plotY + plotH - bh;
        const color = palette[idx % palette.length];
        parts.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${Math.max(2, bh)}" rx="4" fill="${color}" />`);
        parts.push(
          `<text x="${bx + bw / 2}" y="${by - 6}" text-anchor="middle" font-family="Calibri, Inter, sans-serif" font-size="11" font-weight="600" fill="#1e293b">${val}</text>`
        );
        parts.push(
          `<text x="${bx + bw / 2}" y="${plotY + plotH + 18}" text-anchor="middle" font-family="Calibri, Inter, sans-serif" font-size="11" fill="#475569">${esc(row.label.slice(0, 10))}</text>`
        );
      });
    } else {
      const step = safeRows.length > 1 ? plotW / (safeRows.length - 1) : 0;
      const pts = safeRows.map((row, idx) => {
        const val = Math.max(0, Number(row.value) || 0);
        const x = safeRows.length === 1 ? plotX + plotW / 2 : plotX + idx * step;
        const y = plotY + plotH - (val / niceMax) * plotH;
        return { x, y, val, label: row.label };
      });
      const color = palette[0];
      const poly = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      if (kind === 'area' && pts.length > 1) {
        const areaD = `M ${pts[0].x.toFixed(1)} ${plotY + plotH} L ${pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ')} L ${pts[pts.length - 1].x.toFixed(1)} ${plotY + plotH} Z`;
        parts.push(`<path d="${areaD}" fill="${color}" fill-opacity="0.18" />`);
      }
      if (pts.length > 1) {
        parts.push(`<polyline points="${poly}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />`);
      }
      pts.forEach((p) => {
        parts.push(`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="#ffffff" stroke="${color}" stroke-width="2.5" />`);
        parts.push(
          `<text x="${p.x.toFixed(1)}" y="${(p.y - 10).toFixed(1)}" text-anchor="middle" font-family="Calibri, Inter, sans-serif" font-size="11" font-weight="600" fill="#1e293b">${p.val}</text>`
        );
        parts.push(
          `<text x="${p.x.toFixed(1)}" y="${plotY + plotH + 18}" text-anchor="middle" font-family="Calibri, Inter, sans-serif" font-size="11" fill="#475569">${esc(p.label.slice(0, 10))}</text>`
        );
      });
    }
  }

  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width: 100%; height: auto; display: block;">${parts.join('')}</svg>`;
}

export const ChartTool: React.FC = () => {
  const { executeCommand } = useEditor();
  const [isOpen, setIsOpen] = useState(false);
  const [kind, setKind] = useState<ChartKind>('column');
  const [title, setTitle] = useState('Quarterly Performance');
  const [paletteId, setPaletteId] = useState('indigo');
  const [rows, setRows] = useState<ChartRow[]>([
    { id: 'c1', label: 'Q1', value: 120 },
    { id: 'c2', label: 'Q2', value: 165 },
    { id: 'c3', label: 'Q3', value: 195 },
    { id: 'c4', label: 'Q4', value: 250 },
  ]);
  const [vpBox, setVpBox] = useState(() => getVisualViewportBox());

  useEffect(() => {
    if (!isOpen) return;
    const sync = () => setVpBox(getVisualViewportBox());
    sync();
    window.visualViewport?.addEventListener('resize', sync);
    window.visualViewport?.addEventListener('scroll', sync);
    window.addEventListener('resize', sync);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.visualViewport?.removeEventListener('resize', sync);
      window.visualViewport?.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  const palette = useMemo(
    () => CHART_PALETTES.find((p) => p.id === paletteId)?.colors || CHART_PALETTES[0].colors,
    [paletteId]
  );

  const previewSvg = useMemo(() => renderChartSVG(kind, title, rows, palette), [kind, title, rows, palette]);

  const handleInsert = () => {
    const html = `<div class="prodoc-chart my-3 mx-auto select-none" contenteditable="false" data-chart="true" style="width: 100%; max-width: 540px;">${previewSvg}</div><p><br></p>`;
    executeCommand('insertHTML', html);
    setIsOpen(false);
  };

  return (
    <>
      <SmallRibbonButton
        icon={BarChart3}
        label="Chart"
        onClick={() => setIsOpen(true)}
        iconClassName="text-rose-500 dark:text-rose-400"
      />
      {isOpen &&
        ReactDOM.createPortal(
          <div
            data-prodoc-modal="true"
            role="dialog"
            aria-modal="true"
            aria-label="Insert Chart"
            style={{
              top: `${vpBox.top}px`,
              left: `${vpBox.left}px`,
              width: `${vpBox.vw}px`,
              height: `${vpBox.vh}px`,
            }}
            className="fixed z-[110] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsOpen(false);
            }}
          >
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl w-full max-w-3xl max-h-full flex flex-col overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Insert Chart</h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Configure chart type, series data, and color palette</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Close chart builder"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-5 space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Chart Type
                    </label>
                    <div className="grid grid-cols-3 gap-1">
                      {(
                        [
                          ['column', 'Column'],
                          ['bar', 'Bar'],
                          ['line', 'Line'],
                          ['area', 'Area'],
                          ['pie', 'Pie'],
                          ['donut', 'Donut'],
                        ] as [ChartKind, string][]
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setKind(id)}
                          className={`px-2 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                            kind === id
                              ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                              : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Chart Title
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Palette
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {CHART_PALETTES.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPaletteId(p.id)}
                          className={`flex items-center justify-between px-2 py-1.5 rounded-md border text-[11px] ${
                            paletteId === p.id
                              ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                              : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span className="truncate">{p.name}</span>
                          <span className="flex gap-0.5 shrink-0">
                            {p.colors.slice(0, 3).map((hex, idx) => (
                              <span key={idx} className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: hex }} />
                            ))}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Data Points</label>
                      <button
                        type="button"
                        onClick={() =>
                          setRows((prev) => [
                            ...prev,
                            { id: `c${Date.now()}`, label: `Item ${prev.length + 1}`, value: 100 },
                          ])
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        <Plus size={12} /> Add Row
                      </button>
                    </div>
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {rows.map((row) => (
                        <div key={row.id} className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={row.label}
                            onChange={(e) =>
                              setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, label: e.target.value } : r)))
                            }
                            className="flex-1 min-w-0 px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                            placeholder="Label"
                          />
                          <input
                            type="number"
                            value={row.value}
                            onChange={(e) =>
                              setRows((prev) =>
                                prev.map((r) => (r.id === row.id ? { ...r, value: Number(e.target.value) || 0 } : r))
                              )
                            }
                            className="w-20 px-2 py-1 text-xs tabular-nums rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                          />
                          <button
                            type="button"
                            disabled={rows.length <= 1}
                            onClick={() => setRows((prev) => prev.filter((r) => r.id !== row.id))}
                            className="p-1 rounded text-slate-400 hover:text-rose-600 disabled:opacity-30"
                            aria-label="Remove row"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="md:col-span-7 flex flex-col justify-center bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-3">
                  <div
                    className="w-full overflow-hidden rounded-lg"
                    dangerouslySetInnerHTML={{ __html: previewSvg }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleInsert}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs"
                >
                  <Check size={14} /> Insert Chart
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
