import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Trash2, X } from 'lucide-react';

export type DeleteCellsMode = 'shiftLeft' | 'shiftUp' | 'row' | 'col';

interface DeleteCellsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (mode: DeleteCellsMode) => void;
}

const OPTIONS: Array<{ value: DeleteCellsMode; label: string; description: string }> = [
  { value: 'shiftLeft', label: 'Shift cells left', description: 'Removes cell and shifts row cells left' },
  { value: 'shiftUp', label: 'Shift cells up', description: 'Moves lower cells in this column upward' },
  { value: 'row', label: 'Delete entire row', description: 'Removes the full row(s) of the selection' },
  { value: 'col', label: 'Delete entire column', description: 'Removes the full column(s) of the selection' },
];

export const DeleteCellsModal: React.FC<DeleteCellsModalProps> = ({
  isOpen,
  onClose,
  onApply,
}) => {
  const [mode, setMode] = useState<DeleteCellsMode>('shiftLeft');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/50 backdrop-blur-sm p-3 sm:p-4 overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-label="Delete Cells"
      data-modal-backdrop="true"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-xs sm:max-w-sm border border-slate-200 dark:border-slate-700 p-4 sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            <h2 className="text-base font-bold text-slate-800 dark:text-white">Delete Cells</h2>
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

        <div className="space-y-1.5" role="radiogroup" aria-label="Delete cells option">
          {OPTIONS.map((opt) => {
            const selected = mode === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setMode(opt.value)}
                className={`w-full text-left px-3 py-2.5 rounded-lg border transition-all flex items-start gap-2.5 ${
                  selected
                    ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-200'
                }`}
              >
                <span
                  className={`mt-0.5 w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                    selected ? 'border-rose-600' : 'border-slate-400'
                  }`}
                >
                  {selected && <span className="w-2 h-2 rounded-full bg-rose-600" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold">{opt.label}</span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">{opt.description}</span>
                </span>
              </button>
            );
          })}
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
              onApply(mode);
              onClose();
            }}
            className="px-4 py-2 text-xs sm:text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg shadow-sm transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
