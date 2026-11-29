import React, { useRef } from 'react';
import { Shapes } from 'lucide-react';
import { RibbonButton } from '../../../common/RibbonButton';
import { useDrawTab } from '../DrawTabContext';
import { useEditor } from '../../../../../contexts/EditorContext';
import { MenuPortal } from '../../../common/MenuPortal';

const SNAP_SHAPES = [
  {
    id: 'snap-circle',
    label: 'Circle',
    w: 96,
    h: 96,
    svg: '<svg width="100%" height="100%" viewBox="0 0 100 100" style="width:100%;height:100%;max-width:100%;display:block;"><circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>',
  },
  {
    id: 'snap-rect',
    label: 'Rectangle',
    w: 110,
    h: 76,
    svg: '<svg width="100%" height="100%" viewBox="0 0 110 76" preserveAspectRatio="none" style="width:100%;height:100%;max-width:100%;display:block;"><rect x="6" y="6" width="98" height="64" rx="4" fill="none" stroke="currentColor" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>',
  },
  {
    id: 'snap-triangle',
    label: 'Triangle',
    w: 96,
    h: 90,
    svg: '<svg width="100%" height="100%" viewBox="0 0 100 90" style="width:100%;height:100%;max-width:100%;display:block;"><polygon points="50,8 92,82 8,82" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>',
  },
  {
    id: 'snap-arrow',
    label: 'Arrow',
    w: 120,
    h: 56,
    svg: '<svg width="100%" height="100%" viewBox="0 0 120 56" style="width:100%;height:100%;max-width:100%;display:block;"><line x1="8" y1="28" x2="98" y2="28" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><polyline points="86,14 106,28 86,42" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },
];

export const InkToShapeTool: React.FC = () => {
  const { executeCommand } = useEditor();
  const { inkToShape, toggleInkToShape, activeMenu, menuPos, triggerElement, toggleMenu, closeMenu, registerTrigger } =
    useDrawTab();
  const menuId = 'draw_ink_to_shape_menu';
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const insertSnappedShape = (shape: (typeof SNAP_SHAPES)[number]) => {
    executeCommand(
      'insertHTML',
      `<span class="prodoc-shape" contenteditable="false" style="display:inline-block;width:${shape.w}px;height:${shape.h}px;max-width:100%;vertical-align:middle;margin:6px;">${shape.svg}</span>&nbsp;`
    );
    closeMenu();
  };

  return (
    <div
      ref={(el) => {
        wrapRef.current = el;
        registerTrigger(menuId, el);
      }}
      className="relative h-full flex items-center"
    >
      <RibbonButton
        icon={Shapes}
        label={inkToShape ? 'Ink Snap: On' : 'Ink to Shape'}
        active={inkToShape}
        onClick={() => {
          toggleInkToShape();
          toggleMenu(menuId);
        }}
        title="Toggle Ink-to-Shape recognition and insert snapped vector shapes"
      />
      <MenuPortal
        id={menuId}
        activeMenu={activeMenu}
        triggerElement={triggerElement}
        menuPos={menuPos}
        closeMenu={closeMenu}
        width={250}
        title="Ink to Shape Snap"
      >
        <div className="p-2.5 space-y-2">
          <div className="flex items-center justify-between text-xs px-1">
            <span className="text-slate-600 dark:text-slate-300">Geometry Snap Mode</span>
            <button
              type="button"
              onClick={toggleInkToShape}
              className={`px-2 py-0.5 rounded font-semibold text-[11px] ${
                inkToShape
                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {inkToShape ? 'Enabled' : 'Disabled'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {SNAP_SHAPES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => insertSnappedShape(s)}
                className="flex flex-col items-center gap-1 p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/40 text-xs text-slate-700 dark:text-slate-200"
              >
                <div className="w-8 h-8 flex items-center justify-center" dangerouslySetInnerHTML={{ __html: s.svg }} />
                <span className="text-[11px]">{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      </MenuPortal>
    </div>
  );
};