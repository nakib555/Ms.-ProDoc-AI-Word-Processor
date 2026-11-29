import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Split, X } from 'lucide-react';
import { SmartToggle } from '../../../../../ui/SmartToggle';

interface SplitCellsModalProps {
  isOpen: boolean;
  hasMultiSelection?: boolean;
  onClose: () => void;
  onApply: (cols: number, rows: number, mergeBeforeSplit: boolean) => void;
}

export const SplitCellsModal: React.FC<SplitCellsModalProps> = ({
  isOpen,
  hasMultiSelection = false,
  onClose,
  onApply,
}) => {
  const [cols, setCols] = useState(2);
  const [rows, setRows] = useState(1);
  const [mergeBeforeSplit, setMergeBeforeSplit] = useState(hasMultiSelection);

  useEffect(() => {
    if (isOpen) {
      setCols(2);
      setRows(1);
      setMergeBeforeSplit(hasMultiSelection);
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      document.addEventListener('keydown', onKey);
      return () => document.removeEventListener('keydown', onKey);
    }
  }, [isOpen, hasMultiSelection, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/50 backdrop-blur-sm p-3 sm:p-4 overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-label="Split Cells"
      data-modal-backdrop="true"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-xs sm:max-w-sm border border-slate-200 dark:border-slate-700 p-4 sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <Split className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-base font-bold text-slate-800 dark:text-white">Split Cells</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Number of columns
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={cols}
                onChange={(e) => setCols(Math.max(1, Math.min(10, parseInt(e.target.value, 10) || 1)))}
                className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Number of rows
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={rows}
                onChange={(e) => setRows(Math.max(1, Math.min(10, parseInt(e.target.value, 10) || 1)))}
                className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <SmartToggle
            label="Merge cells before split"
            checked={mergeBeforeSplit}
            onChange={setMergeBeforeSplit}
            disabled={!hasMultiSelection}
            className="w-full py-1"
          />
        </div>

        <div className="flex justify-end gap-2 mt-5 pt-3 border-t border-slate-100 dark:border-slate-700">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(cols, rows, mergeBeforeSplit);
              onClose();
            }}
            className="px-4 py-2 text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm transition-colors"
          >
            Split
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
