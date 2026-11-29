import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpDown } from 'lucide-react';
import { SmartSelect } from '../ui/SmartSelect';
import { SmartToggle } from '../ui/SmartToggle';
import { buildTableGrid, TableSortCriterion } from '../../utils/tableUtils';

interface SortModalProps {
  isOpen: boolean;
  table?: HTMLTableElement | null;
  sortColIndex: number;
  sortDirection: 'asc' | 'desc';
  setSortDirection: (dir: 'asc' | 'desc') => void;
  sortExcludeHeader: boolean;
  setSortExcludeHeader: (exclude: boolean) => void;
  sortType: 'auto' | 'text' | 'number' | 'date';
  setSortType: (type: 'auto' | 'text' | 'number' | 'date') => void;
  onClose: () => void;
  onApply: (criteria?: TableSortCriterion[], excludeHeader?: boolean) => void;
}

export const SortModal: React.FC<SortModalProps> = ({
  isOpen,
  table,
  sortColIndex,
  sortDirection,
  setSortDirection,
  sortExcludeHeader,
  setSortExcludeHeader,
  sortType,
  setSortType,
  onClose,
  onApply,
}) => {
  const [primaryCol, setPrimaryCol] = useState(sortColIndex);
  const [useThenBy, setUseThenBy] = useState(false);
  const [thenCol, setThenCol] = useState(0);
  const [thenType, setThenType] = useState<'auto' | 'text' | 'number' | 'date'>('auto');
  const [thenDir, setThenDir] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    if (isOpen) {
      setPrimaryCol(sortColIndex);
      setUseThenBy(false);
      setThenCol(sortColIndex === 0 ? 1 : 0);
      setThenType('auto');
      setThenDir('asc');
    }
  }, [isOpen, sortColIndex]);

  if (!isOpen) return null;

  const colCount = table ? Math.max(1, buildTableGrid(table).colCount) : Math.max(1, sortColIndex + 1);
  const firstRow = table?.rows[0];
  const colOptions = Array.from({ length: colCount }, (_, idx) => {
    const headerText = sortExcludeHeader && firstRow?.cells[idx]?.textContent?.trim();
    return {
      value: String(idx),
      label: headerText ? `Column ${idx + 1} (${headerText.slice(0, 18)})` : `Column ${idx + 1}`,
    };
  });

  const handleSort = () => {
    const criteria: TableSortCriterion[] = [
      { colIndex: primaryCol, type: sortType, direction: sortDirection },
    ];
    if (useThenBy && colCount > 1) {
      criteria.push({ colIndex: thenCol, type: thenType, direction: thenDir });
    }
    onApply(criteria, sortExcludeHeader);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-200 overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-label="Sort Table"
      data-modal-backdrop="true"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain p-4 sm:p-6 border border-slate-200 dark:border-slate-700"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4 border-b border-slate-100 dark:border-slate-700 pb-3">
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-white">Sort</h2>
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
        
        <div className="space-y-4">
          {/* Sort by */}
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-700 space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Sort by
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <SmartSelect
                label="Column"
                value={String(primaryCol)}
                onChange={(val) => setPrimaryCol(Number(val))}
                size="xs"
                options={colOptions}
              />
              <SmartSelect
                label="Type"
                value={sortType}
                onChange={(val) => setSortType(val as 'auto' | 'text' | 'number' | 'date')}
                size="xs"
                options={[
                  { value: 'auto', label: 'Auto (Smart)' },
                  { value: 'text', label: 'Text' },
                  { value: 'number', label: 'Number' },
                  { value: 'date', label: 'Date' },
                ]}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Ascending (A-Z, 1-9)', value: 'asc' },
                { label: 'Descending (Z-A, 9-1)', value: 'desc' }
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSortDirection(opt.value as 'asc' | 'desc')}
                  className={`py-2 px-2.5 rounded-lg text-xs border font-medium transition-all text-center ${
                    sortDirection === opt.value
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Optional Then by */}
          {colCount > 1 && (
            <div className="space-y-2.5">
              <SmartToggle
                label="Then by (secondary column)"
                checked={useThenBy}
                onChange={setUseThenBy}
                className="w-full"
              />
              {useThenBy && (
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-700 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <SmartSelect
                      label="Column"
                      value={String(thenCol)}
                      onChange={(val) => setThenCol(Number(val))}
                      size="xs"
                      options={colOptions}
                    />
                    <SmartSelect
                      label="Type"
                      value={thenType}
                      onChange={(val) => setThenType(val as 'auto' | 'text' | 'number' | 'date')}
                      size="xs"
                      options={[
                        { value: 'auto', label: 'Auto' },
                        { value: 'text', label: 'Text' },
                        { value: 'number', label: 'Number' },
                        { value: 'date', label: 'Date' },
                      ]}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: 'Ascending', value: 'asc' },
                      { label: 'Descending', value: 'desc' }
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setThenDir(opt.value as 'asc' | 'desc')}
                        className={`py-1.5 px-2.5 rounded-lg text-xs border font-medium transition-all text-center ${
                          thenDir === opt.value
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Header row toggle */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-700/50">
            <SmartToggle
              label="My list has header row"
              description="Excludes first row from sorting"
              checked={sortExcludeHeader}
              onChange={setSortExcludeHeader}
              size="md"
              className="w-full"
            />
          </div>
        </div>
        
        <div className="flex justify-end gap-2 mt-6 border-t border-slate-100 dark:border-slate-700 pt-3">
          <button 
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button 
            type="button"
            onClick={handleSort}
            className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow transition-colors"
          >
            Sort
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

