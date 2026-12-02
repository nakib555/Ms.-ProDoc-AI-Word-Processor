/**
 * Unified Professional Document Export Engine
 * Produces publication-grade exports across DOCX (OOXML), DOC (Word HTML),
 * RTF 1.5, HTML5, Markdown (GFM + Math), Plain Text, JSON Document Model, and PDF.
 */

import JSZip from 'jszip';
import TurndownService from 'turndown';
import { PageConfig, ExportType, DocumentFootnote, DocumentEndnote } from '../types';
import { getPhysicalDimensions } from './measurement';
import { htmlToJSONDocument, JSONDocumentModel } from './documentModel';

export const DEFAULT_EXPORT_PAGE_CONFIG: PageConfig = {
  size: 'Letter',
  orientation: 'portrait',
  marginPreset: 'normal',
  margins: { top: 1, bottom: 1, left: 1, right: 1, gutter: 0 },
  verticalAlign: 'top',
  columns: 1,
  columnGap: 0.5,
  headerDistance: 0.5,
  footerDistance: 0.5,
  watermark: '',
  background: 'none',
  pageColor: '#ffffff',
};
const DEFAULT_PAGE_CONFIG = DEFAULT_EXPORT_PAGE_CONFIG;

export interface UnifiedExportOptions {
  title?: string;
  pageConfig?: PageConfig;
  headerContent?: string;
  footerContent?: string;
  footnotes?: DocumentFootnote[];
  endnotes?: DocumentEndnote[];
  documentModel?: JSONDocumentModel | null;
  includeHeaderFooter?: boolean;
}

export interface ExportArtifact {
  data: Blob | string;
  mime: string;
  ext: string;
  filename: string;
}

export function sanitizeFileName(title: string | undefined, ext: string): string {
  const cleaned = (title || 'Document')
    .replace(/[\\/:*?"<>|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const base = cleaned || 'Document';
  return `${base}.${ext.replace(/^\./, '')}`;
}

export function escapeHtml(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(str: string): string {
  // Strip XML 1.0 disallowed control chars without triggering ESLint no-control-regex
  const input = str || '';
  let sanitized = '';
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    const allowed =
      code === 0x09 ||
      code === 0x0a ||
      code === 0x0d ||
      (code >= 0x20 && code <= 0xd7ff) ||
      (code >= 0xe000 && code <= 0xfffd);
    if (allowed) sanitized += input[i];
  }
  return sanitized
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function parseColorRgb(colorStr?: string | null): { r: number; g: number; b: number } | null {
  if (!colorStr) return null;
  const s = colorStr.trim().toLowerCase();
  if (!s || s === 'transparent' || s === 'none' || s === 'inherit' || s === 'initial' || s === 'currentcolor') {
    return null;
  }
  const rgba = s.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/);
  if (rgba) {
    const a = rgba[4] !== undefined ? parseFloat(rgba[4]) : 1;
    if (a <= 0.01) return null;
    return {
      r: Math.max(0, Math.min(255, parseInt(rgba[1], 10))),
      g: Math.max(0, Math.min(255, parseInt(rgba[2], 10))),
      b: Math.max(0, Math.min(255, parseInt(rgba[3], 10))),
    };
  }
  if (s.startsWith('#')) {
    let hex = s.slice(1);
    if (hex.length === 3) {
      hex = hex.split('').map((c) => c + c).join('');
    }
    if (hex.length >= 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return { r, g, b };
      }
    }
  }
  const named: Record<string, [number, number, number]> = {
    black: [0, 0, 0],
    white: [255, 255, 255],
    red: [220, 38, 38],
    blue: [37, 99, 235],
    green: [22, 163, 74],
    yellow: [255, 255, 0],
    orange: [234, 88, 12],
    purple: [124, 58, 237],
    gray: [100, 116, 139],
    grey: [100, 116, 139],
  };
  if (named[s]) {
    return { r: named[s][0], g: named[s][1], b: named[s][2] };
  }
  return null;
}

function rgbToHex6(rgb: { r: number; g: number; b: number }): string {
  return ((1 << 24) + (rgb.r << 16) + (rgb.g << 8) + rgb.b).toString(16).slice(1).toUpperCase();
}

function parseFontSizePt(val?: string | null): number | null {
  if (!val) return null;
  const trimmed = val.trim().toLowerCase();
  const num = parseFloat(trimmed);
  if (Number.isNaN(num) || num <= 0) return null;
  if (trimmed.endsWith('pt')) return num;
  if (trimmed.endsWith('px')) return Math.round((num * 0.75) * 2) / 2;
  return num;
}

function parseDomFromHtml(html: string): Document {
  const parser = new DOMParser();
  return parser.parseFromString(html || '<p></p>', 'text/html');
}

function stripEditorUiArtifacts(root: HTMLElement): void {
  // Remove UI-only handles inside equation/shape wrappers while keeping content intact
  root.querySelectorAll('.equation-handle, .equation-dropdown, .prodoc-shape-resize-handle').forEach((el) => {
    el.remove();
  });
}

function extractLatexFromEquation(el: Element): string {
  const mf = el.tagName.toLowerCase() === 'math-field' ? el : el.querySelector('math-field');
  if (mf) {
    return mf.getAttribute('value') || mf.textContent?.trim() || '';
  }
  return el.getAttribute('data-latex') || el.textContent?.trim() || '';
}

function cleanHeaderFooterHtml(raw?: string): string {
  if (!raw) return '';
  return raw
    .replace(/\[Header\]/gi, '')
    .replace(/\[Page \d+\]/gi, 'Page 1')
    .replace(/#pageNumber/g, '1')
    .replace(/#totalPages/g, '1')
    .trim();
}

function appendNotesHtml(
  footnotes?: DocumentFootnote[],
  endnotes?: DocumentEndnote[]
): string {
  const parts: string[] = [];
  if (footnotes && footnotes.length > 0) {
    parts.push('<section class="prodoc-export-notes"><h4>Footnotes</h4><ol>');
    footnotes.forEach((fn, idx) => {
      parts.push(`<li id="fn-${escapeHtml(fn.id || String(idx + 1))}">${fn.content}</li>`);
    });
    parts.push('</ol></section>');
  }
  if (endnotes && endnotes.length > 0) {
    parts.push('<section class="prodoc-export-notes"><h4>Endnotes</h4><ol>');
    endnotes.forEach((en, idx) => {
      parts.push(`<li id="en-${escapeHtml(en.id || String(idx + 1))}">${en.content}</li>`);
    });
    parts.push('</ol></section>');
  }
  return parts.join('\n');
}

// ============================================================================
// 1. HTML5 Standalone Export
// ============================================================================
export function exportToHtml(html: string, options: UnifiedExportOptions = {}): string {
  const title = options.title || 'Document';
  const cfg = options.pageConfig || DEFAULT_PAGE_CONFIG;
  const phys = getPhysicalDimensions(cfg.size as string, cfg.orientation, cfg.customWidth, cfg.customHeight);
  const margins = cfg.margins || DEFAULT_PAGE_CONFIG.margins;
  const includeHF = options.includeHeaderFooter !== false;
  const headerHtml = includeHF ? cleanHeaderFooterHtml(options.headerContent) : '';
  const footerHtml = includeHF ? cleanHeaderFooterHtml(options.footerContent) : '';
  const notesHtml = appendNotesHtml(options.footnotes, options.endnotes);

  const pageBg = cfg.pageColor || '#ffffff';
  let pagePatternCss = '';
  if (cfg.background === 'ruled') {
    pagePatternCss = 'background-image: linear-gradient(#e2e8f0 1px, transparent 1px); background-size: 100% 0.33in;';
  } else if (cfg.background === 'grid') {
    pagePatternCss =
      'background-image: linear-gradient(#e2e8f0 1px, transparent 1px), linear-gradient(90deg, #e2e8f0 1px, transparent 1px); background-size: 0.2in 0.2in;';
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page {
      size: ${phys.widthInches}in ${phys.heightInches}in;
      margin: ${margins.top}in ${margins.right}in ${margins.bottom}in ${margins.left}in;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 2rem 1rem;
      background: #f1f5f9;
      font-family: Calibri, Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0f172a;
      line-height: 1.45;
    }
    .prodoc-document-sheet {
      max-width: ${phys.widthInches}in;
      min-height: ${phys.heightInches}in;
      margin: 0 auto;
      background-color: ${escapeHtml(pageBg)};
      ${pagePatternCss}
      padding: ${margins.top}in ${margins.right}in ${margins.bottom}in ${margins.left}in;
      box-shadow: 0 8px 30px rgba(15, 23, 42, 0.08);
      border-radius: 4px;
      position: relative;
    }
    .prodoc-export-header, .prodoc-export-footer {
      font-size: 9pt;
      color: #64748b;
      padding: 0.35rem 0;
    }
    .prodoc-export-header { border-bottom: 1px solid #e2e8f0; margin-bottom: 1.25rem; }
    .prodoc-export-footer { border-top: 1px solid #e2e8f0; margin-top: 2rem; }
    .prodoc-watermark-badge {
      position: fixed;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      opacity: 0.07;
      font-size: 72pt;
      font-weight: 700;
      transform: rotate(-45deg);
    }
    h1, h2, h3, h4, h5, h6 { color: #0f172a; margin-top: 1.1em; margin-bottom: 0.45em; line-height: 1.25; }
    p { margin: 0 0 0.65em 0; }
    table { border-collapse: collapse; width: 100%; margin: 0.75em 0; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 10px; vertical-align: top; }
    th { background: #f8fafc; font-weight: 600; }
    blockquote { border-left: 3px solid #3b82f6; margin: 0.75em 0; padding: 0.35em 0 0.35em 1em; color: #475569; background: #f8fafc; }
    pre { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 0.85em 1em; overflow-x: auto; font-family: Consolas, Monaco, monospace; font-size: 0.92em; }
    code { font-family: Consolas, Monaco, monospace; background: #f1f5f9; padding: 0.1em 0.3em; border-radius: 3px; }
    img, svg { max-width: 100%; height: auto; }
    ul, ol { padding-left: 1.5em; margin: 0.5em 0; }
    hr { border: none; border-top: 1px solid #cbd5e1; margin: 1.25em 0; }
    .prodoc-page-break { page-break-after: always; break-after: page; border: none; }
    .prodoc-export-notes { margin-top: 2rem; padding-top: 1rem; border-top: 1px solid #cbd5e1; font-size: 0.9em; color: #475569; }
    @media print {
      body { background: none; padding: 0; }
      .prodoc-document-sheet { box-shadow: none; margin: 0; padding: 0; max-width: none; min-height: auto; }
    }
  </style>
</head>
<body>
  ${cfg.watermark ? `<div class="prodoc-watermark-badge">${escapeHtml(cfg.watermark)}</div>` : ''}
  <main class="prodoc-document-sheet">
    ${headerHtml ? `<header class="prodoc-export-header">${headerHtml}</header>` : ''}
    <article class="prodoc-export-body">
      ${html || '<p></p>'}
    </article>
    ${notesHtml}
    ${footerHtml ? `<footer class="prodoc-export-footer">${footerHtml}</footer>` : ''}
  </main>
</body>
</html>`;
}

// ============================================================================
// 2. Microsoft Word .doc (HTML-MSO with @page & XML Print Settings)
// ============================================================================
export function exportToDoc(html: string, options: UnifiedExportOptions = {}): string {
  const title = options.title || 'Document';
  const cfg = options.pageConfig || DEFAULT_PAGE_CONFIG;
  const phys = getPhysicalDimensions(cfg.size as string, cfg.orientation, cfg.customWidth, cfg.customHeight);
  const margins = cfg.margins || DEFAULT_PAGE_CONFIG.margins;
  const headerHtml = options.includeHeaderFooter !== false ? cleanHeaderFooterHtml(options.headerContent) : '';
  const footerHtml = options.includeHeaderFooter !== false ? cleanHeaderFooterHtml(options.footerContent) : '';
  const notesHtml = appendNotesHtml(options.footnotes, options.endnotes);

  const normalizedHtml = (html || '<p></p>')
    .replace(/<div[^>]*class="[^"]*prodoc-page-break[^"]*"[^>]*>.*?<\/div>/gi, '<br clear="all" style="page-break-before:always" />')
    .replace(/<span[^>]*class="[^"]*equation-handle[^"]*"[^>]*>.*?<\/span>/gi, '')
    .replace(/<span[^>]*class="[^"]*equation-dropdown[^"]*"[^>]*>.*?<\/span>/gi, '');

  return `<html xmlns:v="urn:schemas-microsoft-com:vml"
xmlns:o="urn:schemas-microsoft-com:office:office"
xmlns:w="urn:schemas-microsoft-com:office:word"
xmlns:m="http://schemas.microsoft.com/office/2004/12/omml"
xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
  <title>${escapeHtml(title)}</title>
  <!--[if gte mso 9]>
  <xml>
    <w:WordDocument>
      <w:View>Print</w:View>
      <w:Zoom>100</w:Zoom>
      <w:DoNotOptimizeForBrowser/>
    </w:WordDocument>
  </xml>
  <![endif]-->
  <style>
    @page WordSection1 {
      size: ${phys.widthInches}in ${phys.heightInches}in;
      mso-page-orientation: ${cfg.orientation === 'landscape' ? 'landscape' : 'portrait'};
      margin: ${margins.top}in ${margins.right}in ${margins.bottom}in ${margins.left}in;
      mso-header-margin: ${cfg.headerDistance || 0.5}in;
      mso-footer-margin: ${cfg.footerDistance || 0.5}in;
      ${headerHtml ? 'mso-header: h1;' : ''}
      ${footerHtml ? 'mso-footer: f1;' : ''}
    }
    div.WordSection1 { page: WordSection1; }
    body {
      font-family: Calibri, Arial, sans-serif;
      font-size: 11pt;
      line-height: 1.35;
      color: #000000;
      ${cfg.pageColor ? `background-color: ${escapeHtml(cfg.pageColor)};` : ''}
    }
    h1 { font-size: 20pt; color: #1e293b; margin: 12pt 0 6pt 0; }
    h2 { font-size: 16pt; color: #1e293b; margin: 10pt 0 4pt 0; }
    h3 { font-size: 13pt; color: #334155; margin: 8pt 0 4pt 0; }
    p { margin: 0 0 8pt 0; }
    table { border-collapse: collapse; width: 100%; mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    th, td { border: 0.75pt solid #cbd5e1; padding: 4pt 6pt; vertical-align: top; }
    th { background-color: #f1f5f9; font-weight: bold; }
    blockquote { border-left: 3pt solid #2563eb; margin: 6pt 0; padding-left: 10pt; color: #475569; }
    pre { font-family: Consolas, "Courier New", monospace; background: #f8fafc; padding: 6pt; border: 0.5pt solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="WordSection1">
    ${normalizedHtml}
    ${notesHtml}
  </div>
  ${headerHtml ? `<div style="mso-element:header" id="h1"><p class="MsoHeader" style="font-size:9pt;color:#64748b;">${headerHtml}</p></div>` : ''}
  ${footerHtml ? `<div style="mso-element:footer" id="f1"><p class="MsoFooter" style="font-size:9pt;color:#64748b;">${footerHtml}</p></div>` : ''}
</body>
</html>`;
}

// ============================================================================
// 3. True OOXML .docx Generator (via JSZip)
// ============================================================================
interface InlineStyleState {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  subscript?: boolean;
  superscript?: boolean;
  code?: boolean;
  colorHex?: string;
  highlightHex?: string;
  fontFamily?: string;
  fontSizePt?: number;
}

function renderRunXml(text: string, state: InlineStyleState): string {
  if (!text) return '';
  const rPrParts: string[] = [];
  if (state.fontFamily || state.code) {
    const fam = escapeXml(state.code ? 'Consolas' : state.fontFamily!);
    rPrParts.push(`<w:rFonts w:ascii="${fam}" w:hAnsi="${fam}" w:cs="${fam}"/>`);
  }
  if (state.bold) rPrParts.push('<w:b/>');
  if (state.italic) rPrParts.push('<w:i/>');
  if (state.underline) rPrParts.push('<w:u w:val="single"/>');
  if (state.strike) rPrParts.push('<w:strike/>');
  if (state.subscript) rPrParts.push('<w:vertAlign w:val="subscript"/>');
  if (state.superscript) rPrParts.push('<w:vertAlign w:val="superscript"/>');
  if (state.colorHex) rPrParts.push(`<w:color w:val="${state.colorHex}"/>`);
  if (state.fontSizePt) {
    const halfPts = Math.max(10, Math.round(state.fontSizePt * 2));
    rPrParts.push(`<w:sz w:val="${halfPts}"/><w:szCs w:val="${halfPts}"/>`);
  }
  if (state.highlightHex) {
    rPrParts.push(`<w:shd w:val="clear" w:color="auto" w:fill="${state.highlightHex}"/>`);
  }

  const rPr = rPrParts.length > 0 ? `<w:rPr>${rPrParts.join('')}</w:rPr>` : '';
  const segments = text.split('\n');
  const inner = segments
    .map((seg, idx) => {
      const tXml = `<w:t xml:space="preserve">${escapeXml(seg)}</w:t>`;
      return idx > 0 ? `<w:br/>${tXml}` : tXml;
    })
    .join('');

  return `<w:r>${rPr}${inner}</w:r>`;
}

function collectInlineRunsXml(node: Node, inherited: InlineStyleState = {}): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return renderRunXml(node.nodeValue || '', inherited);
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return '';
  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();

  if (tag === 'br') {
    return '<w:r><w:br/></w:r>';
  }
  if (el.classList.contains('equation-wrapper') || tag === 'math-field') {
    const latex = extractLatexFromEquation(el);
    return renderRunXml(latex ? ` ${latex} ` : '', { ...inherited, italic: true, colorHex: '1E293B' });
  }
  if (tag === 'img') {
    const alt = el.getAttribute('alt') || 'Image';
    return renderRunXml(`[Image: ${alt}]`, { ...inherited, italic: true, colorHex: '64748B' });
  }

  const nextState: InlineStyleState = { ...inherited };
  if (tag === 'strong' || tag === 'b') nextState.bold = true;
  if (tag === 'em' || tag === 'i') nextState.italic = true;
  if (tag === 'u' || tag === 'ins') nextState.underline = true;
  if (tag === 's' || tag === 'strike' || tag === 'del') nextState.strike = true;
  if (tag === 'sub') nextState.subscript = true;
  if (tag === 'sup') nextState.superscript = true;
  if (tag === 'code') nextState.code = true;
  if (tag === 'mark') nextState.highlightHex = 'FFFF00';
  if (tag === 'a') {
    nextState.underline = true;
    nextState.colorHex = nextState.colorHex || '2563EB';
  }

  const inlineStyle = el.style;
  if (inlineStyle) {
    if (inlineStyle.fontWeight === 'bold' || parseInt(inlineStyle.fontWeight, 10) >= 600) {
      nextState.bold = true;
    }
    if (inlineStyle.fontStyle === 'italic') nextState.italic = true;
    const dec = (inlineStyle.textDecorationLine || inlineStyle.textDecoration || '').toLowerCase();
    if (dec.includes('underline')) nextState.underline = true;
    if (dec.includes('line-through')) nextState.strike = true;
    const fg = parseColorRgb(inlineStyle.color || el.getAttribute('color'));
    if (fg) nextState.colorHex = rgbToHex6(fg);
    const bg = parseColorRgb(inlineStyle.backgroundColor);
    if (bg) nextState.highlightHex = rgbToHex6(bg);
    if (inlineStyle.fontFamily) {
      nextState.fontFamily = inlineStyle.fontFamily.replace(/['"]/g, '').split(',')[0].trim();
    }
    const szPt = parseFontSizePt(inlineStyle.fontSize);
    if (szPt) nextState.fontSizePt = szPt;
  }

  let out = '';
  el.childNodes.forEach((child) => {
    out += collectInlineRunsXml(child, nextState);
  });
  return out;
}

function buildDocxParagraphXml(
  el: HTMLElement | null,
  runsXml: string,
  opts: {
    styleId?: string;
    align?: string;
    indentLeftTwips?: number;
    hangingTwips?: number;
    spaceBeforePt?: number;
    spaceAfterPt?: number;
    lineMult?: number;
    shadingHex?: string;
    borderLeftColor?: string;
    borderBottom?: boolean;
  } = {}
): string {
  const pPr: string[] = [];
  if (opts.styleId) pPr.push(`<w:pStyle w:val="${opts.styleId}"/>`);

  const alignVal = opts.align || el?.style?.textAlign;
  if (alignVal) {
    const jc =
      alignVal === 'center'
        ? 'center'
        : alignVal === 'right'
        ? 'right'
        : alignVal === 'justify'
        ? 'both'
        : 'left';
    pPr.push(`<w:jc w:val="${jc}"/>`);
  }

  const beforeTwips = Math.max(0, Math.round((opts.spaceBeforePt ?? 0) * 20));
  const afterTwips = Math.max(0, Math.round((opts.spaceAfterPt ?? 6) * 20));
  const lineTwips = Math.max(240, Math.round((opts.lineMult ?? 1.15) * 240));
  pPr.push(`<w:spacing w:before="${beforeTwips}" w:after="${afterTwips}" w:line="${lineTwips}" w:lineRule="auto"/>`);

  if (opts.indentLeftTwips || opts.hangingTwips) {
    const leftAttr = opts.indentLeftTwips ? ` w:left="${opts.indentLeftTwips}"` : '';
    const hangAttr = opts.hangingTwips ? ` w:hanging="${opts.hangingTwips}"` : '';
    pPr.push(`<w:ind${leftAttr}${hangAttr}/>`);
  }

  const bgRgb = opts.shadingHex ? null : parseColorRgb(el?.style?.backgroundColor);
  const fillHex = opts.shadingHex || (bgRgb ? rgbToHex6(bgRgb) : '');
  if (fillHex) {
    pPr.push(`<w:shd w:val="clear" w:color="auto" w:fill="${fillHex}"/>`);
  }

  if (opts.borderLeftColor || opts.borderBottom) {
    const edges: string[] = [];
    if (opts.borderLeftColor) {
      edges.push(`<w:left w:val="single" w:sz="18" w:space="8" w:color="${opts.borderLeftColor}"/>`);
    }
    if (opts.borderBottom) {
      edges.push('<w:bottom w:val="single" w:sz="6" w:space="4" w:color="CBD5E1"/>');
    }
    pPr.push(`<w:pBdr>${edges.join('')}</w:pBdr>`);
  }

  const pPrXml = pPr.length > 0 ? `<w:pPr>${pPr.join('')}</w:pPr>` : '';
  return `<w:p>${pPrXml}${runsXml}</w:p>`;
}

function convertDomToDocxBlocks(container: ParentNode, listDepth = 0): string[] {
  const blocks: string[] = [];
  container.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = node.nodeValue?.trim();
      if (txt) {
        blocks.push(buildDocxParagraphXml(null, renderRunXml(txt, {})));
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (el.classList.contains('prodoc-page-break') || el.getAttribute('data-type') === 'page-break') {
      blocks.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
      return;
    }

    if (/^h[1-6]$/.test(tag)) {
      const lvl = parseInt(tag[1], 10);
      blocks.push(
        buildDocxParagraphXml(el, collectInlineRunsXml(el), {
          styleId: `Heading${lvl}`,
          spaceBeforePt: lvl === 1 ? 12 : 8,
          spaceAfterPt: 4,
        })
      );
      return;
    }

    if (tag === 'ul' || tag === 'ol') {
      let counter = 1;
      Array.from(el.children).forEach((child) => {
        if (child.tagName.toLowerCase() === 'li') {
          const liEl = child as HTMLElement;
          const marker = tag === 'ul' ? '•  ' : `${counter++}.  `;
          const nestedLists = Array.from(liEl.children).filter(
            (c) => c.tagName.toLowerCase() === 'ul' || c.tagName.toLowerCase() === 'ol'
          );
          // Collect direct inline content excluding nested lists
          let runs = renderRunXml(marker, { bold: tag === 'ul', colorHex: '334155' });
          liEl.childNodes.forEach((liChild) => {
            if (
              liChild.nodeType === Node.ELEMENT_NODE &&
              ['ul', 'ol'].includes((liChild as HTMLElement).tagName.toLowerCase())
            ) {
              return;
            }
            runs += collectInlineRunsXml(liChild);
          });
          blocks.push(
            buildDocxParagraphXml(liEl, runs, {
              indentLeftTwips: (listDepth + 1) * 540,
              hangingTwips: 280,
              spaceAfterPt: 3,
            })
          );
          nestedLists.forEach((nl) => {
            blocks.push(...convertDomToDocxBlocks(nl, listDepth + 1));
          });
        }
      });
      return;
    }

    if (tag === 'table') {
      const tblEl = el as HTMLTableElement;
      const rows = Array.from(tblEl.querySelectorAll('tr'));
      if (rows.length === 0) return;
      const maxCols = Math.max(
        1,
        ...rows.map((r) =>
          Array.from(r.cells).reduce((acc, cell) => acc + Math.max(1, cell.colSpan || 1), 0)
        )
      );
      const colWidthTwips = Math.max(800, Math.floor(9360 / maxCols));
      const tblGrid = `<w:tblGrid>${Array.from({ length: maxCols })
        .map(() => `<w:gridCol w:w="${colWidthTwips}"/>`)
        .join('')}</w:tblGrid>`;

      const rowsXml = rows
        .map((tr) => {
          const cellsXml = Array.from(tr.cells)
            .map((cell) => {
              const span = Math.max(1, cell.colSpan || 1);
              const tcW = colWidthTwips * span;
              const tcPrParts: string[] = [`<w:tcW w:w="${tcW}" w:type="dxa"/>`];
              if (span > 1) tcPrParts.push(`<w:gridSpan w:val="${span}"/>`);
              const cellBg = parseColorRgb(cell.style.backgroundColor || cell.getAttribute('data-cell-shading'));
              if (cellBg) {
                tcPrParts.push(`<w:shd w:val="clear" w:color="auto" w:fill="${rgbToHex6(cellBg)}"/>`);
              } else if (cell.tagName.toLowerCase() === 'th') {
                tcPrParts.push('<w:shd w:val="clear" w:color="auto" w:fill="F1F5F9"/>');
              }

              const mapEdge = (prop: 'Top' | 'Left' | 'Bottom' | 'Right') => {
                const rawStyle = cell.style[`border${prop}Style` as keyof CSSStyleDeclaration] as string;
                if (rawStyle === 'none' || cell.style[`border${prop}` as keyof CSSStyleDeclaration] === 'none') {
                  return `<w:${prop.toLowerCase()} w:val="none"/>`;
                }
                const c = parseColorRgb(
                  cell.style[`border${prop}Color` as keyof CSSStyleDeclaration] as string
                );
                const hex = c ? rgbToHex6(c) : 'CBD5E1';
                const val = rawStyle === 'dashed' ? 'dashed' : rawStyle === 'dotted' ? 'dotted' : rawStyle === 'double' ? 'double' : 'single';
                return `<w:${prop.toLowerCase()} w:val="${val}" w:sz="6" w:space="0" w:color="${hex}"/>`;
              };
              tcPrParts.push(
                `<w:tcBorders>${mapEdge('Top')}${mapEdge('Left')}${mapEdge('Bottom')}${mapEdge('Right')}</w:tcBorders>`
              );

              const innerBlocks = convertDomToDocxBlocks(cell, 0);
              const contentXml =
                innerBlocks.length > 0
                  ? innerBlocks.join('')
                  : buildDocxParagraphXml(null, '', { spaceAfterPt: 2 });

              return `<w:tc><w:tcPr>${tcPrParts.join('')}</w:tcPr>${contentXml}</w:tc>`;
            })
            .join('');
          return `<w:tr>${cellsXml}</w:tr>`;
        })
        .join('');

      blocks.push(
        `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders><w:top w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/><w:left w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/><w:bottom w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/><w:right w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/></w:tblBorders></w:tblPr>${tblGrid}${rowsXml}</w:tbl>`
      );
      return;
    }

    if (tag === 'blockquote') {
      blocks.push(
        buildDocxParagraphXml(el, collectInlineRunsXml(el, { colorHex: '475569' }), {
          indentLeftTwips: 540,
          shadingHex: 'F8FAFC',
          borderLeftColor: '3B82F6',
          spaceBeforePt: 4,
          spaceAfterPt: 6,
        })
      );
      return;
    }

    if (tag === 'pre') {
      blocks.push(
        buildDocxParagraphXml(el, renderRunXml(el.textContent || '', { code: true, fontSizePt: 10 }), {
          shadingHex: 'F8FAFC',
          spaceBeforePt: 4,
          spaceAfterPt: 6,
        })
      );
      return;
    }

    if (tag === 'hr') {
      blocks.push(buildDocxParagraphXml(null, '', { borderBottom: true, spaceAfterPt: 8 }));
      return;
    }

    if (tag === 'div' && el.querySelector('p, h1, h2, h3, h4, h5, h6, table, ul, ol, blockquote, pre')) {
      blocks.push(...convertDomToDocxBlocks(el, listDepth));
      return;
    }

    const lineH = parseFloat(el.style?.lineHeight || '') || 1.15;
    const runsXml = collectInlineRunsXml(el);
    blocks.push(buildDocxParagraphXml(el, runsXml, { lineMult: lineH }));
  });

  return blocks;
}

export async function exportToDocx(html: string, options: UnifiedExportOptions = {}): Promise<Blob> {
  const title = options.title || 'Document';
  const cfg = options.pageConfig || DEFAULT_PAGE_CONFIG;
  const phys = getPhysicalDimensions(cfg.size as string, cfg.orientation, cfg.customWidth, cfg.customHeight);
  const margins = cfg.margins || DEFAULT_PAGE_CONFIG.margins;

  const doc = parseDomFromHtml(html);
  stripEditorUiArtifacts(doc.body);
  const bodyBlocks = convertDomToDocxBlocks(doc.body);

  if (options.footnotes && options.footnotes.length > 0) {
    bodyBlocks.push(buildDocxParagraphXml(null, renderRunXml('Footnotes', { bold: true, fontSizePt: 11 }), { borderBottom: true, spaceBeforePt: 12 }));
    options.footnotes.forEach((fn, idx) => {
      const fDoc = parseDomFromHtml(fn.content);
      const run = renderRunXml(`${idx + 1}. `, { bold: true }) + collectInlineRunsXml(fDoc.body);
      bodyBlocks.push(buildDocxParagraphXml(null, run, { spaceAfterPt: 3 }));
    });
  }
  if (options.endnotes && options.endnotes.length > 0) {
    bodyBlocks.push(buildDocxParagraphXml(null, renderRunXml('Endnotes', { bold: true, fontSizePt: 11 }), { borderBottom: true, spaceBeforePt: 12 }));
    options.endnotes.forEach((en, idx) => {
      const eDoc = parseDomFromHtml(en.content);
      const run = renderRunXml(`${idx + 1}. `, { bold: true }) + collectInlineRunsXml(eDoc.body);
      bodyBlocks.push(buildDocxParagraphXml(null, run, { spaceAfterPt: 3 }));
    });
  }

  if (bodyBlocks.length === 0) {
    bodyBlocks.push('<w:p/>');
  }

  const includeHF = options.includeHeaderFooter !== false;
  const headerText = includeHF ? cleanHeaderFooterHtml(options.headerContent) : '';
  const footerText = includeHF ? cleanHeaderFooterHtml(options.footerContent) : '';

  const wTwips = Math.round(phys.widthInches * 1440);
  const hTwips = Math.round(phys.heightInches * 1440);
  const topTwips = Math.round((margins.top || 1) * 1440);
  const bottomTwips = Math.round((margins.bottom || 1) * 1440);
  const leftTwips = Math.round((margins.left || 1) * 1440);
  const rightTwips = Math.round((margins.right || 1) * 1440);
  const hdrTwips = Math.round((cfg.headerDistance || 0.5) * 1440);
  const ftrTwips = Math.round((cfg.footerDistance || 0.5) * 1440);
  const gutterTwips = Math.round((margins.gutter || 0) * 1440);

  const relsEntries: string[] = [
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>',
  ];
  const contentTypeOverrides: string[] = [
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>',
    '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>',
    '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>',
  ];

  const sectPrRefs: string[] = [];
  let headerXml = '';
  let footerXml = '';

  if (headerText) {
    const hDoc = parseDomFromHtml(headerText);
    const hBlocks = convertDomToDocxBlocks(hDoc.body);
    headerXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">${hBlocks.join('')}</w:hdr>`;
    relsEntries.push(
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>'
    );
    contentTypeOverrides.push(
      '<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>'
    );
    sectPrRefs.push('<w:headerReference w:type="default" r:id="rId2"/>');
  }

  if (footerText) {
    const fDoc = parseDomFromHtml(footerText);
    const fBlocks = convertDomToDocxBlocks(fDoc.body);
    footerXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">${fBlocks.join('')}</w:ftr>`;
    const fRid = headerText ? 'rId3' : 'rId2';
    relsEntries.push(
      `<Relationship Id="${fRid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>`
    );
    contentTypeOverrides.push(
      '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>'
    );
    sectPrRefs.push(`<w:footerReference w:type="default" r:id="${fRid}"/>`);
  }

  const colsXml =
    (cfg.columns || 1) > 1
      ? `<w:cols w:num="${cfg.columns}" w:space="${Math.round((cfg.columnGap || 0.5) * 1440)}"/>`
      : '';

  const pageColorRgb = parseColorRgb(cfg.pageColor);
  const bgXml =
    pageColorRgb && rgbToHex6(pageColorRgb) !== 'FFFFFF'
      ? `<w:background w:color="${rgbToHex6(pageColorRgb)}"/>`
      : '';

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  ${bgXml}
  <w:body>
    ${bodyBlocks.join('\n    ')}
    <w:sectPr>
      ${sectPrRefs.join('\n      ')}
      <w:pgSz w:w="${wTwips}" w:h="${hTwips}" w:orient="${cfg.orientation === 'landscape' ? 'landscape' : 'portrait'}"/>
      <w:pgMar w:top="${topTwips}" w:right="${rightTwips}" w:bottom="${bottomTwips}" w:left="${leftTwips}" w:header="${hdrTwips}" w:footer="${ftrTwips}" w:gutter="${gutterTwips}"/>
      ${colsXml}
    </w:sectPr>
  </w:body>
</w:document>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr><w:spacing w:after="160" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="80"/></w:pPr><w:rPr><w:b/><w:sz w:val="40"/><w:color w:val="1E293B"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="60"/></w:pPr><w:rPr><w:b/><w:sz w:val="32"/><w:color w:val="1E293B"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="160" w:after="60"/></w:pPr><w:rPr><w:b/><w:sz w:val="26"/><w:color w:val="334155"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading4"><w:name w:val="heading 4"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:sz w:val="24"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading5"><w:name w:val="heading 5"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:sz w:val="22"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading6"><w:name w:val="heading 6"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:italic/><w:sz w:val="20"/></w:rPr></w:style>
</w:styles>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  ${contentTypeOverrides.join('\n  ')}
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
</Relationships>`;

  const documentRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${relsEntries.join('\n  ')}
</Relationships>`;

  const nowIso = new Date().toISOString();
  const coreXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>${escapeXml(title)}</dc:title>
  <dc:creator>ProDoc Studio</dc:creator>
  <dcterms:created xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:modified>
</cp:coreProperties>`;

  const zip = new JSZip();
  zip.file('[Content_Types].xml', contentTypesXml);
  zip.file('_rels/.rels', rootRelsXml);
  zip.file('docProps/core.xml', coreXml);
  zip.file('word/_rels/document.xml.rels', documentRelsXml);
  zip.file('word/styles.xml', stylesXml);
  zip.file('word/document.xml', documentXml);
  if (headerXml) zip.file('word/header1.xml', headerXml);
  if (footerXml) zip.file('word/footer1.xml', footerXml);

  return await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}

// ============================================================================
// 4. Structured RTF 1.5 Generator
// ============================================================================
function encodeRtfText(text: string): string {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code === 92) out += '\\\\';
    else if (code === 123) out += '\\{';
    else if (code === 125) out += '\\}';
    else if (code === 10) out += '\\line ';
    else if (code === 13) continue;
    else if (code >= 32 && code < 127) {
      out += text[i];
    } else if (code === 9) {
      out += '\\tab ';
    } else {
      // Signed 16-bit integer per RTF spec (\uN?)
      const signed = code > 32767 ? code - 65536 : code;
      out += `\\u${signed}?`;
    }
  }
  return out;
}

class RtfColorTable {
  private entries: Array<{ r: number; g: number; b: number }> = [
    { r: 0, g: 0, b: 0 }, // 1: black
    { r: 203, g: 213, b: 225 }, // 2: default subtle border gray
    { r: 241, g: 245, b: 249 }, // 3: default header shading
  ];

  public getIndex(rgb: { r: number; g: number; b: number } | null): number {
    if (!rgb) return 0;
    const idx = this.entries.findIndex((c) => c.r === rgb.r && c.g === rgb.g && c.b === rgb.b);
    if (idx !== -1) return idx + 1;
    this.entries.push(rgb);
    return this.entries.length;
  }

  public toString(): string {
    return `{\\colortbl;${this.entries.map((c) => `\\red${c.r}\\green${c.g}\\blue${c.b};`).join('')}}`;
  }
}

function collectRtfRuns(node: Node, state: InlineStyleState, colorTable: RtfColorTable): string {
  if (node.nodeType === Node.TEXT_NODE) {
    const txt = node.nodeValue || '';
    if (!txt) return '';
    const tokens: string[] = [];
    if (state.code) tokens.push('\\f1');
    if (state.bold) tokens.push('\\b');
    if (state.italic) tokens.push('\\i');
    if (state.underline) tokens.push('\\ul');
    if (state.strike) tokens.push('\\strike');
    if (state.subscript) tokens.push('\\sub');
    if (state.superscript) tokens.push('\\super');
    if (state.fontSizePt) tokens.push(`\\fs${Math.max(12, Math.round(state.fontSizePt * 2))}`);
    if (state.colorHex) {
      const rgb = parseColorRgb(`#${state.colorHex}`);
      if (rgb) tokens.push(`\\cf${colorTable.getIndex(rgb)}`);
    }
    if (state.highlightHex) {
      const rgb = parseColorRgb(`#${state.highlightHex}`);
      if (rgb) tokens.push(`\\chshdng0\\chcbpat${colorTable.getIndex(rgb)}`);
    }
    const encoded = encodeRtfText(txt);
    return tokens.length > 0 ? `{${tokens.join('')} ${encoded}}` : encoded;
  }

  if (node.nodeType !== Node.ELEMENT_NODE) return '';
  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();
  if (tag === 'br') return '\\line ';
  if (el.classList.contains('equation-wrapper') || tag === 'math-field') {
    const latex = extractLatexFromEquation(el);
    return latex ? `{\\i ${encodeRtfText(latex)}}` : '';
  }
  if (tag === 'img') {
    const alt = el.getAttribute('alt') || 'Image';
    return `{\\i ${encodeRtfText(`[Image: ${alt}]`)}}`;
  }

  const nextState: InlineStyleState = { ...state };
  if (tag === 'strong' || tag === 'b') nextState.bold = true;
  if (tag === 'em' || tag === 'i') nextState.italic = true;
  if (tag === 'u' || tag === 'ins') nextState.underline = true;
  if (tag === 's' || tag === 'strike' || tag === 'del') nextState.strike = true;
  if (tag === 'sub') nextState.subscript = true;
  if (tag === 'sup') nextState.superscript = true;
  if (tag === 'code') nextState.code = true;
  if (tag === 'mark') nextState.highlightHex = 'FFFF00';
  if (tag === 'a') {
    nextState.underline = true;
    nextState.colorHex = nextState.colorHex || '2563EB';
  }

  const st = el.style;
  if (st) {
    if (st.fontWeight === 'bold' || parseInt(st.fontWeight, 10) >= 600) nextState.bold = true;
    if (st.fontStyle === 'italic') nextState.italic = true;
    const dec = (st.textDecorationLine || st.textDecoration || '').toLowerCase();
    if (dec.includes('underline')) nextState.underline = true;
    if (dec.includes('line-through')) nextState.strike = true;
    const fg = parseColorRgb(st.color || el.getAttribute('color'));
    if (fg) nextState.colorHex = rgbToHex6(fg);
    const bg = parseColorRgb(st.backgroundColor);
    if (bg) nextState.highlightHex = rgbToHex6(bg);
    const pt = parseFontSizePt(st.fontSize);
    if (pt) nextState.fontSizePt = pt;
  }

  let out = '';
  el.childNodes.forEach((c) => {
    out += collectRtfRuns(c, nextState, colorTable);
  });
  return out;
}

function rtfAlignToken(align?: string | null): string {
  if (align === 'center') return '\\qc';
  if (align === 'right') return '\\qr';
  if (align === 'justify') return '\\qj';
  return '\\ql';
}

function convertDomToRtfBlocks(container: ParentNode, colorTable: RtfColorTable, listDepth = 0): string[] {
  const blocks: string[] = [];

  container.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = node.nodeValue?.trim();
      if (txt) {
        blocks.push(`\\pard\\ql\\sa120\\f0\\fs22 ${encodeRtfText(txt)}\\par`);
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (el.classList.contains('prodoc-page-break') || el.getAttribute('data-type') === 'page-break') {
      blocks.push('\\page');
      return;
    }

    if (/^h[1-6]$/.test(tag)) {
      const lvl = parseInt(tag[1], 10);
      const halfPtMap = [40, 32, 26, 24, 22, 20];
      const fs = halfPtMap[lvl - 1] || 22;
      const align = rtfAlignToken(el.style?.textAlign);
      const runs = collectRtfRuns(el, { bold: true }, colorTable);
      blocks.push(`\\pard${align}\\sb200\\sa100\\b\\fs${fs} ${runs}\\b0\\fs22\\par`);
      return;
    }

    if (tag === 'ul' || tag === 'ol') {
      let idx = 1;
      Array.from(el.children).forEach((child) => {
        if (child.tagName.toLowerCase() !== 'li') return;
        const liEl = child as HTMLElement;
        const prefix = tag === 'ul' ? '{\\bullet}  ' : `${idx++}.  `;
        const nested = Array.from(liEl.children).filter(
          (c) => c.tagName.toLowerCase() === 'ul' || c.tagName.toLowerCase() === 'ol'
        );
        let content = '';
        liEl.childNodes.forEach((liChild) => {
          if (
            liChild.nodeType === Node.ELEMENT_NODE &&
            ['ul', 'ol'].includes((liChild as HTMLElement).tagName.toLowerCase())
          ) {
            return;
          }
          content += collectRtfRuns(liChild, {}, colorTable);
        });
        const indent = (listDepth + 1) * 540;
        blocks.push(`\\pard\\ql\\fi-280\\li${indent}\\sa60\\fs22 ${prefix}${content}\\par`);
        nested.forEach((nl) => {
          blocks.push(...convertDomToRtfBlocks(nl, colorTable, listDepth + 1));
        });
      });
      return;
    }

    if (tag === 'table') {
      const tbl = el as HTMLTableElement;
      const rows = Array.from(tbl.querySelectorAll('tr'));
      if (rows.length === 0) return;
      const maxCols = Math.max(
        1,
        ...rows.map((r) => Array.from(r.cells).reduce((s, c) => s + Math.max(1, c.colSpan || 1), 0))
      );
      const colW = Math.max(900, Math.floor(9360 / maxCols));

      rows.forEach((tr) => {
        let rowHeader = '\\trowd\\trgaph108\\trleft0';
        let cellsBody = '';
        let rightEdge = 0;

        Array.from(tr.cells).forEach((cell) => {
          const span = Math.max(1, cell.colSpan || 1);
          rightEdge += colW * span;
          const cellBg = parseColorRgb(cell.style.backgroundColor || cell.getAttribute('data-cell-shading'));
          if (cellBg) {
            rowHeader += `\\clcbpat${colorTable.getIndex(cellBg)}`;
          } else if (cell.tagName.toLowerCase() === 'th') {
            rowHeader += '\\clcbpat3';
          }
          rowHeader += `\\clbrdrt\\brdrs\\brdrw10\\brdrcf2\\clbrdrl\\brdrs\\brdrw10\\brdrcf2\\clbrdrb\\brdrs\\brdrw10\\brdrcf2\\clbrdrr\\brdrs\\brdrw10\\brdrcf2\\cellx${rightEdge}`;
          const cellRuns = collectRtfRuns(cell, cell.tagName.toLowerCase() === 'th' ? { bold: true } : {}, colorTable);
          cellsBody += `\\pard\\intbl\\ql\\fs22 ${cellRuns}\\cell`;
        });
        blocks.push(`${rowHeader}${cellsBody}\\row`);
      });
      blocks.push('\\pard\\sa120\\par');
      return;
    }

    if (tag === 'blockquote') {
      const runs = collectRtfRuns(el, {}, colorTable);
      blocks.push(`\\pard\\ql\\li540\\sb80\\sa120\\brdrl\\brdrs\\brdrw30\\brdrcf2 ${runs}\\par`);
      return;
    }

    if (tag === 'pre') {
      blocks.push(`\\pard\\ql\\sb80\\sa120\\f1\\fs20 ${encodeRtfText(el.textContent || '')}\\f0\\fs22\\par`);
      return;
    }

    if (tag === 'hr') {
      blocks.push('\\pard\\brdrb\\brdrs\\brdrw10\\brdrcf2\\sa120\\par');
      return;
    }

    if (tag === 'div' && el.querySelector('p, h1, h2, h3, h4, h5, h6, table, ul, ol, blockquote, pre')) {
      blocks.push(...convertDomToRtfBlocks(el, colorTable, listDepth));
      return;
    }

    const align = rtfAlignToken(el.style?.textAlign);
    const runs = collectRtfRuns(el, {}, colorTable);
    blocks.push(`\\pard${align}\\sa120\\f0\\fs22 ${runs}\\par`);
  });

  return blocks;
}

export function exportToRtf(html: string, options: UnifiedExportOptions = {}): string {
  const cfg = options.pageConfig || DEFAULT_PAGE_CONFIG;
  const phys = getPhysicalDimensions(cfg.size as string, cfg.orientation, cfg.customWidth, cfg.customHeight);
  const margins = cfg.margins || DEFAULT_PAGE_CONFIG.margins;
  const colorTable = new RtfColorTable();

  const doc = parseDomFromHtml(html);
  stripEditorUiArtifacts(doc.body);
  const bodyBlocks = convertDomToRtfBlocks(doc.body, colorTable);

  if (options.footnotes && options.footnotes.length > 0) {
    bodyBlocks.push('\\pard\\sb200\\sa80\\brdrb\\brdrs\\brdrw10\\brdrcf2\\b Footnotes\\b0\\par');
    options.footnotes.forEach((fn, idx) => {
      const fDoc = parseDomFromHtml(fn.content);
      bodyBlocks.push(`\\pard\\sa60\\fs20 ${idx + 1}. ${collectRtfRuns(fDoc.body, {}, colorTable)}\\fs22\\par`);
    });
  }
  if (options.endnotes && options.endnotes.length > 0) {
    bodyBlocks.push('\\pard\\sb200\\sa80\\brdrb\\brdrs\\brdrw10\\brdrcf2\\b Endnotes\\b0\\par');
    options.endnotes.forEach((en, idx) => {
      const eDoc = parseDomFromHtml(en.content);
      bodyBlocks.push(`\\pard\\sa60\\fs20 ${idx + 1}. ${collectRtfRuns(eDoc.body, {}, colorTable)}\\fs22\\par`);
    });
  }

  const paperW = Math.round(phys.widthInches * 1440);
  const paperH = Math.round(phys.heightInches * 1440);
  const mTop = Math.round((margins.top || 1) * 1440);
  const mBot = Math.round((margins.bottom || 1) * 1440);
  const mLeft = Math.round((margins.left || 1) * 1440);
  const mRight = Math.round((margins.right || 1) * 1440);
  const orientToken = cfg.orientation === 'landscape' ? '\\landscape' : '';

  const includeHF = options.includeHeaderFooter !== false;
  const hdrText = includeHF ? cleanHeaderFooterHtml(options.headerContent).replace(/<[^>]+>/g, ' ').trim() : '';
  const ftrText = includeHF ? cleanHeaderFooterHtml(options.footerContent).replace(/<[^>]+>/g, ' ').trim() : '';
  const hdrXml = hdrText ? `{\\header\\pard\\qr\\fs18 ${encodeRtfText(hdrText)}\\par}` : '';
  const ftrXml = ftrText ? `{\\footer\\pard\\qr\\fs18 ${encodeRtfText(ftrText)}\\par}` : '';

  return [
    '{\\rtf1\\ansi\\ansicpg1252\\deff0\\nouicompat',
    '{\\fonttbl{\\f0\\fswiss\\fcharset0 Calibri;}{\\f1\\fmodern\\fcharset0 Consolas;}{\\f2\\froman\\fcharset0 Times New Roman;}}',
    colorTable.toString(),
    `\\paperw${paperW}\\paperh${paperH}${orientToken}\\margt${mTop}\\margb${mBot}\\margl${mLeft}\\margr${mRight}`,
    '\\viewkind1\\uc1',
    hdrXml,
    ftrXml,
    ...bodyBlocks,
    '}',
  ]
    .filter(Boolean)
    .join('\r\n');
}

// ============================================================================
// 5. High-Fidelity Markdown Exporter (GFM Tables, Math, Callouts)
// ============================================================================
export function exportToMarkdown(html: string, options: UnifiedExportOptions = {}): string {
  const doc = parseDomFromHtml(html);
  stripEditorUiArtifacts(doc.body);

  // Pre-materialize empty custom/math/page-break elements before Turndown's blank-node pruning
  const tokenMap = new Map<string, string>();
  let tokenIdx = 0;

  doc.body.querySelectorAll('.equation-wrapper, math-field').forEach((node) => {
    // Avoid double-processing a <math-field> already inside a handled .equation-wrapper
    if (!node.isConnected) return;
    const el = node as HTMLElement;
    const latex = extractLatexFromEquation(el);
    if (!latex) return;
    const isBlock = el.getAttribute('data-display') === 'block';
    const token = `PRODOCEQTOKEN${tokenIdx++}END`;
    tokenMap.set(token, isBlock ? `\n\n$$\n${latex}\n$$\n\n` : `$${latex}$`);
    el.replaceWith(doc.createTextNode(token));
  });

  doc.body.querySelectorAll('.prodoc-page-break, [data-type="page-break"]').forEach((node) => {
    if (!node.isConnected) return;
    const token = `PRODOCPBTOKEN${tokenIdx++}END`;
    tokenMap.set(token, '\n\n---\n\n');
    node.replaceWith(doc.createTextNode(token));
  });

  const turndown = new TurndownService({
    headingStyle: 'atx',
    codeBlockStyle: 'fenced',
    bulletListMarker: '-',
    hr: '---',
    emDelimiter: '*',
    strongDelimiter: '**',
  });

  // Strikethrough rule
  turndown.addRule('strikethrough', {
    filter: (node) => ['s', 'del', 'strike'].includes(node.nodeName.toLowerCase()),
    replacement: (content) => `~~${content}~~`,
  });

  // GFM Table rule
  turndown.addRule('gfmTable', {
    filter: 'table',
    replacement: (_content, node) => {
      const tbl = node as HTMLTableElement;
      const rows = Array.from(tbl.querySelectorAll('tr'));
      if (rows.length === 0) return '';
      const lines: string[] = [];

      rows.forEach((tr, rIdx) => {
        const cellTexts = Array.from(tr.cells).map((cell) => {
          const md = turndown
            .turndown(cell.innerHTML)
            .replace(/\n+/g, ' ')
            .replace(/\|/g, '\\|')
            .trim();
          return md || ' ';
        });
        lines.push(`| ${cellTexts.join(' | ')} |`);
        if (rIdx === 0) {
          lines.push(`| ${cellTexts.map(() => '---').join(' | ')} |`);
        }
      });

      return `\n\n${lines.join('\n')}\n\n`;
    },
  });

  let md = turndown.turndown(doc.body.innerHTML).trim();
  tokenMap.forEach((replacement, token) => {
    md = md.split(token).join(replacement);
  });

  if (options.footnotes && options.footnotes.length > 0) {
    const fnLines = options.footnotes.map((fn, idx) => {
      const fnText = turndown.turndown(fn.content).replace(/\n+/g, ' ').trim();
      return `[^${idx + 1}]: ${fnText}`;
    });
    md += `\n\n---\n\n${fnLines.join('\n')}`;
  }

  return md.replace(/\n{3,}/g, '\n\n');
}

// ============================================================================
// 6. Deterministic Structural Plain Text Exporter
// ============================================================================
function extractTextFromInlineNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.nodeValue || '';
  if (node.nodeType !== Node.ELEMENT_NODE) return '';
  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();
  if (tag === 'br') return '\n';
  if (el.classList.contains('equation-wrapper') || tag === 'math-field') {
    const latex = extractLatexFromEquation(el);
    return latex ? `[Formula: ${latex}]` : '';
  }
  let out = '';
  el.childNodes.forEach((c) => {
    out += extractTextFromInlineNode(c);
  });
  return out;
}

function walkPlainTextBlocks(container: ParentNode, listDepth = 0): string[] {
  const chunks: string[] = [];
  container.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = node.nodeValue?.trim();
      if (txt) chunks.push(txt);
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (el.classList.contains('prodoc-page-break') || el.getAttribute('data-type') === 'page-break') {
      chunks.push('----------------------------------------');
      return;
    }
    if (tag === 'hr') {
      chunks.push('----------------------------------------');
      return;
    }
    if (/^h[1-6]$/.test(tag)) {
      const headingText = extractTextFromInlineNode(el).replace(/\s+/g, ' ').trim();
      if (headingText) {
        if (tag === 'h1') {
          chunks.push(`${headingText}\n${'='.repeat(Math.min(60, headingText.length))}`);
        } else if (tag === 'h2') {
          chunks.push(`${headingText}\n${'-'.repeat(Math.min(60, headingText.length))}`);
        } else {
          chunks.push(headingText);
        }
      }
      return;
    }
    if (tag === 'ul' || tag === 'ol') {
      let num = 1;
      const listLines: string[] = [];
      const pad = '  '.repeat(listDepth);
      Array.from(el.children).forEach((child) => {
        if (child.tagName.toLowerCase() !== 'li') return;
        const liEl = child as HTMLElement;
        const nested = Array.from(liEl.children).filter((c) =>
          ['ul', 'ol'].includes(c.tagName.toLowerCase())
        );
        let inlineTxt = '';
        liEl.childNodes.forEach((c) => {
          if (
            c.nodeType === Node.ELEMENT_NODE &&
            ['ul', 'ol'].includes((c as HTMLElement).tagName.toLowerCase())
          ) {
            return;
          }
          inlineTxt += extractTextFromInlineNode(c);
        });
        const prefix = tag === 'ul' ? '• ' : `${num++}. `;
        const cleaned = inlineTxt.replace(/\s+/g, ' ').trim();
        if (cleaned) listLines.push(`${pad}${prefix}${cleaned}`);
        nested.forEach((nl) => {
          listLines.push(...walkPlainTextBlocks(nl, listDepth + 1));
        });
      });
      if (listLines.length > 0) chunks.push(listLines.join('\n'));
      return;
    }
    if (tag === 'table') {
      const rows = Array.from(el.querySelectorAll('tr'));
      const rowStrings = rows.map((tr) =>
        Array.from(tr.cells)
          .map((cell) => extractTextFromInlineNode(cell).replace(/\s+/g, ' ').trim())
          .join(' | ')
      );
      if (rowStrings.length > 0) chunks.push(rowStrings.join('\n'));
      return;
    }
    if (tag === 'blockquote') {
      const txt = extractTextFromInlineNode(el)
        .trim()
        .split('\n')
        .map((line) => `> ${line.trim()}`)
        .join('\n');
      if (txt) chunks.push(txt);
      return;
    }
    if (tag === 'pre') {
      const code = el.textContent?.trim();
      if (code) chunks.push(code);
      return;
    }
    if (tag === 'div' && el.querySelector('p, h1, h2, h3, h4, h5, h6, table, ul, ol, blockquote, pre')) {
      chunks.push(...walkPlainTextBlocks(el, listDepth));
      return;
    }

    const para = extractTextFromInlineNode(el).replace(/[ \t]+/g, ' ').trim();
    if (para) chunks.push(para);
  });
  return chunks;
}

export function exportToPlainText(html: string, options: UnifiedExportOptions = {}): string {
  const doc = parseDomFromHtml(html);
  stripEditorUiArtifacts(doc.body);
  const chunks = walkPlainTextBlocks(doc.body);

  if (options.footnotes && options.footnotes.length > 0) {
    chunks.push('Footnotes:');
    options.footnotes.forEach((fn, idx) => {
      const fDoc = parseDomFromHtml(fn.content);
      chunks.push(`[${idx + 1}] ${extractTextFromInlineNode(fDoc.body).replace(/\s+/g, ' ').trim()}`);
    });
  }
  if (options.endnotes && options.endnotes.length > 0) {
    chunks.push('Endnotes:');
    options.endnotes.forEach((en, idx) => {
      const eDoc = parseDomFromHtml(en.content);
      chunks.push(`[${idx + 1}] ${extractTextFromInlineNode(eDoc.body).replace(/\s+/g, ' ').trim()}`);
    });
  }

  return chunks.join('\n\n').trim();
}

// ============================================================================
// 7. Canonical JSON Document Model Exporter
// ============================================================================
export function exportToJsonDocument(html: string, options: UnifiedExportOptions = {}): string {
  const title = options.title || 'Document';
  const cfg = options.pageConfig || DEFAULT_PAGE_CONFIG;
  const baseModel =
    options.documentModel ||
    htmlToJSONDocument(html, title, cfg, new Date(), undefined, options.footnotes, options.endnotes);

  const enriched: JSONDocumentModel = {
    ...baseModel,
    metadata: {
      ...baseModel.metadata,
      title,
      lastModified: new Date().toISOString(),
    },
    pageConfig: cfg,
    headerContent: options.headerContent ?? baseModel.headerContent,
    footerContent: options.footerContent ?? baseModel.footerContent,
    footnotes: options.footnotes ?? baseModel.footnotes,
    endnotes: options.endnotes ?? baseModel.endnotes,
  };

  return JSON.stringify(enriched, null, 2);
}

// ============================================================================
// Unified Orchestrator & Browser Download Helper
// ============================================================================
export async function buildExportArtifact(
  format: Exclude<ExportType, 'pdf'>,
  html: string,
  options: UnifiedExportOptions = {}
): Promise<ExportArtifact> {
  const title = options.title || 'Document';
  switch (format) {
    case 'docx': {
      const blob = await exportToDocx(html, options);
      return {
        data: blob,
        mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ext: 'docx',
        filename: sanitizeFileName(title, 'docx'),
      };
    }
    case 'doc':
      return {
        data: exportToDoc(html, options),
        mime: 'application/msword;charset=utf-8',
        ext: 'doc',
        filename: sanitizeFileName(title, 'doc'),
      };
    case 'rtf':
      return {
        data: exportToRtf(html, options),
        mime: 'application/rtf;charset=utf-8',
        ext: 'rtf',
        filename: sanitizeFileName(title, 'rtf'),
      };
    case 'html':
      return {
        data: exportToHtml(html, options),
        mime: 'text/html;charset=utf-8',
        ext: 'html',
        filename: sanitizeFileName(title, 'html'),
      };
    case 'md':
      return {
        data: exportToMarkdown(html, options),
        mime: 'text/markdown;charset=utf-8',
        ext: 'md',
        filename: sanitizeFileName(title, 'md'),
      };
    case 'txt':
      return {
        data: exportToPlainText(html, options),
        mime: 'text/plain;charset=utf-8',
        ext: 'txt',
        filename: sanitizeFileName(title, 'txt'),
      };
    case 'json':
      return {
        data: exportToJsonDocument(html, options),
        mime: 'application/json;charset=utf-8',
        ext: 'json',
        filename: sanitizeFileName(title, 'json'),
      };
  }
}

export function triggerArtifactDownload(artifact: ExportArtifact): void {
  const blob =
    artifact.data instanceof Blob ? artifact.data : new Blob([artifact.data], { type: artifact.mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = artifact.filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
