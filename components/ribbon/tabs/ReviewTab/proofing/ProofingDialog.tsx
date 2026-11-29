import React, { useState, useMemo, useEffect, useCallback } from 'react';
import ReactDOM from 'react-dom';
import { SpellCheck, Check, BookPlus, X, RefreshCw, Sparkles, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useEditor } from '../../../../../contexts/EditorContext';
import { htmlToJSONDocument } from '../../../../../utils/documentModel';
import { globalSpellGrammarService, TextDiagnostic } from '../../../../../utils/spellGrammarService';
import { getVisualViewportBox } from '../../../../../utils/viewportPosition';

interface ProofingDialogProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function replaceFirstWordInHtml(html: string, target: string, replacement: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div>${html}</div>`, 'text/html');
  const root = doc.body.firstElementChild as HTMLElement | null;
  if (!root) return html;

  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const re = new RegExp(`\\b${escapeRegExp(target)}\\b`);
  let node = walker.nextNode();
  while (node) {
    const text = node.nodeValue || '';
    if (re.test(text)) {
      node.nodeValue = text.replace(re, replacement);
      return root.innerHTML;
    }
    node = walker.nextNode();
  }
  return html;
}

export const ProofingDialog: React.FC<ProofingDialogProps> = ({ isOpen, title, onClose }) => {
  const { content, setContent, pageConfig, documentTitle, showToast } = useEditor();
  const [ignoredIds, setIgnoredIds] = useState<string[]>([]);
  const [scanTick, setScanTick] = useState(0);
  const [vpBox, setVpBox] = useState(() => getVisualViewportBox());

  useEffect(() => {
    if (!isOpen) return;
    setIgnoredIds([]);
    const sync = () => setVpBox(getVisualViewportBox());
    sync();
    window.visualViewport?.addEventListener('resize', sync);
    window.visualViewport?.addEventListener('scroll', sync);
    window.addEventListener('resize', sync);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.visualViewport?.removeEventListener('resize', sync);
      window.visualViewport?.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  const diagnostics = useMemo<TextDiagnostic[]>(() => {
    if (!isOpen) return [];
    const model = htmlToJSONDocument(content, documentTitle, pageConfig);
    return globalSpellGrammarService
      .runDiagnostics(model)
      .filter((d) => !ignoredIds.includes(`${d.type}:${d.word}:${d.index}`));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, content, documentTitle, pageConfig, ignoredIds, scanTick]);

  const stats = useMemo(() => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(content || '', 'text/html');
    const plain = (doc.body.textContent || '').trim();
    const words = plain ? plain.split(/\s+/).length : 0;
    const spellingCount = diagnostics.filter((d) => d.type === 'spelling').length;
    const grammarCount = diagnostics.filter((d) => d.type !== 'spelling').length;
    const score = words === 0 ? 100 : Math.max(40, Math.round(100 - (diagnostics.length / Math.max(1, words)) * 120));
    return { words, spellingCount, grammarCount, score };
  }, [content, diagnostics]);

  const applySuggestion = useCallback(
    (diag: TextDiagnostic, suggestion: string) => {
      const updated = replaceFirstWordInHtml(content, diag.word, suggestion);
      if (updated !== content) {
        setContent(updated);
        showToast(`Replaced "${diag.word}" with "${suggestion}".`, 'success');
      }
      setScanTick((t) => t + 1);
    },
    [content, setContent, showToast]
  );

  const ignoreDiagnostic = useCallback((diag: TextDiagnostic) => {
    setIgnoredIds((prev) => [...prev, `${diag.type}:${diag.word}:${diag.index}`]);
  }, []);

  const addToDictionary = useCallback(
    (word: string) => {
      globalSpellGrammarService.learnWord(word);
      setScanTick((t) => t + 1);
      showToast(`Added "${word}" to session dictionary.`, 'success');
    },
    [showToast]
  );

  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div
      data-prodoc-modal="true"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      style={{
        top: `${vpBox.top}px`,
        left: `${vpBox.left}px`,
        width: `${vpBox.vw}px`,
        height: `${vpBox.vh}px`,
      }}
      className="fixed z-[110] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl w-full max-w-2xl max-h-full flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <SpellCheck size={18} className="text-indigo-600 dark:text-indigo-400" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Real-time document spelling, grammar, and clarity audit
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Summary Metrics Strip */}
        <div className="grid grid-cols-3 gap-2 px-4 py-3 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2.5">
            <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Editor Score</div>
            <div className="text-lg font-bold tabular-nums text-indigo-600 dark:text-indigo-400">{stats.score}%</div>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2.5">
            <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Spelling</div>
            <div className="text-lg font-bold tabular-nums text-rose-600 dark:text-rose-400">{stats.spellingCount}</div>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2.5">
            <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Grammar & Style</div>
            <div className="text-lg font-bold tabular-nums text-amber-600 dark:text-amber-400">{stats.grammarCount}</div>
          </div>
        </div>

        {/* Diagnostics List */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-2.5">
          {diagnostics.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <CheckCircle2 size={32} className="text-emerald-500 mb-2" />
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">No proofing issues detected</div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Scanned {stats.words} words. Your spelling and grammar look solid.
              </p>
            </div>
          ) : (
            diagnostics.map((d) => (
              <div
                key={d.id}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 p-3 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    {d.type === 'spelling' ? (
                      <AlertTriangle size={15} className="text-rose-500 shrink-0 mt-0.5" />
                    ) : (
                      <Sparkles size={15} className="text-amber-500 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white break-words">
                        &ldquo;{d.word}&rdquo;
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{d.message}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {d.type === 'spelling' && (
                      <button
                        type="button"
                        onClick={() => addToDictionary(d.word)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                        title="Add word to dictionary"
                      >
                        <BookPlus size={12} /> Learn
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => ignoreDiagnostic(d)}
                      className="px-2 py-1 text-[11px] rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                    >
                      Ignore
                    </button>
                  </div>
                </div>

                {d.suggestions.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] text-slate-400">Suggestions:</span>
                    {d.suggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => applySuggestion(d, s)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60"
                      >
                        <Check size={11} /> {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80">
          <button
            type="button"
            onClick={() => setScanTick((t) => t + 1)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RefreshCw size={13} /> Recheck Document
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            Done
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
