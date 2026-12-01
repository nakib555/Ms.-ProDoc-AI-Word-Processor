import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Plus, ArrowLeft, ArrowRight, ArrowUp, ArrowDown,
  FlipHorizontal2, ListTree, Palette, Sparkles, RotateCcw,
  Type, Shapes, LayoutGrid, ChevronDown, UserPlus, Trash2
} from 'lucide-react';
import { useEditor } from '../../../../../contexts/EditorContext';
import { RibbonSection } from '../../../common/RibbonSection';
import { MenuPortal } from '../../../common/MenuPortal';
import {
  SMARTART_LAYOUTS,
  SMARTART_PALETTES,
  SMARTART_STYLES,
  SmartArtLayoutId,
  addSmartArtNode,
  countAllNodes,
  demoteSmartArtNode,
  moveSmartArtNode,
  promoteSmartArtNode,
  removeSmartArtNode,
  renderSmartArtPreviewSVG,
  resetSmartArtGraphic,
  toggleSmartArtRtl,
} from '../../../../../utils/smartArtEngine';

export const SmartArtDesignTab: React.FC = () => {
  const {
    activeSmartArt,
    activeSmartArtNodeId,
    setActiveSmartArtNodeId,
    applySmartArtConfig,
    openSmartArtDialog,
    convertActiveSmartArt,
    deleteActiveSmartArt,
  } = useEditor();

  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const [triggerEl, setTriggerEl] = useState<HTMLElement | null>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    let lastW = window.innerWidth;
    const onResize = () => {
      if (Math.abs(window.innerWidth - lastW) >= 2) {
        lastW = window.innerWidth;
        setActiveMenu(null);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const toggleMenu = useCallback((id: string) => {
    setActiveMenu((prev) => {
      if (prev === id) return null;
      const el = triggerRefs.current[id];
      if (el) {
        const rect = el.getBoundingClientRect();
        setMenuPos({ top: rect.bottom, left: rect.left });
        setTriggerEl(el);
      }
      return id;
    });
  }, []);

  const closeMenu = useCallback(() => setActiveMenu(null), []);

  const flattenedNodes = React.useMemo(() => {
    const out: Array<{ id: string; label: string }> = [];
    const walk = (list: NonNullable<typeof activeSmartArt>['nodes'], prefix = '') => {
      list.forEach((n) => {
        out.push({ id: n.id, label: `${prefix}${n.text || 'Untitled Shape'}` });
        if (n.children && n.children.length > 0) {
          walk(n.children, `${prefix}↳ `);
        }
      });
    };
    if (activeSmartArt?.nodes) walk(activeSmartArt.nodes);
    return out;
  }, [activeSmartArt]);

  const firstNodeId = activeSmartArt?.nodes?.[0]?.id ?? null;
  const targetNodeId =
    activeSmartArtNodeId && flattenedNodes.some((n) => n.id === activeSmartArtNodeId)
      ? activeSmartArtNodeId
      : firstNodeId;

  const categoryLayouts = activeSmartArt
    ? SMARTART_LAYOUTS.filter((l) => l.category === activeSmartArt.category)
    : SMARTART_LAYOUTS.slice(0, 4);

  const runMutation = (fn: () => void) => {
    if (!activeSmartArt) {
      openSmartArtDialog('create');
      return;
    }
    fn();
  };

  return (
    <div className="flex items-stretch h-full">
      {/* Group 1: Create Graphic */}
      <RibbonSection title="Create Graphic">
        <div className="flex items-center gap-1 h-full">
          <div className="relative">
            <button
              ref={(el) => {
                triggerRefs.current['sa_add_shape'] = el;
              }}
              type="button"
              onClick={() => toggleMenu('sa_add_shape')}
              onMouseDown={(e) => e.preventDefault()}
              className="flex flex-col items-center justify-center px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors min-w-[60px]"
              title="Add Shape to SmartArt"
            >
              <Plus size={18} className="text-emerald-600 dark:text-emerald-400 mb-0.5" />
              <span className="text-[11px] font-medium flex items-center gap-0.5 whitespace-nowrap">
                Add Shape <ChevronDown size={10} />
              </span>
            </button>
            <MenuPortal
              id="sa_add_shape"
              activeMenu={activeMenu}
              triggerElement={triggerEl}
              menuPos={menuPos}
              closeMenu={closeMenu}
              width={210}
              title="Add Shape"
            >
              <div className="py-1 flex flex-col">
                {[
                  { label: 'Add Shape After', pos: 'after' as const },
                  { label: 'Add Shape Before', pos: 'before' as const },
                  { label: 'Add Shape Above', pos: 'above' as const },
                  { label: 'Add Shape Below', pos: 'below' as const },
                  ...(activeSmartArt?.category === 'hierarchy'
                    ? [{ label: 'Add Assistant', pos: 'assistant' as const }]
                    : []),
                ].map((opt) => (
                  <button
                    key={opt.pos}
                    type="button"
                    onClick={() => {
                      runMutation(() => {
                        if (!activeSmartArt) return;
                        applySmartArtConfig(
                          addSmartArtNode(activeSmartArt, targetNodeId, opt.pos),
                          'update'
                        );
                      });
                      closeMenu();
                    }}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                  >
                    {opt.pos === 'assistant' ? <UserPlus size={13} /> : <Plus size={13} />}
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </MenuPortal>
          </div>

          <button
            type="button"
            onClick={() => openSmartArtDialog(activeSmartArt ? 'edit' : 'create')}
            onMouseDown={(e) => e.preventDefault()}
            className="flex flex-col items-center justify-center px-2.5 py-1.5 rounded-lg bg-indigo-50/70 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 transition-colors min-w-[64px]"
            title="Open SmartArt Text Pane & Hierarchy Editor"
          >
            <ListTree size={18} className="mb-0.5" />
            <span className="text-[11px] font-semibold whitespace-nowrap">Text Pane</span>
          </button>

          <div className="grid grid-cols-2 gap-0.5 pl-1">
            <button
              type="button"
              onClick={() =>
                runMutation(() =>
                  activeSmartArt &&
                  targetNodeId &&
                  applySmartArtConfig(promoteSmartArtNode(activeSmartArt, targetNodeId), 'update')
                )
              }
              className="flex items-center gap-1 px-2 py-1 rounded text-[11px] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Promote selected shape"
            >
              <ArrowLeft size={12} /> Promote
            </button>
            <button
              type="button"
              onClick={() =>
                runMutation(() =>
                  activeSmartArt &&
                  targetNodeId &&
                  applySmartArtConfig(moveSmartArtNode(activeSmartArt, targetNodeId, 'up'), 'update')
                )
              }
              className="flex items-center gap-1 px-2 py-1 rounded text-[11px] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Move selected shape up"
            >
              <ArrowUp size={12} /> Move Up
            </button>
            <button
              type="button"
              onClick={() =>
                runMutation(() =>
                  activeSmartArt &&
                  targetNodeId &&
                  applySmartArtConfig(demoteSmartArtNode(activeSmartArt, targetNodeId), 'update')
                )
              }
              className="flex items-center gap-1 px-2 py-1 rounded text-[11px] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Demote selected shape"
            >
              <ArrowRight size={12} /> Demote
            </button>
            <button
              type="button"
              onClick={() =>
                runMutation(() =>
                  activeSmartArt &&
                  targetNodeId &&
                  applySmartArtConfig(moveSmartArtNode(activeSmartArt, targetNodeId, 'down'), 'update')
                )
              }
              className="flex items-center gap-1 px-2 py-1 rounded text-[11px] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Move selected shape down"
            >
              <ArrowDown size={12} /> Move Down
            </button>
          </div>

          <div className="flex flex-col gap-0.5 pl-1">
            {flattenedNodes.length > 0 && (
              <select
                aria-label="Target SmartArt shape"
                value={targetNodeId || ''}
                onChange={(e) => setActiveSmartArtNodeId(e.target.value)}
                onMouseDown={(e) => e.stopPropagation()}
                title="Target shape for ribbon actions"
                className="max-w-[116px] px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[10px] font-medium text-slate-700 dark:text-slate-200 outline-none truncate"
              >
                {flattenedNodes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() =>
                runMutation(() =>
                  activeSmartArt && applySmartArtConfig(toggleSmartArtRtl(activeSmartArt), 'update')
                )
              }
              className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] transition-colors ${
                activeSmartArt?.rtl
                  ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-semibold'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              title="Flip Right to Left"
            >
              <FlipHorizontal2 size={12} /> Right to Left
            </button>
            <button
              type="button"
              disabled={!activeSmartArt || countAllNodes(activeSmartArt.nodes) <= 1}
              onClick={() =>
                runMutation(() => {
                  if (!activeSmartArt || !targetNodeId) return;
                  const updated = removeSmartArtNode(activeSmartArt, targetNodeId);
                  applySmartArtConfig(updated, 'update');
                  setActiveSmartArtNodeId(updated.nodes[0]?.id ?? null);
                })
              }
              className="flex items-center gap-1 px-2 py-1 rounded text-[11px] text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-40"
              title="Remove Selected Shape"
            >
              <Trash2 size={12} /> Delete Shape
            </button>
          </div>
        </div>
      </RibbonSection>

      {/* Group 2: Layouts */}
      <RibbonSection title="Layouts">
        <div className="flex items-center gap-1.5 h-full">
          {categoryLayouts.slice(0, 4).map((layout) => {
            const isSelected = activeSmartArt?.layoutId === layout.id;
            const svg = renderSmartArtPreviewSVG(layout.id, activeSmartArt?.paletteId || 'colorful-accent');
            return (
              <button
                key={layout.id}
                type="button"
                onClick={() => {
                  if (!activeSmartArt) {
                    openSmartArtDialog('create');
                    return;
                  }
                  applySmartArtConfig(
                    {
                      ...activeSmartArt,
                      layoutId: layout.id as SmartArtLayoutId,
                      category: layout.category,
                      title: layout.name,
                    },
                    'update'
                  );
                }}
                onMouseDown={(e) => e.preventDefault()}
                title={layout.name}
                className={`w-16 h-14 p-1 rounded-lg border flex flex-col items-center justify-center transition-all ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 ring-2 ring-indigo-500/25'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-300'
                }`}
              >
                <div
                  className="w-full h-9 overflow-hidden flex items-center justify-center"
                  dangerouslySetInnerHTML={{ __html: svg }}
                />
                <span className="text-[9px] text-slate-600 dark:text-slate-300 truncate w-full text-center mt-0.5">
                  {layout.name.split(' ')[0]}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => openSmartArtDialog(activeSmartArt ? 'edit' : 'create')}
            className="flex flex-col items-center justify-center px-2 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
            title="More SmartArt Layouts"
          >
            <LayoutGrid size={16} className="text-indigo-500 mb-0.5" />
            <span className="text-[10px] font-medium whitespace-nowrap">More Layouts</span>
          </button>
        </div>
      </RibbonSection>

      {/* Group 3: SmartArt Styles */}
      <RibbonSection title="SmartArt Styles">
        <div className="flex items-center gap-1.5 h-full">
          <div className="relative">
            <button
              ref={(el) => {
                triggerRefs.current['sa_colors'] = el;
              }}
              type="button"
              onClick={() => toggleMenu('sa_colors')}
              onMouseDown={(e) => e.preventDefault()}
              className="flex flex-col items-center justify-center px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors min-w-[68px]"
              title="Change SmartArt Color Palette"
            >
              <Palette size={18} className="text-fuchsia-500 mb-0.5" />
              <span className="text-[11px] font-medium flex items-center gap-0.5 whitespace-nowrap">
                Change Colors <ChevronDown size={10} />
              </span>
            </button>
            <MenuPortal
              id="sa_colors"
              activeMenu={activeMenu}
              triggerElement={triggerEl}
              menuPos={menuPos}
              closeMenu={closeMenu}
              width={250}
              title="Change Colors"
            >
              <div className="p-2 space-y-1 max-h-72 overflow-y-auto">
                {SMARTART_PALETTES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      if (activeSmartArt) {
                        applySmartArtConfig({ ...activeSmartArt, paletteId: p.id }, 'update');
                      }
                      closeMenu();
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs text-left transition-colors ${
                      activeSmartArt?.paletteId === p.id
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <span className="truncate">{p.name}</span>
                    <div className="flex items-center gap-0.5 shrink-0">
                      {p.swatches.slice(0, 4).map((hex, i) => (
                        <span key={i} className="w-3 h-3 rounded-xs" style={{ backgroundColor: hex }} />
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </MenuPortal>
          </div>

          <div className="grid grid-cols-3 gap-1">
            {SMARTART_STYLES.map((st) => {
              const active = activeSmartArt?.styleId === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    if (activeSmartArt) {
                      applySmartArtConfig({ ...activeSmartArt, styleId: st.id }, 'update');
                    }
                  }}
                  title={st.description}
                  className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium border transition-colors ${
                    active
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-400'
                  }`}
                >
                  <Sparkles size={10} />
                  <span className="truncate">{st.name.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </RibbonSection>

      {/* Group 4: Reset & Convert */}
      <RibbonSection title="Reset" showSeparator={false}>
        <div className="flex items-center gap-1 h-full">
          <button
            type="button"
            onClick={() =>
              runMutation(() =>
                activeSmartArt && applySmartArtConfig(resetSmartArtGraphic(activeSmartArt), 'update')
              )
            }
            className="flex flex-col items-center justify-center px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
            title="Reset Graphic Style & Colors"
          >
            <RotateCcw size={16} className="text-amber-600 dark:text-amber-400 mb-0.5" />
            <span className="text-[11px] font-medium whitespace-nowrap">Reset Graphic</span>
          </button>

          <div className="flex flex-col gap-0.5">
            <button
              type="button"
              onClick={() => convertActiveSmartArt('text')}
              className="flex items-center gap-1.5 px-2 py-1 rounded text-[11px] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              title="Convert SmartArt to Bulleted Text"
            >
              <Type size={12} /> Convert to Text
            </button>
            <button
              type="button"
              onClick={() => convertActiveSmartArt('shapes')}
              className="flex items-center gap-1.5 px-2 py-1 rounded text-[11px] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              title="Convert SmartArt to Standalone Shapes"
            >
              <Shapes size={12} /> Convert to Shapes
            </button>
            <button
              type="button"
              disabled={!activeSmartArt}
              onClick={deleteActiveSmartArt}
              className="flex items-center gap-1.5 px-2 py-1 rounded text-[11px] text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-40 whitespace-nowrap"
              title="Delete Entire SmartArt Graphic"
            >
              <Trash2 size={12} /> Delete Graphic
            </button>
          </div>
        </div>
      </RibbonSection>
    </div>
  );
};
