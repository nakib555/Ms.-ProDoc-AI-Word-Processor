import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Settings, X } from 'lucide-react';
import { SmartToggle } from '../../../../../ui/SmartToggle';

interface CellMarginsModalProps {
  isOpen: boolean;
  table: HTMLTableElement | null;
  onClose: () => void;
  onApply: (margins: { top: number; bottom: number; left: number; right: number }, spacingPx: number) => void;
}

export const CellMarginsModal: React.FC<CellMarginsModalProps> = ({
  isOpen,
  table,
  onClose,
  onApply,
}) => {
  const [top, setTop] = useState(6);
  const [bottom, setBottom] = useState(6);
  const [left, setLeft] = useState(10);
  const [right, setRight] = useState(10);
  const [allowSpacing, setAllowSpacing] = useState(false);
  const [spacingPx, setSpacingPx] = useState(2);

  useEffect(() => {
    if (!isOpen || !table) return;
    const firstCell = table.querySelector('td, th') as HTMLTableCellElement | null;
    if (firstCell) {
      const cs = typeof window !== 'undefined' ? window.getComputedStyle(firstCell) : null;
      setTop(parseInt(firstCell.style.paddingTop || cs?.paddingTop || '6', 10) || 6);
      setBottom(parseInt(firstCell.style.paddingBottom || cs?.paddingBottom || '6', 10) || 6);
      setLeft(parseInt(firstCell.style.paddingLeft || cs?.paddingLeft || '10', 10) || 10);
      setRight(parseInt(firstCell.style.paddingRight || cs?.paddingRight || '10', 10) || 10);
    }
    const existingSpacing = parseInt(table.style.borderSpacing || '0', 10) || 0;
    setAllowSpacing(table.style.borderCollapse === 'separate' && existingSpacing > 0);
    setSpacingPx(existingSpacing > 0 ? existingSpacing : 2);
  }, [isOpen, table]);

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
      aria-label="Table Options and Cell Margins"
      data-modal-backdrop="true"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-sm border border-slate-200 dark:border-slate-700 p-4 sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-base font-bold text-slate-800 dark:text-white">Cell Margins</h2>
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
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Default cell margins (px)
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Top', val: top, set: setTop },
              { label: 'Bottom', val: bottom, set: setBottom },
              { label: 'Left', val: left, set: setLeft },
              { label: 'Right', val: right, set: setRight },
            ].map((item) => (
              <div key={item.label}>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  {item.label}
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={item.val}
                  onChange={(e) => item.set(Math.max(0, Math.min(60, parseInt(e.target.value, 10) || 0)))}
                  className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-700 space-y-2">
            <SmartToggle
              label="Allow spacing between cells"
              checked={allowSpacing}
              onChange={setAllowSpacing}
              className="w-full"
            />
            {allowSpacing && (
              <div className="flex items-center gap-2 pl-1">
                <label className="text-xs text-slate-600 dark:text-slate-300">Spacing (px):</label>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={spacingPx}
                  onChange={(e) => setSpacingPx(Math.max(1, Math.min(24, parseInt(e.target.value, 10) || 1)))}
                  className="w-20 px-2.5 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                />
              </div>
            )}
          </div>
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
              onApply({ top, bottom, left, right }, allowSpacing ? spacingPx : 0);
              onClose();
            }}
            className="px-4 py-2 text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm transition-colors"
          >
            OK
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
