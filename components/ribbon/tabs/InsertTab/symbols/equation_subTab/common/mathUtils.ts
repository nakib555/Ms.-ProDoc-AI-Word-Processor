import { convertLatexToMarkup } from 'mathlive';
import { latexToLinearUnicode, linearUnicodeToLatex, recordRecentSymbol } from '../../../../../../../utils/equationPresets';
import { RibbonTab } from '../../../../../../../types';

export type EquationJustification = 'left' | 'center' | 'right';
export type MathKeyboardMode = 'math' | 'os';

const MATH_KBD_MODE_KEY = 'prodoc:math-keyboard-mode';
let cachedMathKeyboardMode: MathKeyboardMode | null = null;

export const getMathKeyboardMode = (): MathKeyboardMode => {
  if (cachedMathKeyboardMode) return cachedMathKeyboardMode;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(MATH_KBD_MODE_KEY);
      if (saved === 'os' || saved === 'math') {
        cachedMathKeyboardMode = saved;
        return saved;
      }
    }
  } catch {
    // ignore storage errors
  }
  cachedMathKeyboardMode = 'math';
  return 'math';
};

export type MathFieldEl = HTMLElement & {
  value?: string;
  selection?: unknown;
  mathVirtualKeyboardPolicy?: 'auto' | 'manual' | 'sandboxed';
  getValue?: (...args: any[]) => string;
  executeCommand?: (cmd: any) => boolean;
};

let lastActiveMathField: MathFieldEl | null = null;
let lastActiveEditorEl: HTMLElement | null = null;

export const setLastActiveMathField = (el: MathFieldEl | null) => {
  lastActiveMathField = el;
  if (el) {
    const ed = el.closest('.prodoc-editor') as HTMLElement | null;
    if (ed) lastActiveEditorEl = ed;
  }
};

export const getActiveMathField = (): MathFieldEl | null => {
  if (typeof document === 'undefined') return null;
  const activeEl = document.activeElement as MathFieldEl | null;
  if (activeEl && activeEl.tagName?.toLowerCase() === 'math-field') {
    setLastActiveMathField(activeEl);
    return activeEl;
  }
  if (lastActiveMathField && document.body.contains(lastActiveMathField)) {
    return lastActiveMathField;
  }
  return null;
};

export const getActiveEquationWrapper = (): HTMLElement | null => {
  const mf = getActiveMathField();
  if (mf) return mf.closest('.equation-wrapper') as HTMLElement | null;
  if (typeof document !== 'undefined') {
    return document.querySelector('.equation-wrapper[data-selected="true"]') as HTMLElement | null;
  }
  return null;
};

export const setLastActiveEditor = (el: HTMLElement | null) => {
  if (el && el.classList.contains('prodoc-editor')) {
    lastActiveEditorEl = el;
  }
};

export const getActiveEditorElement = (): HTMLElement | null => {
  if (typeof document === 'undefined') return null;
  const sel = window.getSelection();
  if (sel && sel.rangeCount > 0) {
    const anchor = sel.anchorNode;
    const el = anchor?.nodeType === Node.ELEMENT_NODE ? (anchor as HTMLElement) : anchor?.parentElement;
    const found = el?.closest('.prodoc-editor') as HTMLElement | null;
    if (found) {
      lastActiveEditorEl = found;
      return found;
    }
  }
  if (lastActiveEditorEl && document.body.contains(lastActiveEditorEl)) {
    return lastActiveEditorEl;
  }
  return (document.querySelector('.prodoc-editor') as HTMLElement | null) || null;
};

const notifyEditorChange = (editorEl: HTMLElement | null) => {
  if (!editorEl) return;
  editorEl.dataset.commitImmediate = 'true';
  editorEl.dispatchEvent(new Event('input', { bubbles: true }));
};

export const escapeLatexHtml = (latex: string): string =>
  latex.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const SURFACE_CONTOUR_SVG =
  '<svg class="prodoc-contour-op" viewBox="0 0 38 44" aria-hidden="true">' +
  '<path d="M13 3.5c-2.3 0-3.4 2.2-3.9 7.8L6.9 33.8c-.5 5.4-1.7 7.2-4.1 7.2" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>' +
  '<path d="M29.5 3.5c-2.3 0-3.4 2.2-3.9 7.8l-2.2 22.5c-.5 5.4-1.7 7.2-4.1 7.2" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>' +
  '<ellipse cx="18.2" cy="22.3" rx="13.4" ry="6.2" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
  '</svg>';

const VOLUME_CONTOUR_SVG =
  '<svg class="prodoc-contour-op prodoc-contour-op-wide" viewBox="0 0 50 44" aria-hidden="true">' +
  '<path d="M11.5 3.5c-2.2 0-3.3 2.2-3.8 7.8L5.5 33.8c-.5 5.4-1.6 7.2-3.8 7.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
  '<path d="M25.5 3.5c-2.2 0-3.3 2.2-3.8 7.8l-2.2 22.5c-.5 5.4-1.6 7.2-3.8 7.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
  '<path d="M39.5 3.5c-2.2 0-3.3 2.2-3.8 7.8l-2.2 22.5c-.5 5.4-1.6 7.2-3.8 7.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
  '<ellipse cx="24.5" cy="22.3" rx="18.5" ry="6.4" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
  '</svg>';

/**
 * Renders a LaTeX structure string into crisp static MathLive HTML markup where
 * every \placeholder{} renders as an MS Word-style dashed box (.prodoc-struct-slot)
 * with exact MathLive metrics so accents, fractions, limits, and roots align cleanly.
 */
export const renderEquationPreviewMarkup = (latex: string): string => {
  try {
    const prepared = latex
      .replace(/\\placeholder\{\}/g, '\\class{prodoc-struct-slot}{\\rule{0.72em}{0.68em}}')
      .replace(/\\placeholder(?![a-zA-Z])/g, '\\class{prodoc-struct-slot}{\\rule{0.72em}{0.68em}}')
      .replace(/\\left\\llbracket/g, '\\left\\lbrack\\mkern-2.5mu\\left\\lbrack')
      .replace(/\\right\\rrbracket/g, '\\right\\rbrack\\mkern-2.5mu\\right\\rbrack')
      .replace(/\\llbracket/g, '\\lbrack\\mkern-2.5mu\\lbrack')
      .replace(/\\rrbracket/g, '\\rbrack\\mkern-2.5mu\\rbrack');

    let markup = convertLatexToMarkup(prepared, { defaultMode: 'math' });
    markup = markup
      .replace(/<span class="ML__op-symbol([^"]*)">∯<\/span>/g, `<span class="ML__op-symbol$1 prodoc-contour-wrap">${SURFACE_CONTOUR_SVG}</span>`)
      .replace(/<span class="ML__op-symbol([^"]*)">∰<\/span>/g, `<span class="ML__op-symbol$1 prodoc-contour-wrap">${VOLUME_CONTOUR_SVG}</span>`);
    return markup;
  } catch {
    return escapeLatexHtml(latex);
  }
};

const SYMBOL_TO_LATEX: Record<string, string> = {
  '±': '\\pm ',
  '∓': '\\mp ',
  '∞': '\\infty ',
  '≠': '\\neq ',
  '×': '\\times ',
  '÷': '\\div ',
  '∝': '\\propto ',
  '≪': '\\ll ',
  '≫': '\\gg ',
  '≤': '\\leq ',
  '≥': '\\geq ',
  '≅': '\\cong ',
  '≈': '\\approx ',
  '≡': '\\equiv ',
  '∀': '\\forall ',
  '∃': '\\exists ',
  '∄': '\\nexists ',
  '∂': '\\partial ',
  '∇': '\\nabla ',
  '√': '\\sqrt{\\placeholder{}}',
  '∛': '\\sqrt[3]{\\placeholder{}}',
  '∜': '\\sqrt[4]{\\placeholder{}}',
  '∪': '\\cup ',
  '∩': '\\cap ',
  '∅': '\\emptyset ',
  '∈': '\\in ',
  '∉': '\\notin ',
  '∋': '\\ni ',
  '⊂': '\\subset ',
  '⊆': '\\subseteq ',
  '⊃': '\\supset ',
  '⊇': '\\supseteq ',
  '←': '\\leftarrow ',
  '↑': '\\uparrow ',
  '→': '\\rightarrow ',
  '↓': '\\downarrow ',
  '↔': '\\leftrightarrow ',
  '⇐': '\\Leftarrow ',
  '⇒': '\\Rightarrow ',
  '⇔': '\\Leftrightarrow ',
  '∴': '\\therefore ',
  '∵': '\\because ',
  '∑': '\\sum ',
  '∏': '\\prod ',
  '∫': '\\int ',
  '∬': '\\iint ',
  '∭': '\\iiint ',
  '∮': '\\oint ',
  '·': '\\cdot ',
  '⋮': '\\vdots ',
  '…': '\\ldots ',
  '⋯': '\\cdots ',
  '⋱': '\\ddots ',
  '¬': '\\neg ',
  '∧': '\\land ',
  '∨': '\\lor ',
  '∠': '\\angle ',
  '⊥': '\\perp ',
  '∥': '\\parallel ',
  '°': '^\\circ ',
  'α': '\\alpha ',
  'β': '\\beta ',
  'γ': '\\gamma ',
  'δ': '\\delta ',
  'ε': '\\varepsilon ',
  'ϵ': '\\epsilon ',
  'ζ': '\\zeta ',
  'η': '\\eta ',
  'θ': '\\theta ',
  'ϑ': '\\vartheta ',
  'ι': '\\iota ',
  'κ': '\\kappa ',
  'λ': '\\lambda ',
  'μ': '\\mu ',
  'ν': '\\nu ',
  'ξ': '\\xi ',
  'π': '\\pi ',
  'ϖ': '\\varpi ',
  'ρ': '\\rho ',
  'ϱ': '\\varrho ',
  'σ': '\\sigma ',
  'ς': '\\varsigma ',
  'τ': '\\tau ',
  'υ': '\\upsilon ',
  'φ': '\\varphi ',
  'ϕ': '\\phi ',
  'χ': '\\chi ',
  'ψ': '\\psi ',
  'ω': '\\omega ',
  'Γ': '\\Gamma ',
  'Δ': '\\Delta ',
  'Θ': '\\Theta ',
  'Λ': '\\Lambda ',
  'Ξ': '\\Xi ',
  'Π': '\\Pi ',
  'Σ': '\\Sigma ',
  'Υ': '\\Upsilon ',
  'Φ': '\\Phi ',
  'Ψ': '\\Psi ',
  'Ω': '\\Omega ',
  'ℏ': '\\hbar ',
  'ℓ': '\\ell ',
  'ℝ': '\\mathbb{R}',
  'ℤ': '\\mathbb{Z}',
  'ℕ': '\\mathbb{N}',
  'ℚ': '\\mathbb{Q}',
  'ℂ': '\\mathbb{C}',
  'ℵ': '\\aleph ',
};

export const syncMathFieldKeyboardSink = (
  mf: MathFieldEl | null,
  mode: MathKeyboardMode = getMathKeyboardMode()
) => {
  if (!mf) return;
  const setAttrIfChanged = (el: Element, name: string, value: string) => {
    if (el.getAttribute(name) !== value) {
      el.setAttribute(name, value);
    }
  };

  const policy = mode === 'math' ? 'auto' : 'manual';
  setAttrIfChanged(mf, 'math-virtual-keyboard-policy', policy);
  try {
    if ('mathVirtualKeyboardPolicy' in mf && mf.mathVirtualKeyboardPolicy !== policy) {
      mf.mathVirtualKeyboardPolicy = policy;
    }
  } catch {
    // ignore readonly setter in mock environments
  }

  const wrapper = mf.closest('.equation-wrapper') as HTMLElement | null;
  if (wrapper) {
    setAttrIfChanged(wrapper, 'data-kbd-mode', mode);
    const kbdBtn = wrapper.querySelector('.equation-kbd-toggle') as HTMLElement | null;
    if (kbdBtn) {
      setAttrIfChanged(kbdBtn, 'data-kbd-mode', mode);
      const nextText = mode === 'os' ? 'ABC' : '∑⌨';
      if (kbdBtn.textContent !== nextText) {
        kbdBtn.textContent = nextText;
      }
      setAttrIfChanged(
        kbdBtn,
        'title',
        mode === 'os'
          ? 'Using Phone/OS Keyboard (Tap to switch to Math Keyboard)'
          : 'Using Math Keyboard (Tap to switch to Phone/OS Keyboard)'
      );
      setAttrIfChanged(
        kbdBtn,
        'aria-label',
        mode === 'os' ? 'Switch to Math Keyboard' : 'Switch to Phone OS Keyboard'
      );
    }
  }

  const sink = mf.shadowRoot?.querySelector('.ML__keyboard-sink') as HTMLElement | null;
  if (sink) {
    // MathLive hardcodes inputmode="none" in constructor; overriding to "text" unlocks mobile OS soft keyboards
    setAttrIfChanged(sink, 'inputmode', mode === 'os' ? 'text' : 'none');
    setAttrIfChanged(sink, 'enterkeyhint', 'done');
    setAttrIfChanged(sink, 'autocapitalize', 'off');
    setAttrIfChanged(sink, 'autocorrect', 'off');
    setAttrIfChanged(sink, 'spellcheck', 'false');
  }
};

export const focusMathFieldWithKeyboard = (
  mf: MathFieldEl | null,
  mode: MathKeyboardMode = getMathKeyboardMode()
) => {
  if (!mf) return;
  syncMathFieldKeyboardSink(mf, mode);
  mf.focus?.({ preventScroll: true } as any);

  const sink = mf.shadowRoot?.querySelector('.ML__keyboard-sink') as HTMLElement | null;
  const win = typeof window !== 'undefined' ? (window as any) : null;
  const isTouchEnv = Boolean(
    win &&
      (win.matchMedia?.('(pointer: coarse)')?.matches ||
        (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0))
  );

  if (mode === 'os') {
    try {
      win?.mathVirtualKeyboard?.hide?.({ animate: false });
    } catch {
      // ignore
    }
    if (sink && typeof sink.focus === 'function') {
      sink.setAttribute('inputmode', 'text');
      sink.focus({ preventScroll: true });
    }
  } else if (isTouchEnv) {
    try {
      if (win?.mathVirtualKeyboard) {
        if (win.mathVirtualKeyboard.container === undefined && typeof document !== 'undefined') {
          win.mathVirtualKeyboard.container = document.body;
        }
        win.mathVirtualKeyboard.show?.({ animate: true });
      }
    } catch {
      // ignore
    }
  }
};

export const setMathKeyboardMode = (
  mode: MathKeyboardMode,
  targetMf?: MathFieldEl | null
): MathKeyboardMode => {
  cachedMathKeyboardMode = mode;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(MATH_KBD_MODE_KEY, mode);
    }
  } catch {
    // ignore storage errors
  }

  if (typeof document !== 'undefined') {
    document.querySelectorAll('math-field').forEach((node) => {
      syncMathFieldKeyboardSink(node as MathFieldEl, mode);
    });
  }

  const mf = targetMf ?? getActiveMathField();
  if (mf) {
    focusMathFieldWithKeyboard(mf, mode);
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('prodoc:math-keyboard-mode', { detail: { mode } }));
  }
  return mode;
};

export const toggleMathKeyboardMode = (targetMf?: MathFieldEl | null): MathKeyboardMode => {
  const next: MathKeyboardMode = getMathKeyboardMode() === 'math' ? 'os' : 'math';
  return setMathKeyboardMode(next, targetMf);
};

export const configureMathFieldElement = (mf: MathFieldEl | null) => {
  if (!mf) return;
  mf.setAttribute('placeholder', 'Type equation here.');
  mf.setAttribute('smart-fence', 'on');
  mf.setAttribute('placeholder-symbol', '⬚');

  const wrapper = mf.closest('.equation-wrapper') as HTMLElement | null;
  if (wrapper && !wrapper.querySelector('.equation-kbd-toggle')) {
    const kbdBtn = document.createElement('button');
    kbdBtn.type = 'button';
    kbdBtn.className = 'equation-kbd-toggle';
    kbdBtn.setAttribute('contenteditable', 'false');
    const dropdown = wrapper.querySelector('.equation-dropdown');
    if (dropdown) {
      wrapper.insertBefore(kbdBtn, dropdown);
    } else {
      wrapper.appendChild(kbdBtn);
    }
  }

  syncMathFieldKeyboardSink(mf);
};

/**
 * Inserts a brand-new interactive MathLive equation box into the currently active editor page
 * and focuses it so the user can begin typing right away (like MS Word Alt+=).
 */
export const insertEquationBox = (
  latex?: string,
  displayMode: 'inline' | 'block' = 'inline',
  justification: EquationJustification = 'center'
): MathFieldEl | null => {
  if (typeof document === 'undefined') return null;

  // If already focused inside a math-field and inserting an empty box, just focus Equation tab
  const currentActive = document.activeElement as MathFieldEl | null;
  if (
    currentActive &&
    currentActive.tagName?.toLowerCase() === 'math-field' &&
    (!latex || latex.trim() === '')
  ) {
    setLastActiveMathField(currentActive);
    currentActive.focus();
    window.dispatchEvent(new CustomEvent('prodoc:switchTab', { detail: RibbonTab.EQUATION }));
    return currentActive;
  }

  const editorEl = getActiveEditorElement();
  if (!editorEl) return null;

  const sel = window.getSelection();
  const selectionInsideEditor =
    sel &&
    sel.rangeCount > 0 &&
    editorEl.contains(sel.anchorNode);

  let initialLatex = latex ?? '';
  if (latex === undefined && selectionInsideEditor && sel && !sel.isCollapsed) {
    const selectedText = sel.toString().trim();
    if (selectedText) {
      initialLatex = linearUnicodeToLatex(selectedText);
    }
  }

  if (!selectionInsideEditor) {
    editorEl.focus();
    const range = document.createRange();
    range.selectNodeContents(editorEl);
    range.collapse(false);
    sel?.removeAllRanges();
    sel?.addRange(range);
  }

  const eqId = `eq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const safeLatex = escapeLatexHtml(initialLatex);
  const justAttr = displayMode === 'block' ? ` data-justification="${justification}"` : '';
  const policy = getMathKeyboardMode() === 'math' ? 'auto' : 'manual';
  const html = `&#8203;<span class="equation-wrapper" data-equation-id="${eqId}" data-display="${displayMode}"${justAttr} contenteditable="false"><span class="equation-handle" title="Select equation">⋮⋮</span><math-field placeholder="Type equation here." smart-fence="on" math-virtual-keyboard-policy="${policy}" placeholder-symbol="⬚" value="${safeLatex}">${safeLatex}</math-field><span class="equation-dropdown" title="Equation Options">▼</span></span>&#8203;`;

  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  const frag = document.createDocumentFragment();
  while (tmp.firstChild) {
    frag.appendChild(tmp.firstChild);
  }
  const trailingZws = frag.lastChild;

  const activeSelection = window.getSelection();
  let insertedViaRange = false;
  if (activeSelection && activeSelection.rangeCount > 0) {
    const range = activeSelection.getRangeAt(0);
    if (editorEl.contains(range.commonAncestorContainer)) {
      range.deleteContents();
      range.insertNode(frag);
      if (trailingZws) {
        const afterRange = document.createRange();
        afterRange.setStartAfter(trailingZws);
        afterRange.collapse(true);
        activeSelection.removeAllRanges();
        activeSelection.addRange(afterRange);
      }
      insertedViaRange = true;
    }
  }

  if (!insertedViaRange || !editorEl.querySelector(`[data-equation-id="${eqId}"]`)) {
    const targetBlock =
      (editorEl.lastElementChild && ['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI'].includes(editorEl.lastElementChild.tagName)
        ? editorEl.lastElementChild
        : null) || editorEl;
    targetBlock.appendChild(frag);
  }

  editorEl.dataset.pendingEquationId = eqId;

  const insertedWrapper = editorEl.querySelector(`[data-equation-id="${eqId}"]`) as HTMLElement | null;
  const mf = insertedWrapper?.querySelector('math-field') as MathFieldEl | null;
  if (mf) {
    configureMathFieldElement(mf);
    if (initialLatex) {
      mf.value = initialLatex;
      mf.setAttribute('value', initialLatex);
    }
    setLastActiveMathField(mf);
    focusMathFieldWithKeyboard(mf);
  }

  notifyEditorChange(editorEl);

  const ensureFocusAndTab = () => {
    const liveEditor = document.body.contains(editorEl) ? editorEl : getActiveEditorElement();
    const liveMf = (
      (liveEditor?.querySelector(`[data-equation-id="${eqId}"] math-field`) as MathFieldEl | null) ||
      (document.querySelector(`[data-equation-id="${eqId}"] math-field`) as MathFieldEl | null) ||
      (mf && document.body.contains(mf) ? mf : null)
    );
    if (liveMf) {
      configureMathFieldElement(liveMf);
      if (initialLatex && !liveMf.value) {
        liveMf.value = initialLatex;
        liveMf.setAttribute('value', initialLatex);
      }
      setLastActiveMathField(liveMf);
      focusMathFieldWithKeyboard(liveMf);
    }
    window.dispatchEvent(new CustomEvent('prodoc:switchTab', { detail: RibbonTab.EQUATION }));
  };

  requestAnimationFrame(ensureFocusAndTab);
  setTimeout(ensureFocusAndTab, 80);
  setTimeout(() => {
    ensureFocusAndTab();
    if (editorEl.dataset.pendingEquationId === eqId) {
      delete editorEl.dataset.pendingEquationId;
    }
  }, 220);
  if (typeof customElements !== 'undefined' && typeof customElements.whenDefined === 'function') {
    customElements.whenDefined('math-field').then(() => {
      requestAnimationFrame(ensureFocusAndTab);
    }).catch(() => {});
  }

  return mf;
};

export const insertMathStructure = (latex: string) => {
  const mf = getActiveMathField();
  if (mf && typeof mf.executeCommand === 'function') {
    mf.executeCommand(['insert', latex, { focus: true }]);
    if (mf.value !== undefined) {
      mf.setAttribute('value', mf.value);
    }
    notifyEditorChange(mf.closest('.prodoc-editor') as HTMLElement | null);
    return;
  }

  insertEquationBox(latex, 'inline');
};

export const insertSymbolAtSelection = (symbol: string) => {
  recordRecentSymbol(symbol);
  const activeMf = getActiveMathField();
  const isFocusedInEditor =
    typeof document !== 'undefined' &&
    document.activeElement?.closest?.('.prodoc-editor') &&
    document.activeElement?.tagName?.toLowerCase() !== 'math-field';

  if (activeMf && !isFocusedInEditor && typeof activeMf.executeCommand === 'function') {
    const token = SYMBOL_TO_LATEX[symbol] || symbol;
    activeMf.executeCommand(['insert', token, { focus: true }]);
    if (activeMf.value !== undefined) {
      activeMf.setAttribute('value', activeMf.value);
    }
    notifyEditorChange(activeMf.closest('.prodoc-editor') as HTMLElement | null);
    return;
  }

  const editorEl = getActiveEditorElement();
  if (editorEl) {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !editorEl.contains(sel.anchorNode)) {
      editorEl.focus();
    }
    document.execCommand('insertText', false, symbol);
    notifyEditorChange(editorEl);
  }
};

/**
 * Wraps the currently selected math in \text{...} or inserts a normal text box
 * inside the active equation, matching MS Word's "abc Normal Text" toggle.
 */
export const wrapSelectionAsAbcText = (): boolean => {
  const mf = getActiveMathField();
  if (mf && typeof mf.executeCommand === 'function') {
    let selectedLatex = '';
    try {
      if (typeof mf.getValue === 'function' && mf.selection) {
        selectedLatex = mf.getValue(mf.selection, 'latex') || '';
      }
    } catch {
      selectedLatex = '';
    }

    const trimmed = selectedLatex.trim();
    if (trimmed) {
      const unwrapped = trimmed.match(/^\\text\{([\s\S]*)\}$/);
      const next = unwrapped ? unwrapped[1] : `\\text{${trimmed}}`;
      mf.executeCommand(['insert', next, { focus: true }]);
    } else {
      mf.executeCommand(['insert', '\\text{\\placeholder{}}', { focus: true }]);
    }

    if (mf.value !== undefined) {
      mf.setAttribute('value', mf.value);
    }
    notifyEditorChange(mf.closest('.prodoc-editor') as HTMLElement | null);
    return true;
  }
  return Boolean(insertEquationBox('\\text{\\placeholder{}}', 'inline'));
};

export const toggleActiveEquationDisplayMode = (): 'inline' | 'block' | null => {
  const wrapper = getActiveEquationWrapper();
  if (!wrapper) return null;
  const current = wrapper.getAttribute('data-display') === 'block' ? 'block' : 'inline';
  const next = current === 'block' ? 'inline' : 'block';
  wrapper.setAttribute('data-display', next);
  if (next === 'block' && !wrapper.getAttribute('data-justification')) {
    wrapper.setAttribute('data-justification', 'center');
  } else if (next === 'inline') {
    wrapper.removeAttribute('data-justification');
  }
  notifyEditorChange(wrapper.closest('.prodoc-editor') as HTMLElement | null);
  return next;
};

export const setActiveEquationJustification = (
  justification: EquationJustification
): boolean => {
  const wrapper = getActiveEquationWrapper();
  if (!wrapper) return false;
  wrapper.setAttribute('data-display', 'block');
  wrapper.setAttribute('data-justification', justification);
  notifyEditorChange(wrapper.closest('.prodoc-editor') as HTMLElement | null);
  return true;
};

export const convertActiveEquationToText = (format: 'unicode' | 'latex'): boolean => {
  const mf = getActiveMathField();
  const wrapper = mf?.closest('.equation-wrapper') as HTMLElement | null;
  if (!mf || !wrapper) return false;

  const editorEl = wrapper.closest('.prodoc-editor') as HTMLElement | null;
  const rawLatex = mf.value ?? mf.getAttribute('value') ?? mf.textContent ?? '';
  const textOut = format === 'unicode' ? latexToLinearUnicode(rawLatex) : rawLatex;

  const span = document.createElement('span');
  span.className = format === 'latex'
    ? 'prodoc-linear-eq font-mono text-[0.95em] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded'
    : 'prodoc-linear-eq';
  span.dataset.rawLatex = rawLatex;
  span.dataset.display = wrapper.getAttribute('data-display') === 'block' ? 'block' : 'inline';
  const just = wrapper.getAttribute('data-justification');
  if (just) span.dataset.justification = just;
  span.textContent = textOut;

  wrapper.replaceWith(span);
  setLastActiveMathField(null);
  notifyEditorChange(editorEl);
  return true;
};

export const convertSelectionToEquation = (): boolean => {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return false;

  // If selection is on a previously linearized equation span, restore original LaTeX
  const anchorEl = sel.anchorNode?.nodeType === Node.ELEMENT_NODE
    ? (sel.anchorNode as HTMLElement)
    : sel.anchorNode?.parentElement;
  const linearSpan = anchorEl?.closest('.prodoc-linear-eq') as HTMLElement | null;
  if (linearSpan) {
    const rawLatex = linearSpan.dataset.rawLatex || linearUnicodeToLatex(linearSpan.textContent || '');
    const displayMode = linearSpan.dataset.display === 'block' ? 'block' : 'inline';
    const just = linearSpan.dataset.justification;
    const justAttr = displayMode === 'block' && just ? ` data-justification="${just}"` : '';
    const editorEl = linearSpan.closest('.prodoc-editor') as HTMLElement | null;
    const eqId = `eq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const safeLatex = escapeLatexHtml(rawLatex);
    const tmp = document.createElement('span');
    tmp.innerHTML = `<span class="equation-wrapper" data-equation-id="${eqId}" data-display="${displayMode}"${justAttr} contenteditable="false"><span class="equation-handle" title="Select equation">⋮⋮</span><math-field placeholder="Type equation here." smart-fence="on" math-virtual-keyboard-policy="auto" placeholder-symbol="⬚" value="${safeLatex}">${safeLatex}</math-field><span class="equation-dropdown" title="Equation Options">▼</span></span>`;
    const newWrapper = tmp.firstElementChild as HTMLElement;
    linearSpan.replaceWith(newWrapper);
    const mf = newWrapper.querySelector('math-field') as MathFieldEl | null;
    if (mf) {
      configureMathFieldElement(mf);
      mf.value = rawLatex;
      setLastActiveMathField(mf);
      mf.focus();
    }
    notifyEditorChange(editorEl);
    return true;
  }

  if (sel.isCollapsed) return false;
  const rawText = sel.toString().trim();
  if (!rawText) return false;
  const latex = linearUnicodeToLatex(rawText);
  return !!insertEquationBox(latex, 'inline');
};

/**
 * Batch converts all equations in the active editor page (or document) between
 * Professional MathLive boxes and Linear Unicode/LaTeX spans, like MS Word's
 * "All - Professional" and "All - Linear".
 */
export const convertAllEquations = (target: 'professional' | 'unicode' | 'latex'): number => {
  const editorEl = getActiveEditorElement();
  if (!editorEl) return 0;
  let count = 0;

  if (target === 'professional') {
    const linearSpans = Array.from(editorEl.querySelectorAll('.prodoc-linear-eq')) as HTMLElement[];
    let lastRestoredMf: MathFieldEl | null = null;
    for (const span of linearSpans) {
      const rawLatex = span.dataset.rawLatex || linearUnicodeToLatex(span.textContent || '');
      const displayMode = span.dataset.display === 'block' ? 'block' : 'inline';
      const just = span.dataset.justification;
      const justAttr = displayMode === 'block' && just ? ` data-justification="${just}"` : '';
      const eqId = `eq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const safeLatex = escapeLatexHtml(rawLatex);
      const tmp = document.createElement('span');
      tmp.innerHTML = `<span class="equation-wrapper" data-equation-id="${eqId}" data-display="${displayMode}"${justAttr} contenteditable="false"><span class="equation-handle" title="Select equation">⋮⋮</span><math-field placeholder="Type equation here." smart-fence="on" math-virtual-keyboard-policy="auto" placeholder-symbol="⬚" value="${safeLatex}">${safeLatex}</math-field><span class="equation-dropdown" title="Equation Options">▼</span></span>`;
      const wrapper = tmp.firstElementChild as HTMLElement;
      span.replaceWith(wrapper);
      const mf = wrapper.querySelector('math-field') as MathFieldEl | null;
      if (mf) {
        configureMathFieldElement(mf);
        mf.value = rawLatex;
        lastRestoredMf = mf;
      }
      count++;
    }
    if (lastRestoredMf) setLastActiveMathField(lastRestoredMf);
  } else {
    const wrappers = Array.from(editorEl.querySelectorAll('.equation-wrapper')) as HTMLElement[];
    for (const wrapper of wrappers) {
      const mf = wrapper.querySelector('math-field') as MathFieldEl | null;
      const rawLatex = mf?.value ?? mf?.getAttribute('value') ?? mf?.textContent ?? '';
      const span = document.createElement('span');
      span.className = target === 'latex'
        ? 'prodoc-linear-eq font-mono text-[0.95em] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded'
        : 'prodoc-linear-eq';
      span.dataset.rawLatex = rawLatex;
      span.dataset.display = wrapper.getAttribute('data-display') === 'block' ? 'block' : 'inline';
      const just = wrapper.getAttribute('data-justification');
      if (just) span.dataset.justification = just;
      span.textContent = target === 'unicode' ? latexToLinearUnicode(rawLatex) : rawLatex;
      wrapper.replaceWith(span);
      count++;
    }
    if (count > 0) setLastActiveMathField(null);
  }

  if (count > 0) {
    notifyEditorChange(editorEl);
  }
  return count;
};
