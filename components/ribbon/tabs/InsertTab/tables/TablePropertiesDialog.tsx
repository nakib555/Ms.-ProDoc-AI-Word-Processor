/* eslint-disable react-hooks/immutability, @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { LayoutGrid } from 'lucide-react';
import { normalizeBorderColorValue } from '../../../../../utils/tableUtils';
import { SmartSelect } from '../../../../ui/SmartSelect';
import { SmartToggle } from '../../../../ui/SmartToggle';

interface TablePropertiesDialogProps {
  isOpen: boolean;
  onClose: () => void;
  table: HTMLTableElement | null;
}

type PropsTab = 'table' | 'row' | 'column' | 'cell' | 'options';

export const TablePropertiesDialog: React.FC<TablePropertiesDialogProps> = ({
  isOpen,
  onClose,
  table
}) => {
  const [activeTab, setActiveTab] = useState<PropsTab>('table');
  const dirtyRef = useRef<Set<string>>(new Set());

  const [tableWidth, setTableWidth] = useState('100%');
  const [tableAlign, setTableAlign] = useState<'left' | 'center' | 'right'>('left');
  const [textWrapping, setTextWrapping] = useState<'none' | 'around'>('none');
  
  const [cellPadding, setCellPadding] = useState<'small' | 'medium' | 'large'>('medium');
  const [customCellPadding, setCustomCellPadding] = useState(false);
  const [padTopBottom, setPadTopBottom] = useState(6);
  const [padLeftRight, setPadLeftRight] = useState(10);
  const [verticalAlign, setVerticalAlign] = useState<'top' | 'middle' | 'bottom'>('top');
  
  const [borderColor, setBorderColor] = useState('#000000');
  const [borderWidth, setBorderWidth] = useState('1px');
  
  const [specifyRowHeight, setSpecifyRowHeight] = useState(false);
  const [rowHeightVal, setRowHeightVal] = useState(30);
  const [rowHeightMode, setRowHeightMode] = useState<'atLeast' | 'exactly'>('atLeast');
  
  const [specifyColWidth, setSpecifyColWidth] = useState(false);
  const [colWidthVal, setColWidthVal] = useState(100);
  const [colWidthUnit, setColWidthUnit] = useState<'px' | '%'>('px');
  
  const [headerColor, setHeaderColor] = useState('transparent');
  const [zebraStriping, setZebraStriping] = useState(false);
  
  const [cantSplit, setCantSplit] = useState(true);
  const [repeatHeader, setRepeatHeader] = useState(false);
  const [keepTogether, setKeepTogether] = useState(false);

  const markDirty = (field: string) => {
    dirtyRef.current.add(field);
  };

  useEffect(() => {
    if (isOpen && table) {
      dirtyRef.current = new Set();
      setActiveTab('table');

      const currentWidth = table.style.width || '100%';
      setTableWidth(currentWidth);

      const marginL = table.style.marginLeft;
      const marginR = table.style.marginRight;
      if (marginL === 'auto' && marginR === 'auto') {
        setTableAlign('center');
      } else if (marginL === 'auto') {
        setTableAlign('right');
      } else {
        setTableAlign('left');
      }

      const firstCell = table.querySelector('td, th') as HTMLTableCellElement | null;
      if (firstCell) {
        const padTop = firstCell.style.paddingTop;
        const padBottom = firstCell.style.paddingBottom;
        const padLeft = firstCell.style.paddingLeft;
        const padRight = firstCell.style.paddingRight;
        if (padTop || padBottom || padLeft || padRight) {
          setCustomCellPadding(true);
          setPadTopBottom(parseInt(padTop, 10) || 6);
          setPadLeftRight(parseInt(padLeft, 10) || 10);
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
            setPadTopBottom(6);
            setPadLeftRight(10);
          }
        }

        const vAlign = firstCell.style.verticalAlign || 'top';
        setVerticalAlign(vAlign as 'top' | 'middle' | 'bottom');

        const border = firstCell.style.border || firstCell.style.borderColor || '';
        if (border) {
          if (border.includes('2px')) setBorderWidth('2px');
          else setBorderWidth('1px');
          const normalizedColor = normalizeBorderColorValue(border);
          setBorderColor(normalizedColor || '#000000');
        }

        const wVal = firstCell.style.width;
        if (wVal) {
          setSpecifyColWidth(true);
          setColWidthVal(parseInt(wVal, 10) || 100);
          setColWidthUnit(wVal.includes('%') ? '%' : 'px');
        } else {
          setSpecifyColWidth(false);
          setColWidthVal(100);
          setColWidthUnit('px');
        }
      }

      const firstRow = table.rows[0];
      if (firstRow) {
        const rowCantSplit = firstRow.style.pageBreakInside === 'avoid' || firstRow.getAttribute('data-cant-split') === 'true' || firstRow.classList.contains('table-row-keep-together');
        setCantSplit(rowCantSplit);

        const hVal = firstRow.style.height || firstRow.style.minHeight;
        if (hVal) {
          setSpecifyRowHeight(true);
          setRowHeightVal(parseInt(hVal, 10) || 30);
          setRowHeightMode(firstRow.style.height ? 'exactly' : 'atLeast');
        } else {
          setSpecifyRowHeight(false);
          setRowHeightVal(30);
          setRowHeightMode('atLeast');
        }

        if (firstRow.cells.length > 0) {
          const bg = firstRow.cells[0].style.backgroundColor;
          setHeaderColor(bg && bg !== 'transparent' ? bg : 'transparent');
        }
      }

      const isFloating = table.style.float && table.style.float !== 'none';
      setTextWrapping(isFloating ? 'around' : 'none');

      let hasZebra = false;
      if (table.rows.length > 2) {
        const secondRowBg = table.rows[2]?.cells[0]?.style.backgroundColor || table.rows[2]?.style.backgroundColor || '';
        if (secondRowBg && (secondRowBg.includes('f8fafc') || secondRowBg.includes('rgb(248, 250, 252)'))) {
          hasZebra = true;
        }
      }
      setZebraStriping(hasZebra);
      setRepeatHeader(table.getAttribute('data-repeat-header') === 'true');
      setKeepTogether(table.getAttribute('data-keep-together') === 'true');
    }
  }, [isOpen, table]);

  if (!isOpen || !table) return null;

  const applyProperties = () => {
    if (!table) return;
    const tbl = table;
    const dirty = dirtyRef.current;

    if (dirty.has('tableWidth')) {
      tbl.style.width = tableWidth;
    }

    if (dirty.has('tableAlign') || dirty.has('textWrapping')) {
      if (textWrapping === 'around') {
        tbl.style.float = tableAlign === 'right' ? 'right' : 'left';
        tbl.style.clear = 'none';
        tbl.style.display = 'table';
        tbl.style.marginLeft = tableAlign === 'right' ? '16px' : '0';
        tbl.style.marginRight = tableAlign === 'right' ? '0' : '16px';
        tbl.style.marginTop = '8px';
        tbl.style.marginBottom = '8px';
      } else {
        tbl.style.float = 'none';
        tbl.style.clear = 'both';
        if (tableAlign === 'center') {
          tbl.style.marginLeft = 'auto';
          tbl.style.marginRight = 'auto';
        } else if (tableAlign === 'right') {
          tbl.style.marginLeft = 'auto';
          tbl.style.marginRight = '0';
        } else {
          tbl.style.marginLeft = '0';
          tbl.style.marginRight = 'auto';
        }
        tbl.style.marginTop = '';
        tbl.style.marginBottom = '';
      }
    }

    const cells = Array.from(tbl.querySelectorAll('td, th')) as HTMLTableCellElement[];
    cells.forEach((cell) => {
      if (dirty.has('padding')) {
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
          if (cellPadding === 'small') cell.style.padding = '4px 8px';
          else if (cellPadding === 'large') cell.style.padding = '12px 16px';
          else cell.style.padding = '6px 10px';
        }
      }

      if (dirty.has('verticalAlign')) {
        cell.style.verticalAlign = verticalAlign;
      }

      if (dirty.has('borders')) {
        cell.style.border = borderColor === 'none' ? 'none' : `${borderWidth} solid ${borderColor}`;
      }

      if (dirty.has('colWidth')) {
        if (specifyColWidth) {
          tbl.style.tableLayout = 'fixed';
          cell.style.width = `${colWidthVal}${colWidthUnit}`;
        } else {
          cell.style.width = '';
        }
      }
    });

    const rows = Array.from(tbl.rows);
    rows.forEach((row) => {
      if (dirty.has('rowHeight')) {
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

      if (dirty.has('cantSplit')) {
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

    if (dirty.has('cantSplit')) {
      tbl.classList.toggle('table-row-keep-together', cantSplit);
    }

    if (dirty.has('headerColor')) {
      const firstRow = tbl.rows[0];
      if (firstRow) {
        Array.from(firstRow.cells).forEach((cell: any) => {
          cell.style.backgroundColor = headerColor === 'transparent' ? '' : headerColor;
        });
      }
    }

    if (dirty.has('zebraStriping')) {
      for (let i = 1; i < tbl.rows.length; i++) {
        const row = tbl.rows[i];
        const isEven = i % 2 === 0;
        Array.from(row.cells).forEach((cell: any) => {
          cell.style.backgroundColor = zebraStriping && isEven ? '#f8fafc' : '';
        });
      }
    }

    if (dirty.has('repeatHeader')) {
      if (repeatHeader) tbl.setAttribute('data-repeat-header', 'true');
      else tbl.removeAttribute('data-repeat-header');
    }

    if (dirty.has('keepTogether')) {
      if (keepTogether) tbl.setAttribute('data-keep-together', 'true');
      else tbl.removeAttribute('data-keep-together');
    }

    const editorEl = (tbl.closest('.prodoc-editor') || tbl.closest('.ProseMirror')) as HTMLElement | null;
    if (editorEl) {
      editorEl.dataset.commitImmediate = 'true';
      editorEl.dispatchEvent(new Event('input', { bubbles: true }));
    }

    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4 animate-in fade-in duration-200 overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-label="Table Properties"
      data-modal-backdrop="true"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-lg max-h-[90dvh] flex flex-col p-4 sm:p-6 border border-slate-200 dark:border-slate-700 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-3 border-b border-slate-100 dark:border-slate-700 pb-3 shrink-0">
          <div className="flex items-center gap-2">
            <LayoutGrid className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-white">Table Properties</h2>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* MS Word Tab Strip */}
        <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-700 mb-4 overflow-x-auto no-scrollbar shrink-0" role="tablist">
          {(
            [
              { id: 'table', label: 'Table' },
              { id: 'row', label: 'Row' },
              { id: 'column', label: 'Column' },
              { id: 'cell', label: 'Cell' },
              { id: 'options', label: 'Borders & Shading' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                activeTab === t.id
                  ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        
        <div className="space-y-4 flex-1 min-h-0 overflow-y-auto overscroll-contain pr-1">
          {activeTab === 'table' && (
            <>
              <div className="text-xs font-mono bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-lg border border-slate-200/70 dark:border-slate-700/50 text-slate-600 dark:text-slate-300 flex justify-around">
                <div><span className="text-slate-400">Rows:</span> {table.rows.length}</div>
                <div><span className="text-slate-400">Columns:</span> {table.rows[0]?.cells.length || 0}</div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Preferred Width
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: '100%', value: '100%' },
                      { label: '75%', value: '75%' },
                      { label: '50%', value: '50%' },
                      { label: 'Auto', value: 'auto' }
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => { setTableWidth(opt.value); markDirty('tableWidth'); }}
                        className={`py-1.5 px-2 rounded-lg text-xs border font-medium transition-all text-center ${
                          tableWidth === opt.value
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'bg-white dark:bg-slate-700/30 border-slate-200 dark:border-slate-650 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Alignment
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { label: 'Left', value: 'left' },
                      { label: 'Center', value: 'center' },
                      { label: 'Right', value: 'right' }
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => { setTableAlign(opt.value as any); markDirty('tableAlign'); }}
                        className={`py-1.5 px-1.5 rounded-lg text-xs border font-medium transition-all text-center ${
                          tableAlign === opt.value
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'bg-white dark:bg-slate-700/30 border-slate-200 dark:border-slate-650 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <SmartSelect
                label="Text Wrapping"
                value={textWrapping}
                onChange={(val) => { setTextWrapping(val as 'none' | 'around'); markDirty('textWrapping'); }}
                size="sm"
                options={[
                  { value: 'none', label: 'None (Block Layout)' },
                  { value: 'around', label: 'Around (Float Text wrapping)' },
                ]}
              />

              <SmartToggle
                label="Keep Entire Table on Single Page"
                description="Forces entire table to next page if it doesn't fit"
                checked={keepTogether}
                onChange={(v) => { setKeepTogether(v); markDirty('keepTogether'); }}
                size="md"
                className="w-full py-1.5 border-t border-slate-100 dark:border-slate-700/50"
              />
            </>
          )}

          {activeTab === 'row' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <SmartToggle
                  label="Specify Row Height"
                  checked={specifyRowHeight}
                  onChange={(v) => { setSpecifyRowHeight(v); markDirty('rowHeight'); }}
                  className="w-full"
                />
                {specifyRowHeight && (
                  <div className="grid grid-cols-2 gap-2.5 bg-slate-50 dark:bg-slate-900/40 p-3 rounded-lg border border-slate-200/70 dark:border-slate-700/50">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        value={rowHeightVal}
                        onChange={(e) => { setRowHeightVal(Math.max(10, parseInt(e.target.value, 10) || 10)); markDirty('rowHeight'); }}
                        className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded py-1.5 px-2 text-slate-700 dark:text-slate-200"
                        min="10"
                      />
                      <span className="text-xs text-slate-400">px</span>
                    </div>
                    <SmartSelect
                      ariaLabel="Row height mode"
                      value={rowHeightMode}
                      onChange={(val) => { setRowHeightMode(val as 'atLeast' | 'exactly'); markDirty('rowHeight'); }}
                      size="xs"
                      options={[
                        { value: 'atLeast', label: 'At least' },
                        { value: 'exactly', label: 'Exactly' },
                      ]}
                    />
                  </div>
                )}
              </div>

              <SmartToggle
                label="Allow row to break across pages"
                description="Turn off to keep row content intact on one page"
                checked={!cantSplit}
                onChange={(v) => { setCantSplit(!v); markDirty('cantSplit'); }}
                size="md"
                className="w-full py-2 border-t border-slate-100 dark:border-slate-700/50"
              />
              <SmartToggle
                label="Repeat as header row at the top of each page"
                description="Repeats header row automatically on continuation pages"
                checked={repeatHeader}
                onChange={(v) => { setRepeatHeader(v); markDirty('repeatHeader'); }}
                size="md"
                className="w-full py-2 border-t border-slate-100 dark:border-slate-700/50"
              />
            </div>
          )}

          {activeTab === 'column' && (
            <div className="space-y-4">
              <SmartToggle
                label="Preferred Width"
                checked={specifyColWidth}
                onChange={(v) => { setSpecifyColWidth(v); markDirty('colWidth'); }}
                className="w-full"
              />
              {specifyColWidth && (
                <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900/40 p-3 rounded-lg border border-slate-200/70 dark:border-slate-700/50">
                  <input
                    type="number"
                    value={colWidthVal}
                    onChange={(e) => { setColWidthVal(Math.max(1, parseInt(e.target.value, 10) || 1)); markDirty('colWidth'); }}
                    className="w-24 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded py-1.5 px-2 text-slate-700 dark:text-slate-200"
                    min="1"
                  />
                  <div className="w-20">
                    <SmartSelect
                      ariaLabel="Column width unit"
                      value={colWidthUnit}
                      onChange={(val) => { setColWidthUnit(val as 'px' | '%'); markDirty('colWidth'); }}
                      size="xs"
                      menuWidth={84}
                      options={[
                        { value: 'px', label: 'px' },
                        { value: '%', label: '%' },
                      ]}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'cell' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                  Vertical Alignment
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Top', value: 'top' },
                    { label: 'Center', value: 'middle' },
                    { label: 'Bottom', value: 'bottom' }
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => { setVerticalAlign(opt.value as any); markDirty('verticalAlign'); }}
                      className={`py-1.5 px-3 rounded-lg text-sm border font-medium transition-all ${
                        verticalAlign === opt.value
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'bg-white dark:bg-slate-700/30 border-slate-200 dark:border-slate-650 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Cell Margins
                  </label>
                  <button
                    type="button"
                    onClick={() => { setCustomCellPadding(!customCellPadding); markDirty('padding'); }}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
                  >
                    {customCellPadding ? 'Use Presets' : 'Specify Custom'}
                  </button>
                </div>
                {!customCellPadding ? (
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'Small', value: 'small' },
                      { label: 'Medium', value: 'medium' },
                      { label: 'Large', value: 'large' }
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => { setCellPadding(opt.value as any); markDirty('padding'); }}
                        className={`py-1.5 px-3 rounded-lg text-sm border font-medium transition-all ${
                          cellPadding === opt.value
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'bg-white dark:bg-slate-700/30 border-slate-200 dark:border-slate-650 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-900/40 p-2.5 rounded-lg border border-slate-200/70 dark:border-slate-700/50">
                    <div>
                      <span className="block text-[11px] font-medium text-slate-400 mb-1">Top & Bottom (px)</span>
                      <input
                        type="number"
                        value={padTopBottom}
                        onChange={(e) => { setPadTopBottom(Math.max(0, parseInt(e.target.value, 10) || 0)); markDirty('padding'); }}
                        className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-1 px-2 text-slate-700 dark:text-slate-200"
                        min="0"
                        max="50"
                      />
                    </div>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-400 mb-1">Left & Right (px)</span>
                      <input
                        type="number"
                        value={padLeftRight}
                        onChange={(e) => { setPadLeftRight(Math.max(0, parseInt(e.target.value, 10) || 0)); markDirty('padding'); }}
                        className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-1 px-2 text-slate-700 dark:text-slate-200"
                        min="0"
                        max="50"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'options' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                  Header Row Fill
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {[
                    { label: 'None', value: 'transparent' },
                    { label: 'Gray', value: '#f1f5f9' },
                    { label: 'Blue', value: '#eff6ff' },
                    { label: 'Red', value: '#fee2e2' },
                    { label: 'Green', value: '#f0fdf4' }
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => { setHeaderColor(opt.value); markDirty('headerColor'); }}
                      className={`py-1.5 px-1 rounded text-[11px] border transition-all truncate font-medium ${
                        headerColor === opt.value
                          ? 'bg-indigo-600 border-indigo-600 text-white font-semibold'
                          : 'bg-white dark:bg-slate-700/30 border-slate-200 dark:border-slate-650 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <SmartSelect
                  label="Border Color"
                  value={borderColor}
                  onChange={(v) => { setBorderColor(v); markDirty('borders'); }}
                  size="sm"
                  options={[
                    { value: '#000000', label: 'Black', colorSwatch: '#000000' },
                    { value: '#cbd5e1', label: 'Slate Gray', colorSwatch: '#cbd5e1' },
                    { value: '#3b82f6', label: 'Ocean Blue', colorSwatch: '#3b82f6' },
                    { value: '#ef4444', label: 'Coral Red', colorSwatch: '#ef4444' },
                    { value: 'none', label: 'No Borders', colorSwatch: 'none' },
                  ]}
                />
                <SmartSelect
                  label="Border Width"
                  value={borderWidth}
                  disabled={borderColor === 'none'}
                  onChange={(v) => { setBorderWidth(v); markDirty('borders'); }}
                  size="sm"
                  options={[
                    { value: '1px', label: 'Thin (1px)' },
                    { value: '2px', label: 'Thick (2px)' },
                  ]}
                />
              </div>

              <SmartToggle
                label="Alternating Zebra Striping"
                checked={zebraStriping}
                onChange={(v) => { setZebraStriping(v); markDirty('zebraStriping'); }}
                size="md"
                className="w-full py-1.5 border-t border-slate-100 dark:border-slate-700/50"
              />
            </div>
          )}
        </div>
        
        <div className="flex justify-end gap-2 mt-5 border-t border-slate-100 dark:border-slate-700 pt-3 shrink-0">
          <button 
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button 
            type="button"
            onClick={applyProperties}
            className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow transition-colors"
          >
            Apply Changes
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

