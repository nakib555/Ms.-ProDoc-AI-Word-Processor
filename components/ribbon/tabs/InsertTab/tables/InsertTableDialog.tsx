
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { SmartSelect } from '../../../../ui/SmartSelect';

interface InsertTableDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (rows: number, cols: number, autoFit?: 'fixed' | 'contents' | 'window') => void;
}

export const InsertTableDialog: React.FC<InsertTableDialogProps> = ({
  isOpen,
  onClose,
  onInsert
}) => {
  const [rows, setRows] = useState(2);
  const [cols, setCols] = useState(5);
  const [autoFit, setAutoFit] = useState<'fixed' | 'contents' | 'window'>('window');

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/50 backdrop-blur-sm p-3 sm:p-4 overscroll-contain"
      role="dialog"
      aria-modal="true"
      data-modal-backdrop="true"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-sm max-h-[90dvh] overflow-y-auto p-4 sm:p-6 border border-slate-200 dark:border-slate-700"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4 sm:mb-5">
          <h2 className="text-lg sm:text-xl font-bold dark:text-white">Insert Table</h2>
          <button type="button" onClick={onClose} className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 p-1">
            ✕
          </button>
        </div>
        
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Columns:
              </label>
              <input 
                type="number" 
                min="1" 
                max="20"
                value={cols}
                onChange={(e) => setCols(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
                className="w-full px-3 py-2.5 sm:py-2 text-sm border border-slate-200 rounded-lg dark:bg-slate-900 dark:border-slate-700 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Rows:
              </label>
              <input 
                type="number" 
                min="1" 
                max="50"
                value={rows}
                onChange={(e) => setRows(Math.max(1, Math.min(50, parseInt(e.target.value) || 1)))}
                className="w-full px-3 py-2.5 sm:py-2 text-sm border border-slate-200 rounded-lg dark:bg-slate-900 dark:border-slate-700 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <SmartSelect
            label="AutoFit Behavior"
            value={autoFit}
            onChange={(val) => setAutoFit(val as 'fixed' | 'contents' | 'window')}
            size="sm"
            options={[
              { value: 'window', label: 'AutoFit to window (100%)' },
              { value: 'fixed', label: 'Fixed column width' },
              { value: 'contents', label: 'AutoFit to contents' },
            ]}
          />
          
          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-700">
            <button 
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button 
              type="button"
              onClick={() => onInsert(rows, cols, autoFit)}
              className="px-4 py-2 text-sm font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/20"
            >
              Insert Table
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

