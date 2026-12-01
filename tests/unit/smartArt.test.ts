import { describe, it, expect } from 'vitest';
import {
  SMARTART_CATEGORIES,
  SMARTART_LAYOUTS,
  createDefaultSmartArtConfig,
  renderSmartArtSVG,
  renderSmartArtPreviewSVG,
  createSmartArtHTML,
  parseSmartArtFromElement,
  addSmartArtNode,
  removeSmartArtNode,
  updateSmartArtNodeText,
  promoteSmartArtNode,
  demoteSmartArtNode,
  moveSmartArtNode,
  toggleSmartArtRtl,
  resetSmartArtGraphic,
  convertSmartArtToTextHTML,
  convertSmartArtToShapesHTML,
  countAllNodes,
  updateSmartArtElement,
} from '../../utils/smartArtEngine';
import { BlockNormalizer } from '../../utils/layout/BlockNormalizer';
import { computeAnchoredPopover } from '../../utils/viewportPosition';
import { globalSpellGrammarService } from '../../utils/spellGrammarService';
import { htmlToJSONDocument, jsonDocumentToHtml } from '../../utils/documentModel';
import { getShapeHtml } from '../../components/ribbon/tabs/InsertTab/illustrations/ShapesTool';
import { parseShapeFromElement, updateShapeElement } from '../../utils/shapeEngine';
import { LineShapes } from '../../components/ribbon/tabs/InsertTab/illustrations/Shapes/lines';
import { RectangleShapes } from '../../components/ribbon/tabs/InsertTab/illustrations/Shapes/rectangles';
import { BasicShapes } from '../../components/ribbon/tabs/InsertTab/illustrations/Shapes/basicShapes';
import { FlowchartShapes } from '../../components/ribbon/tabs/InsertTab/illustrations/Shapes/flowchart';
import { PageConfig } from '../../types';

const TEST_PAGE_CONFIG: PageConfig = {
  size: 'Letter',
  orientation: 'portrait',
  margins: { top: 1, bottom: 1, left: 1, right: 1, gutter: 0 },
  marginPreset: 'normal',
  background: 'none',
  headerDistance: 0.5,
  footerDistance: 0.5,
  verticalAlign: 'top',
};

describe('SmartArt Engine & Full MS Word Parity', () => {
  it('exposes all 8 MS Word SmartArt categories and 26 distinct layouts', () => {
    const concreteCategories = SMARTART_CATEGORIES.filter((c) => c.id !== 'all');
    expect(concreteCategories).toHaveLength(8);
    expect(SMARTART_LAYOUTS.length).toBeGreaterThanOrEqual(26);
    const categories = new Set(SMARTART_LAYOUTS.map((l) => l.category));
    for (const cat of concreteCategories) {
      expect(categories.has(cat.id)).toBe(true);
    }
  });

  it('renders crisp responsive SVG with max-width:100% and selectable prodoc-smartart-node groups for every layout', () => {
    for (const layout of SMARTART_LAYOUTS) {
      const cfg = createDefaultSmartArtConfig(layout.id, layout.category);
      const svg = renderSmartArtSVG(cfg);
      expect(svg).toContain('<svg');
      expect(svg).toMatch(/max-width:\s*100%/);
      expect(svg).toContain('viewBox=');
      expect(svg).toContain('class="prodoc-smartart-node"');
      expect(svg).toContain(`data-node-id="${cfg.nodes[0].id}"`);
      const preview = renderSmartArtPreviewSVG(layout.id);
      expect(preview).toContain('<svg');
    }
  });

  it('persists widthPx and max-width:100% via updateSmartArtElement', () => {
    const cfg = createDefaultSmartArtConfig('basic-process', 'process');
    const host = document.createElement('div');
    host.className = 'prodoc-smartart';

    updateSmartArtElement(host, { ...cfg, widthPx: 480 });
    expect(host.style.width).toBe('480px');
    expect(host.style.maxWidth).toBe('100%');

    updateSmartArtElement(host, { ...cfg, widthPx: 120 });
    expect(host.style.width).toBe('220px');

    updateSmartArtElement(host, { ...cfg, widthPx: undefined });
    expect(host.style.width).toBe('100%');
    expect(host.style.maxWidth).toBe('100%');
  });

  it('supports adding nodes (after, before, above, below, assistant), updating text, and removing nodes', () => {
    let cfg = createDefaultSmartArtConfig('org-chart', 'hierarchy');
    const rootId = cfg.nodes[0].id;
    const beforeCount = countAllNodes(cfg.nodes);

    cfg = addSmartArtNode(cfg, rootId, 'below');
    expect(countAllNodes(cfg.nodes)).toBe(beforeCount + 1);

    cfg = addSmartArtNode(cfg, rootId, 'assistant');
    expect(countAllNodes(cfg.nodes)).toBe(beforeCount + 2);
    expect(cfg.nodes[0].children?.some((c) => c.isAssistant === true)).toBe(true);

    const firstChildId = cfg.nodes[0].children![0].id;
    cfg = addSmartArtNode(cfg, firstChildId, 'before');
    cfg = addSmartArtNode(cfg, firstChildId, 'after');
    cfg = addSmartArtNode(cfg, firstChildId, 'above');
    expect(countAllNodes(cfg.nodes)).toBe(beforeCount + 5);

    cfg = updateSmartArtNodeText(cfg, firstChildId, 'Operations Lead', 'Global delivery');
    const jsonText = JSON.stringify(cfg.nodes);
    expect(jsonText).toContain('Operations Lead');
    expect(jsonText).toContain('Global delivery');

    // Remove the newly added leaf node (assistant) cleanly
    const assistantNode = cfg.nodes[0].children!.find((c) => c.isAssistant === true)!;
    const countBeforeDel = countAllNodes(cfg.nodes);
    cfg = removeSmartArtNode(cfg, assistantNode.id);
    expect(countAllNodes(cfg.nodes)).toBe(countBeforeDel - 1);
  });

  it('supports promote, demote, move up/down, RTL flip, and reset graphic', () => {
    let cfg = createDefaultSmartArtConfig('basic-process', 'process');
    const firstId = cfg.nodes[0].id;
    const secondId = cfg.nodes[1].id;

    // Demote second node under first
    cfg = demoteSmartArtNode(cfg, secondId);
    expect(cfg.nodes[0].children?.some((c) => c.id === secondId)).toBe(true);

    // Promote it back to top level
    cfg = promoteSmartArtNode(cfg, secondId);
    expect(cfg.nodes.some((n) => n.id === secondId)).toBe(true);

    // Move up/down reordering
    const origIdx = cfg.nodes.findIndex((n) => n.id === firstId);
    cfg = moveSmartArtNode(cfg, firstId, 'down');
    expect(cfg.nodes.findIndex((n) => n.id === firstId)).toBe(origIdx + 1);
    cfg = moveSmartArtNode(cfg, firstId, 'up');
    expect(cfg.nodes.findIndex((n) => n.id === firstId)).toBe(origIdx);

    // RTL flip & Reset
    cfg = toggleSmartArtRtl(cfg);
    expect(cfg.rtl).toBe(true);
    cfg = { ...cfg, paletteId: 'sunset-warm', styleId: 'intense' };
    cfg = resetSmartArtGraphic(cfg);
    expect(cfg.rtl).toBe(false);
    expect(cfg.paletteId).toBe('colorful-accent');
    expect(cfg.styleId).toBe('subtle');
  });

  it('serializes, parses from DOM, converts to text/shapes, and survives normalization & JSON round-trip', () => {
    const cfg = createDefaultSmartArtConfig('basic-cycle', 'cycle');
    const html = createSmartArtHTML(cfg);
    const container = document.createElement('div');
    container.innerHTML = html;
    const host = container.querySelector<HTMLElement>('.prodoc-smartart');
    expect(host).toBeTruthy();

    const parsed = parseSmartArtFromElement(host);
    expect(parsed?.id).toBe(cfg.id);
    expect(parsed?.layoutId).toBe('basic-cycle');

    // BlockNormalizer preserves .prodoc-smartart intact
    const normalizedBlocks = BlockNormalizer.normalize(html);
    const normalized = normalizedBlocks.map((el) => el.outerHTML).join('');
    expect(normalized).toContain('prodoc-smartart');
    expect(normalized).toContain('data-smartart-config');

    // JSONDocumentModel round-trip preserves .prodoc-smartart
    const jsonDoc = htmlToJSONDocument(html, 'SmartArt Test', TEST_PAGE_CONFIG);
    const roundTripped = jsonDocumentToHtml(jsonDoc);
    expect(roundTripped).toContain('prodoc-smartart');
    expect(roundTripped).toContain('data-smartart-config');

    // Conversions
    const textHtml = convertSmartArtToTextHTML(cfg);
    expect(textHtml).toContain('<ul>');
    expect(textHtml).toContain('<li>');

    const shapesHtml = convertSmartArtToShapesHTML(cfg);
    expect(shapesHtml).toContain('prodoc-shape');
    expect(shapesHtml).toContain('<svg');
  });
});

describe('Shapes Rendering, Vector Fidelity & Normalization', () => {
  it('renders crisp geometric SVG for primary shapes without nesting divs inside spans', () => {
    const rectDef = RectangleShapes.find((s) => s.id === 'Rectangle')!;
    const rectHtml = getShapeHtml(rectDef, { color: '#2563eb', fillMode: 'tinted', size: 'md' });
    const container = document.createElement('div');
    container.innerHTML = rectHtml;

    const span = container.querySelector('span.prodoc-shape');
    expect(span).toBeTruthy();
    expect(span?.querySelector('div')).toBeNull();
    expect(span?.querySelector('svg rect')).toBeTruthy();
    expect(span?.getAttribute('style')).toContain('max-width: 100%');
  });

  it('uses fill-rule="evenodd" with stroke="none" for double-contour 2048px glyph shapes', () => {
    const cloudDef = BasicShapes.find((s) => s.id === 'Cloud') || FlowchartShapes[4];
    const html = getShapeHtml(cloudDef, { color: '#059669', fillMode: 'outline', size: 'lg' });
    expect(html).toContain('fill-rule="evenodd"');
    expect(html).toContain('stroke="none"');
    expect(html).toContain('fill="#059669"');
  });

  it('assigns unique marker IDs to multiple arrow connectors and creates editable TextBox', () => {
    const arrowDef = LineShapes.find((s) => s.id === 'StraightConnectorArrow')!;
    const blueArrow = getShapeHtml(arrowDef, { color: '#2563eb' });
    const roseArrow = getShapeHtml(arrowDef, { color: '#e11d48' });
    const idBlue = blueArrow.match(/<marker id="([^"]+)"/)?.[1];
    const idRose = roseArrow.match(/<marker id="([^"]+)"/)?.[1];
    expect(idBlue).toBeTruthy();
    expect(idRose).toBeTruthy();
    expect(idBlue).not.toBe(idRose);

    const textBoxDef = BasicShapes.find((s) => s.id === 'TextBox')!;
    const textBoxHtml = getShapeHtml(textBoxDef, { color: '#4f46e5', fillMode: 'tinted' });
    expect(textBoxHtml).toContain('prodoc-textbox');
    expect(textBoxHtml).toContain('contenteditable="true"');
  });

  it('parses, styles, rotates, swaps geometry, and preserves inner text like MS Word Shape Format', () => {
    const rectDef = RectangleShapes.find((s) => s.id === 'Rectangle')!;
    const html = getShapeHtml(rectDef, { color: '#2563eb', fillMode: 'outline', size: 'md' });
    const container = document.createElement('div');
    container.innerHTML = html;
    const host = container.querySelector<HTMLElement>('.prodoc-shape')!;
    expect(host).toBeTruthy();

    const textSpan = host.querySelector<HTMLElement>('.prodoc-shape-text')!;
    expect(textSpan).toBeTruthy();
    textSpan.textContent = 'Process Step A';

    const parsed = parseShapeFromElement(host)!;
    expect(parsed.shapeId).toBe('Rectangle');
    expect(parsed.text).toBe('Process Step A');

    updateShapeElement(host, {
      ...parsed,
      shapeId: 'Diamond',
      fillMode: 'solid',
      strokeWidth: 3,
      dashStyle: 'dashed',
      rotation: 90,
      flipH: true,
    });

    expect(host.getAttribute('data-shape-id')).toBe('Diamond');
    expect(host.getAttribute('data-shape-fill')).toBe('solid');
    expect(host.querySelector('svg polygon')).toBeTruthy();
    expect(host.innerHTML).toContain('stroke-dasharray');
    expect(host.innerHTML).toContain('rotate(90deg)');
    expect(host.querySelector('.prodoc-shape-text')?.textContent).toBe('Process Step A');
  });
});

describe('Viewport Clamping & Proofing Fixes', () => {
  it('clamps anchored popover within visualViewport bounds respecting preferredSide and offset', () => {
    const pos = computeAnchoredPopover(
      { top: 750, bottom: 780, left: 310, right: 365, width: 55, height: 30, x: 310, y: 750, toJSON: () => ({}) },
      null,
      { preferredWidth: 220, fallbackHeight: 180, margin: 12, preferredSide: 'top', align: 'right', offset: 10 }
    );
    expect(pos.left).toBeGreaterThanOrEqual(12);
    expect(pos.top).toBeGreaterThanOrEqual(12);
    expect(pos.left + 220).toBeLessThanOrEqual(window.innerWidth);
  });

  it('flags common misspellings and repeated words accurately while skipping valid English prose', () => {
    const html = '<p>This documnet explains teh system architecture and the the core goals clearly.</p>';
    const doc = htmlToJSONDocument(html, 'Proof Test', TEST_PAGE_CONFIG);
    const diags = globalSpellGrammarService.runDiagnostics(doc);
    const words = diags.map((d) => d.word.toLowerCase());
    expect(words).toContain('documnet');
    expect(words).toContain('teh');
    expect(words).toContain('the the');
    expect(words).not.toContain('architecture');
    expect(words).not.toContain('explains');
  });
});
