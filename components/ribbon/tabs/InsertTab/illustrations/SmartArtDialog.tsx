import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import ReactDOM from 'react-dom';
import {
  X, Plus, Trash2, ArrowUp, ArrowDown, ArrowLeft, ArrowRight,
  FlipHorizontal2, RotateCcw, Palette, Sparkles, Type, Shapes,
  Layers, Check, CornerDownRight, UserPlus
} from 'lucide-react';
import { useEditor } from '../../../../../contexts/EditorContext';
import {
  SMARTART_CATEGORIES,
  SMARTART_LAYOUTS,
  SMARTART_PALETTES,
  SMARTART_STYLES,
  SmartArtCategory,
  SmartArtConfig,
  SmartArtLayoutId,
  SmartArtNode,
  addSmartArtNode,
  cloneSmartArtConfig,
  createDefaultNodesForLayout,
  createDefaultSmartArtConfig,
  demoteSmartArtNode,
  getLayoutDef,
  moveSmartArtNode,
  promoteSmartArtNode,
  removeSmartArtNode,
  renderSmartArtPreviewSVG,
  renderSmartArtSVG,
  resetSmartArtGraphic,
  toggleSmartArtRtl,
  updateSmartArtNodeText,
} from '../../../../../utils/smartArtEngine';
import { getVisualViewportBox } from '../../../../../utils/viewportPosition';

interface SmartArtDialogProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  initialConfig: SmartArtConfig | null;
  onClose: () => void;
}

export const SmartArtDialog: React.FC<SmartArtDialogProps> = ({
  isOpen,
  mode,
  initialConfig,
  onClose,
}) => {
  const { applySmartArtConfig, convertActiveSmartArt } = useEditor();
  const [selectedCategory, setSelectedCategory] = useState<SmartArtCategory | 'all'>('all');
  const [draft, setDraft] = useState<SmartArtConfig>(() =>
    initialConfig ? cloneSmartArtConfig(initialConfig) : createDefaultSmartArtConfig('basic-process', 'process')
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [mobileSection, setMobileSection] = useState<'gallery' | 'text' | 'style'>('gallery');
  const [vpBox, setVpBox] = useState(() => getVisualViewportBox());

  useEffect(() => {
    if (!isOpen) return;
    if (mode === 'edit' && initialConfig) {
      const cloned = cloneSmartArtConfig(initialConfig);
      setDraft(cloned);
      setSelectedCategory(cloned.category);
      setSelectedNodeId(cloned.nodes[0]?.id ?? null);
      setMobileSection('text');
    } else {
      const fresh = createDefaultSmartArtConfig('basic-process', 'process');
      setDraft(fresh);
      setSelectedCategory('all');
      setSelectedNodeId(fresh.nodes[0]?.id ?? null);
      setMobileSection('gallery');
    }
  }, [isOpen, mode, initialConfig]);

  // Keep modal locked inside visualViewport across soft-keyboard resize on mobile/tablet
  useEffect(() => {
    if (!isOpen) return;
    const sync = () => setVpBox(getVisualViewportBox());
    sync();
    const vv = window.visualViewport;
    vv?.addEventListener('resize', sync);
    vv?.addEventListener('scroll', sync);
    window.addEventListener('resize', sync);
    return () => {
      vv?.removeEventListener('resize', sync);
      vv?.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const filteredLayouts = useMemo(() => {
    if (selectedCategory === 'all') return SMARTART_LAYOUTS;
    return SMARTART_LAYOUTS.filter((l) => l.category === selectedCategory);
  }, [selectedCategory]);

  const activeLayoutDef = useMemo(() => getLayoutDef(draft.layoutId), [draft.layoutId]);
  const liveSvg = useMemo(() => renderSmartArtSVG(draft), [draft]);
  const previewContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = previewContainerRef.current;
    if (!container) return;
    container.querySelectorAll('.prodoc-smartart-node[data-node-selected="true"]').forEach((n) => {
      n.removeAttribute('data-node-selected');
    });
    if (selectedNodeId) {
      const target = container.querySelector<HTMLElement>(`.prodoc-smartart-node[data-node-id="${selectedNodeId}"]`);
      target?.setAttribute('data-node-selected', 'true');
    }
  }, [selectedNodeId, liveSvg, isOpen]);

  const handleSelectLayout = useCallback((layoutId: SmartArtLayoutId) => {
    const nextDef = getLayoutDef(layoutId);
    setDraft((prev) => {
      const switchHierarchy = (prev.category === 'hierarchy') !== (nextDef.category === 'hierarchy');
      return {
        ...prev,
        layoutId,
        category: nextDef.category,
        title: nextDef.name,
        nodes: switchHierarchy ? createDefaultNodesForLayout(layoutId) : prev.nodes,
      };
    });
  }, []);

  const handleCommit = useCallback(() => {
    applySmartArtConfig(draft, mode === 'edit' ? 'update' : 'insert');
    onClose();
  }, [applySmartArtConfig, draft, mode, onClose]);

  const renderNodeRows = (nodes: SmartArtNode[], depth = 0): React.ReactNode => {
    return nodes.map((node) => {
      const isSelected = selectedNodeId === node.id;
      return (
        <React.Fragment key={node.id}>
          <div
            onClick={() => setSelectedNodeId(node.id)}
            style={{ paddingLeft: `${8 + depth * 18}px` }}
            className={`group flex flex-col gap-1 pr-2 py-1.5 rounded-lg border transition-colors cursor-pointer ${
              isSelected
                ? 'bg-indigo-50/90 dark:bg-indigo-950/50 border-indigo-400/70 dark:border-indigo-700'
                : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-1.5">
              {depth > 0 && <CornerDownRight size={12} className="text-slate-400 shrink-0" />}
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
              <input
                type="text"
                value={node.text}
                onFocus={() => setSelectedNodeId(node.id)}
                onChange={(e) => setDraft((prev) => updateSmartArtNodeText(prev, node.id, e.target.value))}
                placeholder="Shape heading..."
                aria-label="Shape title"
                className="flex-1 min-w-0 bg-transparent text-xs font-semibold text-slate-800 dark:text-slate-100 outline-none border-b border-transparent focus:border-indigo-500 py-0.5"
              />
              {node.isAssistant && (
                <span className="text-[9px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-900/40 px-1.5 py-0.5 rounded">
                  Asst
                </span>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setDraft((prev) => removeSmartArtNode(prev, node.id));
                }}
                className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors shrink-0"
                title="Remove shape"
                aria-label="Remove shape"
              >
                <Trash2 size={12} />
              </button>
            </div>
            <div style={{ paddingLeft: depth > 0 ? '24px' : '12px' }}>
              <input
                type="text"
                value={node.subtext || ''}
                onFocus={() => setSelectedNodeId(node.id)}
                onChange={(e) => setDraft((prev) => updateSmartArtNodeText(prev, node.id, node.text, e.target.value))}
                placeholder="Supporting detail (optional)"
                aria-label="Shape subtext"
                className="w-full bg-transparent text-[11px] text-slate-500 dark:text-slate-400 outline-none border-b border-transparent focus:border-slate-400"
              />
            </div>
          </div>
          {node.children && node.children.length > 0 && renderNodeRows(node.children, depth + 1)}
        </React.Fragment>
      );
    });
  };

  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div
      className="fixed z-[10050] flex items-center justify-center bg-slate-950/55 backdrop-blur-[3px] p-2 sm:p-4 overscroll-contain"
      style={{
        top: vpBox.top,
        left: vpBox.left,
        width: vpBox.vw,
        height: vpBox.vh,
      }}
      role="dialog"
      aria-modal="true"
      data-modal-backdrop="true"
      aria-label={mode === 'edit' ? 'Edit SmartArt Graphic' : 'Choose a SmartArt Graphic'}
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-5xl flex flex-col overflow-hidden text-slate-900 dark:text-slate-100"
        style={{
          maxHeight: `${Math.max(320, vpBox.vh - 16)}px`,
          maxWidth: `${Math.max(280, vpBox.vw - 16)}px`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800 shrink-0 bg-slate-50/70 dark:bg-slate-900/70">
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white truncate">
              {mode === 'edit' ? `SmartArt Studio — ${activeLayoutDef.name}` : 'Choose a SmartArt Graphic'}
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {activeLayoutDef.description}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-white shrink-0 ml-2"
            aria-label="Close SmartArt Studio"
          >
            <X size={15} />
          </button>
        </div>

        {/* Mobile Section Switcher */}
        <div className="flex md:hidden border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 gap-1.5 shrink-0">
          {[
            { id: 'gallery' as const, label: 'Layouts' },
            { id: 'text' as const, label: 'Text Pane' },
            { id: 'style' as const, label: 'Colors & Style' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMobileSection(tab.id)}
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors ${
                mobileSection === tab.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Main Workspace Body */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* Left Category + Layout Picker */}
          <div className={`${mobileSection === 'gallery' ? 'flex' : 'hidden'} md:flex flex-col md:w-[46%] lg:w-[48%] border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 min-h-0 overflow-hidden`}>
            {/* Category Strip */}
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar px-3 py-2 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950/40 shrink-0">
              {SMARTART_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors shrink-0 ${
                    selectedCategory === cat.id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Layout Thumbnails Grid */}
            <div className="flex-1 min-h-0 overflow-y-auto p-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5 content-start overscroll-contain">
              {filteredLayouts.map((layout) => {
                const isSelected = draft.layoutId === layout.id;
                const thumbSvg = renderSmartArtPreviewSVG(layout.id, draft.paletteId);
                return (
                  <button
                    key={layout.id}
                    type="button"
                    onClick={() => handleSelectLayout(layout.id)}
                    className={`flex flex-col items-stretch p-2 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 ring-2 ring-indigo-500/25'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div
                      className="w-full h-16 flex items-center justify-center overflow-hidden rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800/70 p-1 mb-1.5"
                      dangerouslySetInnerHTML={{ __html: thumbSvg }}
                    />
                    <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {layout.name}
                    </span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 capitalize truncate">
                      {layout.category}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Live Preview + Text Pane + Styling */}
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-slate-50/40 dark:bg-slate-950/20">
            {/* Live Vector Preview */}
            <div className={`${mobileSection === 'gallery' ? 'hidden md:block' : ''} p-2.5 sm:p-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shrink-0`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Live Preview (Click Shape to Edit)
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate ml-2">
                  Best for: {activeLayoutDef.bestFor}
                </span>
              </div>
              <div
                ref={previewContainerRef}
                onClick={(e) => {
                  const nodeEl = (e.target as HTMLElement)?.closest?.('.prodoc-smartart-node[data-node-id]') as HTMLElement | null;
                  const nodeId = nodeEl?.getAttribute('data-node-id');
                  if (nodeId) {
                    setSelectedNodeId(nodeId);
                    if (typeof window !== 'undefined' && window.innerWidth < 768 && mobileSection === 'style') {
                      setMobileSection('text');
                    }
                  }
                }}
                className={`w-full ${vpBox.vh < 560 ? 'max-h-24 sm:max-h-36' : 'max-h-32 sm:max-h-44'} overflow-hidden flex items-center justify-center rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 p-2`}
                dangerouslySetInnerHTML={{ __html: liveSvg }}
              />
            </div>

            {/* Text Pane Section */}
            <div className={`${mobileSection === 'text' ? 'flex' : 'hidden'} md:flex flex-col flex-1 min-h-0 overflow-hidden`}>
              {/* Create Graphic Action Bar */}
              <div className="flex flex-wrap items-center gap-1 px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const updated = addSmartArtNode(draft, selectedNodeId, 'after');
                    setDraft(updated);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 border border-indigo-200 dark:border-indigo-800"
                  title="Add Shape After"
                >
                  <Plus size={12} /> Add Shape
                </button>
                {draft.category === 'hierarchy' && (
                  <>
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => addSmartArtNode(prev, selectedNodeId, 'below'))}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                      title="Add Subordinate Below"
                    >
                      + Below
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => addSmartArtNode(prev, selectedNodeId, 'assistant'))}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                      title="Add Assistant"
                    >
                      <UserPlus size={12} /> Asst
                    </button>
                  </>
                )}
                <button
                  type="button"
                  disabled={!selectedNodeId}
                  onClick={() => selectedNodeId && setDraft((prev) => promoteSmartArtNode(prev, selectedNodeId))}
                  className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35"
                  title="Promote"
                  aria-label="Promote shape"
                >
                  <ArrowLeft size={13} />
                </button>
                <button
                  type="button"
                  disabled={!selectedNodeId}
                  onClick={() => selectedNodeId && setDraft((prev) => demoteSmartArtNode(prev, selectedNodeId))}
                  className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35"
                  title="Demote"
                  aria-label="Demote shape"
                >
                  <ArrowRight size={13} />
                </button>
                <button
                  type="button"
                  disabled={!selectedNodeId}
                  onClick={() => selectedNodeId && setDraft((prev) => moveSmartArtNode(prev, selectedNodeId, 'up'))}
                  className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35"
                  title="Move Up"
                  aria-label="Move shape up"
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  disabled={!selectedNodeId}
                  onClick={() => selectedNodeId && setDraft((prev) => moveSmartArtNode(prev, selectedNodeId, 'down'))}
                  className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35"
                  title="Move Down"
                  aria-label="Move shape down"
                >
                  <ArrowDown size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => setDraft((prev) => toggleSmartArtRtl(prev))}
                  className={`p-1.5 rounded-md transition-colors ${
                    draft.rtl
                      ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                  title="Right to Left"
                  aria-label="Right to Left"
                >
                  <FlipHorizontal2 size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => setDraft((prev) => resetSmartArtGraphic(prev))}
                  className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 ml-auto"
                  title="Reset Graphic Style"
                  aria-label="Reset Graphic Style"
                >
                  <RotateCcw size={13} />
                </button>
              </div>

              {/* Hierarchical Text Nodes List */}
              <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-1.5 overscroll-contain">
                {renderNodeRows(draft.nodes, 0)}
              </div>
            </div>

            {/* Style & Color Picker Strip (always visible on md+, tabbed on mobile) */}
            <div className={`${mobileSection === 'style' ? 'flex' : 'hidden'} md:flex flex-col gap-2.5 p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 overflow-y-auto max-h-48 md:max-h-none`}>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <Palette size={11} /> Color Palettes
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {SMARTART_PALETTES.map((p) => {
                    const active = draft.paletteId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, paletteId: p.id }))}
                        title={p.name}
                        className={`flex items-center gap-0.5 p-1 rounded-lg border shrink-0 transition-all ${
                          active
                            ? 'border-indigo-600 ring-2 ring-indigo-500/25 bg-indigo-50/40 dark:bg-indigo-950/30'
                            : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                        }`}
                      >
                        {p.swatches.slice(0, 4).map((hex, i) => (
                          <span key={i} className="w-3 h-3 rounded-xs" style={{ backgroundColor: hex }} />
                        ))}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <Sparkles size={11} /> SmartArt Styles
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {SMARTART_STYLES.map((st) => {
                    const active = draft.styleId === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, styleId: st.id }))}
                        title={st.description}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border shrink-0 transition-colors ${
                          active
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-400'
                        }`}
                      >
                        {st.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 shrink-0">
          <div className="flex items-center gap-2">
            {mode === 'edit' && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    convertActiveSmartArt('text');
                    onClose();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  <Type size={12} /> Convert to Text
                </button>
                <button
                  type="button"
                  onClick={() => {
                    convertActiveSmartArt('shapes');
                    onClose();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  <Shapes size={12} /> Convert to Shapes
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCommit}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors"
            >
              <Check size={13} />
              {mode === 'edit' ? 'Apply Changes' : 'Insert SmartArt'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
