import React, { useState, useRef } from 'react';
import { Plus } from 'lucide-react';
import { useDrawTab } from '../DrawTabContext';
import { MenuPortal } from '../../../common/MenuPortal';
import type { PenType } from './PenTool';

const COLOR_PRESETS = [
  { name: 'Emerald', body: '#059669', accent: '#047857', tip: '#059669' },
  { name: 'Violet', body: '#7c3aed', accent: '#5b21b6', tip: '#7c3aed' },
  { name: 'Amber', body: '#d97706', accent: '#b45309', tip: '#d97706' },
  { name: 'Teal', body: '#0d9488', accent: '#0f766e', tip: '#0d9488' },
  { name: 'Rose', body: '#e11d48', accent: '#be123c', tip: '#e11d48' },
  { name: 'Cyan', body: '#0284c7', accent: '#0369a1', tip: '#0284c7' },
];

export const AddPenTool: React.FC = () => {
  const { activeMenu, menuPos, triggerElement, toggleMenu, closeMenu, registerTrigger, addCustomPen } = useDrawTab();
  const menuId = 'draw_add_pen_menu';
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [penType, setPenType] = useState<PenType>('pen');
  const [colorIdx, setColorIdx] = useState(0);

  const handleAdd = () => {
    const preset = COLOR_PRESETS[colorIdx] || COLOR_PRESETS[0];
    const typeLabel = penType === 'highlighter' ? 'Highlighter' : penType === 'pencil' ? 'Pencil' : 'Pen';
    addCustomPen({
      type: penType,
      label: `${preset.name} ${typeLabel}`,
      colors: { body: preset.body, accent: preset.accent, tip: preset.tip },
    });
    closeMenu();
  };

  return (
    <div className="h-full flex items-center pl-2">
      <button
        ref={(el) => {
          btnRef.current = el;
          registerTrigger(menuId, el);
        }}
        type="button"
        className="flex flex-col items-center justify-center w-8 h-8 text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700 hover:border-blue-300 transition-colors shadow-xs"
        title="Add Custom Pen"
        onClick={() => toggleMenu(menuId)}
        onMouseDown={(e) => e.preventDefault()}
      >
        <Plus size={16} />
      </button>

      <MenuPortal
        id={menuId}
        activeMenu={activeMenu}
        triggerElement={triggerElement}
        menuPos={menuPos}
        closeMenu={closeMenu}
        width={240}
        title="Add Pen Tool"
      >
        <div className="p-3 space-y-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">Style</div>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  ['pen', 'Pen'],
                  ['pencil', 'Pencil'],
                  ['highlighter', 'Highlight'],
                ] as [PenType, string][]
              ).map(([t, label]) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setPenType(t)}
                  className={`px-2 py-1 text-xs rounded border ${
                    penType === t
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Ink Color</div>
            <div className="flex items-center gap-2">
              {COLOR_PRESETS.map((c, idx) => (
                <button
                  key={c.name}
                  type="button"
                  title={c.name}
                  onClick={() => setColorIdx(idx)}
                  className={`w-6 h-6 rounded-full border ${
                    colorIdx === idx ? 'ring-2 ring-indigo-500 ring-offset-1 border-white' : 'border-slate-300'
                  }`}
                  style={{ backgroundColor: c.body }}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="w-full py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            Add to Pens Tray
          </button>
        </div>
      </MenuPortal>
    </div>
  );
};