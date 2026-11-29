import React from 'react';
import { Plus, PenTool, Trash2 } from 'lucide-react';
import { MenuPortal } from '../../../../../common/MenuPortal';
import {
  BUILTIN_EQUATION_PRESETS,
  deleteSavedEquation,
  EquationPreset,
} from '../../../../../../../utils/equationPresets';
import { insertEquationBox } from './mathUtils';
import { StaticMathPreview } from './EquationTools';

interface EquationGalleryMenuProps {
  id: string;
  isOpen: boolean;
  triggerElement: HTMLElement | null;
  closeMenu: () => void;
  savedEquations: EquationPreset[];
  showScratchpadButton?: boolean;
}

export const EquationGalleryMenu: React.FC<EquationGalleryMenuProps> = ({
  id,
  isOpen,
  triggerElement,
  closeMenu,
  savedEquations,
  showScratchpadButton = false,
}) => {
  return (
    <MenuPortal
      id={id}
      activeMenu={isOpen ? id : null}
      triggerElement={triggerElement}
      closeMenu={closeMenu}
      width="min(500px, calc(100vw - 24px))"
      title="Equations"
    >
      <div className="flex flex-col max-h-[calc(85dvh-8.25rem)] md:max-h-[min(560px,74dvh)] overflow-hidden bg-white dark:bg-slate-800 rounded-lg">
        <div className="overflow-y-auto overscroll-contain flex-1 min-h-0">
          {savedEquations.length > 0 && (
            <>
              <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Saved Equations
              </div>
              <div className="p-2 space-y-1.5 border-b border-slate-200 dark:border-slate-700">
                {savedEquations.map((preset) => (
                  <div key={preset.id} className="flex items-stretch gap-1.5 group">
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        insertEquationBox(preset.latex, 'inline');
                        closeMenu();
                      }}
                      aria-label={`${preset.title}: ${preset.preview}`}
                      className="flex-1 min-w-0 text-left px-3 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700/80 hover:border-blue-400 dark:hover:border-blue-600 hover:bg-blue-50/70 dark:hover:bg-blue-900/25 transition-all"
                    >
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 group-hover:text-blue-700 dark:group-hover:text-blue-300 break-words whitespace-normal leading-snug">
                        {preset.title}
                      </div>
                      <div className="mt-1.5 py-1 text-slate-900 dark:text-white flex items-center justify-start">
                        <StaticMathPreview latex={preset.latex} align="start" />
                      </div>
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSavedEquation(preset.id);
                      }}
                      className="px-2.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 opacity-100 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 transition-opacity flex items-center justify-center shrink-0"
                      title="Delete saved equation"
                      aria-label={`Delete ${preset.title}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Built-In Equations
          </div>
          <div className="p-2 space-y-1.5">
            {BUILTIN_EQUATION_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  insertEquationBox(preset.latex, 'inline');
                  closeMenu();
                }}
                aria-label={`${preset.title}: ${preset.preview}`}
                className="w-full text-left px-3 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 hover:border-blue-400 dark:hover:border-blue-600 hover:bg-blue-50/70 dark:hover:bg-blue-900/25 transition-all group"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 group-hover:text-blue-700 dark:group-hover:text-blue-300 break-words whitespace-normal leading-snug">
                    {preset.title}
                  </span>
                  <span className="text-[10.5px] text-slate-400 dark:text-slate-400 break-words whitespace-normal">
                    {preset.description}
                  </span>
                </div>
                <div className="mt-1.5 py-1 text-slate-900 dark:text-white flex items-center justify-start">
                  <StaticMathPreview latex={preset.latex} align="start" />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="p-2.5 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 space-y-1.5 shrink-0">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              insertEquationBox('', 'inline');
              closeMenu();
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
          >
            <Plus size={14} />
            <span>Insert New Equation (Alt+=)</span>
          </button>
          {showScratchpadButton && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                closeMenu();
                window.dispatchEvent(new CustomEvent('prodoc:open-equation-scratchpad'));
              }}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors"
            >
              <PenTool size={13} />
              <span>Equation Scratchpad...</span>
            </button>
          )}
        </div>
      </div>
    </MenuPortal>
  );
};
