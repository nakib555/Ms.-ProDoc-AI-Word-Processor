import React, { useCallback, useMemo, useState } from 'react';
import { Shapes, Search } from 'lucide-react';
import { useEditor } from '@/contexts/EditorContext';
import { useInsertTab } from '@/components/ribbon/tabs/InsertTab/InsertTabContext';
import { DropdownButton } from '@/components/ribbon/tabs/InsertTab/common/InsertTools';
import { MenuPortal } from '@/components/ribbon/common/MenuPortal';
import {
  SHAPE_CATEGORIES,
  SHAPE_COLOR_SWATCHES,
  ShapeDef,
  ShapeFillMode,
  ShapeSizePreset,
  ShapeStyleOptions,
  renderShapeHTML,
} from '@/utils/shapeEngine';

export type { ShapeDef, ShapeFillMode, ShapeSizePreset, ShapeStyleOptions };

export const getShapeHtml = (shape: ShapeDef, options: ShapeStyleOptions = {}) =>
  renderShapeHTML(shape, options);

const ShapeItem: React.FC<{
  onClick: () => void;
  path: string;
  title: string;
  accentColor?: string;
}> = React.memo(({ onClick, path, title, accentColor }) => (
  <button
    type="button"
    onClick={onClick}
    onMouseDown={(e) => e.preventDefault()}
    className="w-8 h-8 flex items-center justify-center hover:bg-indigo-50 dark:hover:bg-slate-700 rounded-md border border-transparent hover:border-indigo-300 dark:hover:border-slate-500 transition-all text-slate-700 dark:text-slate-200 p-1"
    style={accentColor && accentColor !== 'currentColor' ? { color: accentColor } : undefined}
    title={title}
    aria-label={title}
  >
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 2048 2048"
      fill="currentColor"
      fillRule="evenodd"
      stroke="none"
      className="pointer-events-none"
    >
      <path d={path} />
    </svg>
  </button>
));

const ShapeCategory: React.FC<{
  title: string;
  shapes: Array<ShapeDef>;
  accentColor: string;
  onInsert: (shape: ShapeDef) => void;
}> = React.memo(({ title, shapes, accentColor, onInsert }) => {
  if (shapes.length === 0) return null;
  return (
    <div className="mb-3 px-1">
      <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
        {title}
      </div>
      <div className="grid grid-cols-6 sm:grid-cols-8 gap-1">
        {shapes.map((shape) => (
          <ShapeItem
            key={shape.id}
            title={shape.title}
            path={shape.path}
            accentColor={accentColor}
            onClick={() => onInsert(shape)}
          />
        ))}
      </div>
    </div>
  );
});

export const ShapesMenu = React.memo<{
  onInsert: (shape: ShapeDef, options?: ShapeStyleOptions) => void;
}>(({ onInsert }) => {
  const [query, setQuery] = useState('');
  const [color, setColor] = useState<string>('currentColor');
  const [fillMode, setFillMode] = useState<ShapeFillMode>('tinted');
  const [size, setSize] = useState<ShapeSizePreset>('md');

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SHAPE_CATEGORIES;
    return SHAPE_CATEGORIES.map((cat) => ({
      ...cat,
      shapes: cat.shapes.filter(
        (s) => s.title.toLowerCase().includes(q) || s.id.toLowerCase().includes(q)
      ),
    })).filter((cat) => cat.shapes.length > 0);
  }, [query]);

  const handleSelectShape = useCallback(
    (shape: ShapeDef) => {
      onInsert(shape, { color, fillMode, size });
    },
    [onInsert, color, fillMode, size]
  );

  return (
    <div className="flex flex-col max-h-[68vh] select-none">
      <div className="p-2.5 border-b border-slate-200 dark:border-slate-700 space-y-2 shrink-0 bg-slate-50/70 dark:bg-slate-800/60">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter shapes (arrow, star, box...)"
            aria-label="Filter shapes"
            className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1" role="group" aria-label="Shape fill style">
            {([
              { id: 'outline', label: 'Outline' },
              { id: 'tinted', label: 'Soft' },
              { id: 'solid', label: 'Solid' },
            ] as const).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setFillMode(m.id)}
                onMouseDown={(e) => e.preventDefault()}
                className={`px-2 py-0.5 text-[10px] font-medium rounded border transition-colors ${
                  fillMode === m.id
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1" role="group" aria-label="Shape color">
            {SHAPE_COLOR_SWATCHES.slice(0, 6).map((c) => (
              <button
                key={c.id}
                type="button"
                title={c.label}
                aria-label={c.label}
                onClick={() => setColor(c.value)}
                onMouseDown={(e) => e.preventDefault()}
                className={`w-4 h-4 rounded-full border transition-transform ${
                  color === c.value
                    ? 'ring-2 ring-indigo-500 ring-offset-1 border-white scale-110'
                    : 'border-slate-300 dark:border-slate-600'
                }`}
                style={{ backgroundColor: c.swatch }}
              />
            ))}
          </div>

          <div className="flex items-center gap-0.5" role="group" aria-label="Shape size">
            {(['sm', 'md', 'lg'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                onMouseDown={(e) => e.preventDefault()}
                className={`px-1.5 py-0.5 text-[10px] font-semibold uppercase rounded border ${
                  size === s
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        className="p-2.5 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700"
        onScroll={(e) => e.stopPropagation()}
      >
        {filteredCategories.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400">
            No shapes matching &ldquo;{query}&rdquo;
          </div>
        ) : (
          filteredCategories.map((cat) => (
            <ShapeCategory
              key={cat.title}
              title={cat.title}
              shapes={cat.shapes}
              accentColor={color}
              onInsert={handleSelectShape}
            />
          ))
        )}
      </div>
    </div>
  );
});

export const ShapesTool: React.FC = () => {
  const { executeCommand } = useEditor();
  const { activeMenu, menuPos, triggerElement, closeMenu } = useInsertTab();
  const menuId = 'shapes_menu';

  const insertShape = useCallback(
    (shape: ShapeDef, options?: ShapeStyleOptions) => {
      const html = getShapeHtml(shape, options);
      executeCommand('insertHTML', html);
      closeMenu();
    },
    [executeCommand, closeMenu]
  );

  return (
    <>
      <DropdownButton
        id={menuId}
        icon={Shapes}
        label="Shapes"
        variant="small"
        iconClassName="text-blue-500"
      />
      <MenuPortal
        id={menuId}
        activeMenu={activeMenu}
        triggerElement={triggerElement}
        menuPos={menuPos}
        closeMenu={closeMenu}
        width={340}
        title="Insert Shapes"
      >
        <ShapesMenu onInsert={insertShape} />
      </MenuPortal>
    </>
  );
};
