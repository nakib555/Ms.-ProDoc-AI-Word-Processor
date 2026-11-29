import React, { useState, useMemo, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { BookOpen, Search, X, ArrowRightLeft } from 'lucide-react';
import { SmallRibbonButton } from '../common/ReviewTools';
import { useEditor } from '../../../../../contexts/EditorContext';
import { getVisualViewportBox } from '../../../../../utils/viewportPosition';

interface ThesaurusEntry {
  synonyms: string[];
  antonyms: string[];
}

const THESAURUS_DB: Record<string, ThesaurusEntry> = {
  good: { synonyms: ['excellent', 'effective', 'reliable', 'strong', 'beneficial', 'favorable'], antonyms: ['poor', 'weak', 'inadequate'] },
  bad: { synonyms: ['poor', 'adverse', 'inadequate', 'substandard', 'unfavorable'], antonyms: ['good', 'favorable', 'strong'] },
  important: { synonyms: ['critical', 'essential', 'vital', 'significant', 'key', 'pivotal'], antonyms: ['minor', 'trivial', 'optional'] },
  create: { synonyms: ['build', 'develop', 'design', 'produce', 'generate', 'author'], antonyms: ['destroy', 'delete', 'dismantle'] },
  make: { synonyms: ['create', 'construct', 'formulate', 'craft', 'establish'], antonyms: ['undo', 'remove', 'break'] },
  improve: { synonyms: ['enhance', 'refine', 'elevate', 'optimize', 'strengthen'], antonyms: ['degrade', 'worsen', 'diminish'] },
  fast: { synonyms: ['rapid', 'swift', 'prompt', 'efficient', 'accelerated'], antonyms: ['slow', 'sluggish', 'delayed'] },
  big: { synonyms: ['large', 'substantial', 'major', 'significant', 'expansive'], antonyms: ['small', 'minor', 'compact'] },
  small: { synonyms: ['compact', 'concise', 'modest', 'minimal', 'brief'], antonyms: ['large', 'expansive', 'major'] },
  show: { synonyms: ['demonstrate', 'illustrate', 'present', 'display', 'reveal'], antonyms: ['hide', 'conceal', 'obscure'] },
  change: { synonyms: ['modify', 'transform', 'adjust', 'revise', 'adapt'], antonyms: ['preserve', 'maintain', 'keep'] },
  help: { synonyms: ['assist', 'support', 'facilitate', 'enable', 'guide'], antonyms: ['hinder', 'obstruct', 'block'] },
  use: { synonyms: ['utilize', 'employ', 'apply', 'leverage', 'adopt'], antonyms: ['abandon', 'discard'] },
  start: { synonyms: ['initiate', 'launch', 'begin', 'commence', 'open'], antonyms: ['conclude', 'finish', 'halt'] },
  end: { synonyms: ['conclude', 'finalize', 'complete', 'terminate', 'close'], antonyms: ['begin', 'initiate', 'open'] },
  clear: { synonyms: ['concise', 'transparent', 'explicit', 'lucid', 'evident'], antonyms: ['vague', 'ambiguous', 'unclear'] },
  plan: { synonyms: ['strategy', 'roadmap', 'blueprint', 'proposal', 'schedule'], antonyms: ['improvisation', 'disorder'] },
  problem: { synonyms: ['challenge', 'issue', 'obstacle', 'bottleneck', 'risk'], antonyms: ['solution', 'resolution'] },
  solution: { synonyms: ['remedy', 'resolution', 'approach', 'fix', 'answer'], antonyms: ['problem', 'issue'] },
  goal: { synonyms: ['objective', 'target', 'milestone', 'aim', 'purpose'], antonyms: ['aimlessness'] },
  result: { synonyms: ['outcome', 'finding', 'impact', 'output', 'consequence'], antonyms: ['cause', 'origin'] },
  team: { synonyms: ['group', 'unit', 'squad', 'division', 'collective'], antonyms: ['individual', 'solo'] },
  work: { synonyms: ['effort', 'project', 'task', 'deliverable', 'operation'], antonyms: ['idle', 'rest'] },
  write: { synonyms: ['compose', 'draft', 'author', 'document', 'articulate'], antonyms: ['erase', 'delete'] },
  review: { synonyms: ['evaluate', 'audit', 'assess', 'inspect', 'examine'], antonyms: ['overlook', 'ignore'] },
  document: { synonyms: ['report', 'record', 'brief', 'manuscript', 'specification'], antonyms: [] },
  professional: { synonyms: ['polished', 'executive', 'formal', 'proficient', 'refined'], antonyms: ['casual', 'amateur'] },
  strong: { synonyms: ['robust', 'resilient', 'compelling', 'decisive', 'solid'], antonyms: ['fragile', 'weak'] },
  quick: { synonyms: ['prompt', 'rapid', 'immediate', 'brisk', 'timely'], antonyms: ['slow', 'gradual'] },
  new: { synonyms: ['modern', 'novel', 'innovative', 'recent', 'updated'], antonyms: ['legacy', 'outdated', 'old'] },
};

const QUICK_WORDS = ['important', 'improve', 'create', 'clear', 'professional', 'solution'];

export const ThesaurusTool: React.FC = () => {
  const { executeCommand, showToast } = useEditor();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('important');
  const [hasSelection, setHasSelection] = useState(false);
  const [vpBox, setVpBox] = useState(() => getVisualViewportBox());

  const openThesaurus = () => {
    const selText = window.getSelection()?.toString().trim() || '';
    const firstWord = selText.split(/\s+/)[0]?.replace(/[^a-zA-Z-]/g, '').toLowerCase() || '';
    if (firstWord) {
      setQuery(firstWord);
      setHasSelection(true);
    } else {
      setHasSelection(false);
    }
    setIsOpen(true);
  };

  useEffect(() => {
    if (!isOpen) return;
    const sync = () => setVpBox(getVisualViewportBox());
    sync();
    window.visualViewport?.addEventListener('resize', sync);
    window.visualViewport?.addEventListener('scroll', sync);
    window.addEventListener('resize', sync);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.visualViewport?.removeEventListener('resize', sync);
      window.visualViewport?.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  const entry = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return null;
    if (THESAURUS_DB[normalized]) return { headword: normalized, ...THESAURUS_DB[normalized] };
    // Reverse lookup across synonyms
    for (const [key, val] of Object.entries(THESAURUS_DB)) {
      if (val.synonyms.includes(normalized)) {
        return {
          headword: key,
          synonyms: [key, ...val.synonyms.filter((s) => s !== normalized)],
          antonyms: val.antonyms,
        };
      }
    }
    return null;
  }, [query]);

  const applyWord = (word: string) => {
    executeCommand('insertText', word);
    showToast(`${hasSelection ? 'Replaced selection with' : 'Inserted'} "${word}".`, 'success');
    setIsOpen(false);
  };

  return (
    <>
      <SmallRibbonButton
        icon={BookOpen}
        label="Thesaurus"
        onClick={openThesaurus}
        iconClassName="text-orange-500 dark:text-orange-400"
      />
      {isOpen &&
        ReactDOM.createPortal(
          <div
            data-prodoc-modal="true"
            role="dialog"
            aria-modal="true"
            aria-label="Thesaurus"
            style={{
              top: `${vpBox.top}px`,
              left: `${vpBox.left}px`,
              width: `${vpBox.vw}px`,
              height: `${vpBox.vh}px`,
            }}
            className="fixed z-[110] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsOpen(false);
            }}
          >
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl w-full max-w-md max-h-full flex flex-col overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <BookOpen size={17} className="text-orange-500" />
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Thesaurus</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  aria-label="Close thesaurus"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="p-4 space-y-3 overflow-y-auto">
                <div className="relative">
                  <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Look up synonyms (e.g., important, improve)..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="flex flex-wrap gap-1">
                  {QUICK_WORDS.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setQuery(w)}
                      className={`px-2 py-0.5 text-[11px] rounded border transition-colors ${
                        query.toLowerCase() === w
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-medium'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>

                {entry ? (
                  <div className="space-y-3 pt-1">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                        Synonyms for &ldquo;{entry.headword}&rdquo; (click to {hasSelection ? 'replace' : 'insert'})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {entry.synonyms.map((syn) => (
                          <button
                            key={syn}
                            type="button"
                            onClick={() => applyWord(syn)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60"
                          >
                            <ArrowRightLeft size={11} /> {syn}
                          </button>
                        ))}
                      </div>
                    </div>

                    {entry.antonyms.length > 0 && (
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                          Antonyms
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {entry.antonyms.map((ant) => (
                            <button
                              key={ant}
                              type="button"
                              onClick={() => applyWord(ant)}
                              className="px-2.5 py-1 text-xs rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-slate-400"
                            >
                              {ant}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    No thesaurus match for &ldquo;{query}&rdquo;. Try one of the suggested keywords above.
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
