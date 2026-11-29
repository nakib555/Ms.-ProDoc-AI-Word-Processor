import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FileText, X } from 'lucide-react';

interface ConvertToTextModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (separator: 'paragraph' | 'tabs' | 'commas' | string) => void;
}

export const ConvertToTextModal: React.FC<ConvertToTextModalProps> = ({
  isOpen,
  onClose,
  onApply,
}) => {
  const [choice, setChoice] = useState<'paragraph' | 'tabs' | 'commas' | 'other'>('tabs');
  const [customSep, setCustomSep] = useState('-');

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
      aria-label="Convert Table to Text"
      data-modal-backdrop="true"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-xs sm:max-w-sm border border-slate-200 dark:border-slate-700 p-4 sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-base font-bold text-slate-800 dark:text-white">Convert Table to Text</h2>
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

        <div className="space-y-3">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Separate text with
          </div>
          <div className="space-y-1.5" role="radiogroup" aria-label="Text separator">
            {(
              [
                { value: 'paragraph', label: 'Paragraph marks' },
                { value: 'tabs', label: 'Tabs' },
                { value: 'commas', label: 'Commas' },
                { value: 'other', label: 'Other' },
              ] as const
            ).map((opt) => {
              const selected = choice === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setChoice(opt.value)}
                  className={`w-full text-left px-3 py-2 rounded-lg border text-xs font-medium transition-all flex items-center justify-between gap-2 ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <span>{opt.label}</span>
                  {opt.value === 'other' && selected && (
                    <input
                      type="text"
                      maxLength={8}
                      value={customSep}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => setCustomSep(e.target.value)}
                      className="w-16 px-2 py-0.5 text-xs border border-indigo-300 dark:border-indigo-700 rounded bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                      aria-label="Custom separator"
                    />
                  )}
                </button>
              );
            })}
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
              onApply(choice === 'other' ? customSep || ' ' : choice);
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
