import React, { useCallback, useRef, useState } from 'react';
import {
  Shapes,
  Type,
  PaintBucket,
  PenTool,
  RotateCw,
  FlipHorizontal2,
  FlipVertical2,
  Trash2,
  Sparkles,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  ChevronDown,
} from 'lucide-react';
import { useEditor } from '@/contexts/EditorContext';
import { MenuPortal } from '@/components/ribbon/common/MenuPortal';
import {
  MS_WORD_SHAPE_PRESETS,
  SHAPE_CATEGORIES,
  SHAPE_COLOR_SWATCHES,
  ShapeAlignMode,
  ShapeDashStyle,
  ShapeDef,
  ShapeFillMode,
  shapeSupportsInnerText,
} from '@/utils/shapeEngine';

export const ShapeFormatTab: React.FC = () => {
  const {
    activeShape,
    updateActiveShape,
    focusActiveShapeText,
    deleteActiveShape,
  } = useEditor();

  const [openMenu, setOpenMenu] = useState<'change' | 'outline' | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const changeBtnRef = useRef<HTMLButtonElement | null>(null);
  const outlineBtnRef = useRef<HTMLButtonElement | null>(null);

  const openAnchoredMenu = useCallback((id: 'change' | 'outline', btn: HTMLButtonElement | null) => {
    if (!btn) return;
    setOpenMenu((prev) => {
      if (prev === id) return null;
      triggerRef.current = btn;
      const r = btn.getBoundingClientRect();
      setMenuPos({ top: r.bottom + 6, left: r.left });
      return id;
    });
  }, []);

  if (!activeShape) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
        <Shapes className="w-4 h-4 text-blue-500" />
        <span>Select any shape or text box in the document to format it.</span>
      </div>
    );
  }

  const canEditText = shapeSupportsInnerText(activeShape.shapeId) || activeShape.shapeId === 'TextBox';

  return (
    <div className="flex items-stretch h-full select-none">
      {/* Group 1: Insert / Change Shape & Edit Text */}
      <div className="prodoc-ribbon-section relative flex flex-col justify-between px-2.5 py-1">
        <div className="flex items-center gap-1.5 flex-1">
          <button
            ref={changeBtnRef}
            type="button"
            onClick={() => openAnchoredMenu('change', changeBtnRef.current)}
            onMouseDown={(e) => e.preventDefault()}
            className="flex flex-col items-center justify-center px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-medium gap-0.5 transition-colors"
            title="Change Shape geometry while keeping styles and text"
          >
            <div className="flex items-center gap-0.5">
              <Shapes className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </div>
            <span className="whitespace-nowrap">Change Shape</span>
          </button>

          <button
            type="button"
            disabled={!canEditText}
            onClick={() => focusActiveShapeText?.()}
            onMouseDown={(e) => e.preventDefault()}
            className={`flex flex-col items-center justify-center px-2.5 py-1 rounded-md border text-[11px] font-medium gap-0.5 transition-colors ${
              canEditText
                ? 'border-slate-200 dark:border-slate-700 hover:bg-indigo-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                : 'border-transparent text-slate-400 opacity-50 cursor-not-allowed'
            }`}
            title={canEditText ? 'Type or edit text inside this shape' : 'Connector lines do not contain text'}
          >
            <Type className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span className="whitespace-nowrap">Edit Text</span>
          </button>
        </div>
        <div className="text-[10px] text-center text-slate-400 font-medium tracking-wide">Insert Shapes</div>
      </div>

      {/* Group 2: Shape Styles, Fill & Outline */}
      <div className="prodoc-ribbon-section relative flex flex-col justify-between px-2.5 py-1">
        <div className="flex items-center gap-2 flex-1">
          {/* Quick MS Word Preset Gallery */}
          <div className="grid grid-cols-4 gap-1 p-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50">
            {MS_WORD_SHAPE_PRESETS.map((preset) => {
              const isCurrent =
                activeShape.strokeColor === preset.strokeColor &&
                activeShape.fillMode === preset.fillMode &&
                activeShape.shadow === preset.shadow;
              const swatchColor = preset.strokeColor === 'currentColor' ? '#334155' : preset.strokeColor;
              const fillBg =
                preset.fillMode === 'outline'
                  ? 'transparent'
                  : preset.fillMode === 'solid'
                    ? swatchColor
                    : `${swatchColor}26`;
              return (
                <button
                  key={preset.id}
                  type="button"
                  title={preset.label}
                  aria-label={preset.label}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() =>
                    updateActiveShape?.({
                      strokeColor: preset.strokeColor,
                      fillMode: preset.fillMode,
                      strokeWidth: preset.strokeWidth,
                      shadow: preset.shadow,
                    })
                  }
                  className={`w-5 h-4 rounded-[3px] border-2 transition-transform ${
                    isCurrent ? 'ring-2 ring-indigo-500 ring-offset-1 scale-105' : 'hover:scale-105'
                  }`}
                  style={{
                    borderColor: swatchColor,
                    backgroundColor: fillBg,
                  }}
                />
              );
            })}
          </div>

          {/* Fill Mode + Colors */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1">
              <PaintBucket className="w-3.5 h-3.5 text-slate-500 mr-0.5" />
              {([
                { id: 'outline', label: 'No Fill' },
                { id: 'tinted', label: 'Soft' },
                { id: 'solid', label: 'Solid' },
              ] as { id: ShapeFillMode; label: string }[]).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => updateActiveShape?.({ fillMode: m.id })}
                  className={`px-1.5 py-0.5 text-[10px] rounded border font-medium transition-colors ${
                    activeShape.fillMode === m.id
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1">
              {SHAPE_COLOR_SWATCHES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  title={c.label}
                  aria-label={`Shape color ${c.label}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => updateActiveShape?.({ strokeColor: c.value })}
                  className={`w-4 h-4 rounded-full border transition-transform ${
                    activeShape.strokeColor === c.value
                      ? 'ring-2 ring-indigo-500 ring-offset-1 border-white scale-110'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                  style={{ backgroundColor: c.swatch }}
                />
              ))}
            </div>
          </div>

          {/* Shape Outline & Shadow */}
          <div className="flex items-center gap-1">
            <button
              ref={outlineBtnRef}
              type="button"
              onClick={() => openAnchoredMenu('outline', outlineBtnRef.current)}
              onMouseDown={(e) => e.preventDefault()}
              className="flex flex-col items-center justify-center px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-medium gap-0.5"
              title="Outline Weight and Dash Style"
            >
              <div className="flex items-center gap-0.5">
                <PenTool className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </div>
              <span className="whitespace-nowrap">Outline</span>
            </button>

            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => updateActiveShape?.((prev) => ({ ...prev, shadow: !prev.shadow }))}
              className={`flex flex-col items-center justify-center px-2 py-1 rounded-md border text-[11px] font-medium gap-0.5 transition-colors ${
                activeShape.shadow
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
              title="Toggle subtle drop shadow effect"
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Shadow</span>
            </button>
          </div>
        </div>
        <div className="text-[10px] text-center text-slate-400 font-medium tracking-wide">Shape Styles</div>
      </div>

      {/* Group 3: Arrange, Align & Rotate */}
      <div className="prodoc-ribbon-section relative flex flex-col justify-between px-2.5 py-1">
        <div className="flex flex-col justify-center gap-1 flex-1">
          <div className="flex items-center gap-1">
            {([
              { id: 'inline', icon: AlignJustify, label: 'Inline with Text' },
              { id: 'left', icon: AlignLeft, label: 'Float Left' },
              { id: 'center', icon: AlignCenter, label: 'Center Block' },
              { id: 'right', icon: AlignRight, label: 'Float Right' },
            ] as { id: ShapeAlignMode; icon: React.ElementType; label: string }[]).map((al) => {
              const Icon = al.icon;
              return (
                <button
                  key={al.id}
                  type="button"
                  title={al.label}
                  aria-label={al.label}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => updateActiveShape?.({ align: al.id })}
                  className={`p-1 rounded border transition-colors ${
                    activeShape.align === al.id
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              title="Rotate Right 90°"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() =>
                updateActiveShape?.((prev) => ({ ...prev, rotation: (prev.rotation + 90) % 360 }))
              }
              className="flex items-center gap-1 px-1.5 py-0.5 text-[10px] rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCw className="w-3 h-3" />
              <span className="tabular-nums">{activeShape.rotation}°</span>
            </button>
            <button
              type="button"
              title="Flip Horizontal"
              aria-label="Flip Horizontal"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => updateActiveShape?.((prev) => ({ ...prev, flipH: !prev.flipH }))}
              className={`p-1 rounded border ${
                activeShape.flipH
                  ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Flip Vertical"
              aria-label="Flip Vertical"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => updateActiveShape?.((prev) => ({ ...prev, flipV: !prev.flipV }))}
              className={`p-1 rounded border ${
                activeShape.flipV
                  ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <FlipVertical2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <div className="text-[10px] text-center text-slate-400 font-medium tracking-wide">Arrange</div>
      </div>

      {/* Group 4: Exact Size & Delete */}
      <div className="prodoc-ribbon-section relative flex flex-col justify-between px-2.5 py-1">
        <div className="flex items-center gap-2 flex-1">
          <div className="flex flex-col gap-1">
            <label className="flex items-center justify-between gap-1.5 text-[10px] text-slate-600 dark:text-slate-300 font-medium">
              <span>W</span>
              <input
                type="number"
                min={24}
                max={720}
                step={4}
                value={Math.round(activeShape.width)}
                onChange={(e) => {
                  const val = Math.max(24, Math.min(720, Number(e.target.value) || 24));
                  updateActiveShape?.({ width: val });
                }}
                className="w-14 px-1.5 py-0.5 text-[11px] tabular-nums rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
              />
            </label>
            <label className="flex items-center justify-between gap-1.5 text-[10px] text-slate-600 dark:text-slate-300 font-medium">
              <span>H</span>
              <input
                type="number"
                min={20}
                max={720}
                step={4}
                value={Math.round(activeShape.height)}
                onChange={(e) => {
                  const val = Math.max(20, Math.min(720, Number(e.target.value) || 20));
                  updateActiveShape?.({ height: val });
                }}
                className="w-14 px-1.5 py-0.5 text-[11px] tabular-nums rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
              />
            </label>
          </div>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => deleteActiveShape?.()}
            className="flex flex-col items-center justify-center px-2 py-1 rounded-md border border-rose-200 dark:border-rose-800/70 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-[11px] font-medium gap-0.5 transition-colors"
            title="Delete selected shape"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete</span>
          </button>
        </div>
        <div className="text-[10px] text-center text-slate-400 font-medium tracking-wide">Size</div>
      </div>

      {/* Anchored Popover: Change Shape */}
      <MenuPortal
        id="shape_change_menu"
        activeMenu={openMenu === 'change' ? 'shape_change_menu' : null}
        triggerElement={triggerRef.current}
        menuPos={menuPos}
        closeMenu={() => setOpenMenu(null)}
        width={320}
        title="Change Shape"
      >
        <div className="p-2.5 max-h-[55vh] overflow-y-auto space-y-2.5">
          {SHAPE_CATEGORIES.map((cat) => (
            <div key={cat.title}>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                {cat.title}
              </div>
              <div className="grid grid-cols-6 sm:grid-cols-8 gap-1">
                {cat.shapes.map((s: ShapeDef) => (
                  <button
                    key={s.id}
                    type="button"
                    title={s.title}
                    aria-label={s.title}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      updateActiveShape?.({ shapeId: s.id, title: s.title });
                      setOpenMenu(null);
                    }}
                    className={`w-8 h-8 flex items-center justify-center rounded-md border p-1 transition-all ${
                      activeShape.shapeId === s.id
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300'
                        : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <svg width="100%" height="100%" viewBox="0 0 2048 2048" fill="currentColor" fillRule="evenodd" stroke="none">
                      <path d={s.path} />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </MenuPortal>

      {/* Anchored Popover: Outline Weight & Dashes */}
      <MenuPortal
        id="shape_outline_menu"
        activeMenu={openMenu === 'outline' ? 'shape_outline_menu' : null}
        triggerElement={triggerRef.current}
        menuPos={menuPos}
        closeMenu={() => setOpenMenu(null)}
        width={220}
        title="Shape Outline"
      >
        <div className="p-2.5 space-y-2.5">
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Weight</div>
            <div className="space-y-1">
              {[1, 1.5, 2, 3, 4.5].map((w) => (
                <button
                  key={w}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    updateActiveShape?.({ strokeWidth: w });
                    setOpenMenu(null);
                  }}
                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-xs ${
                    activeShape.strokeWidth === w
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <span className="tabular-nums">{w} pt</span>
                  <span className="w-20 bg-current rounded-full" style={{ height: `${Math.max(1, Math.round(w))}px` }} />
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-700 pt-2">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Dashes</div>
            <div className="grid grid-cols-3 gap-1">
              {([
                { id: 'solid', label: 'Solid' },
                { id: 'dashed', label: 'Dashed' },
                { id: 'dotted', label: 'Dotted' },
              ] as { id: ShapeDashStyle; label: string }[]).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    updateActiveShape?.({ dashStyle: d.id });
                    setOpenMenu(null);
                  }}
                  className={`px-1.5 py-1 rounded text-[11px] border text-center ${
                    activeShape.dashStyle === d.id
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </MenuPortal>
    </div>
  );
};
