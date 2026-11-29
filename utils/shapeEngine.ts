// utils/shapeEngine.ts
// Complete MS Word-parity Shape geometry, styling, DOM serialization & editing engine

import { LineShapes } from '../components/ribbon/tabs/InsertTab/illustrations/Shapes/lines';
import { RectangleShapes } from '../components/ribbon/tabs/InsertTab/illustrations/Shapes/rectangles';
import { BasicShapes } from '../components/ribbon/tabs/InsertTab/illustrations/Shapes/basicShapes';
import { BlockArrowShapes } from '../components/ribbon/tabs/InsertTab/illustrations/Shapes/blockArrows';
import { EquationShapes } from '../components/ribbon/tabs/InsertTab/illustrations/Shapes/equationShapes';
import { FlowchartShapes } from '../components/ribbon/tabs/InsertTab/illustrations/Shapes/flowchart';
import { StarsAndBannersShapes } from '../components/ribbon/tabs/InsertTab/illustrations/Shapes/starsAndBanners';

export interface ShapeDef {
  id: string;
  title: string;
  path: string;
}

export type ShapeFillMode = 'outline' | 'tinted' | 'solid';
export type ShapeSizePreset = 'sm' | 'md' | 'lg';
export type ShapeDashStyle = 'solid' | 'dashed' | 'dotted';
export type ShapeAlignMode = 'inline' | 'left' | 'center' | 'right';

export interface ShapeStyleOptions {
  color?: string;
  fillMode?: ShapeFillMode;
  size?: ShapeSizePreset;
}

export interface ShapeInstanceConfig {
  shapeId: string;
  title: string;
  fillColor: string;
  fillMode: ShapeFillMode;
  strokeColor: string;
  strokeWidth: number;
  dashStyle: ShapeDashStyle;
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  shadow: boolean;
  width: number;
  height: number;
  align: ShapeAlignMode;
  text: string;
}

export interface ShapeStylePreset {
  id: string;
  label: string;
  strokeColor: string;
  fillMode: ShapeFillMode;
  strokeWidth: number;
  shadow: boolean;
}

export const SHAPE_COLOR_SWATCHES = [
  { id: 'ink', label: 'Theme Ink', value: 'currentColor', swatch: '#334155' },
  { id: 'blue', label: 'Office Blue', value: '#2563eb', swatch: '#2563eb' },
  { id: 'indigo', label: 'Indigo', value: '#4f46e5', swatch: '#4f46e5' },
  { id: 'teal', label: 'Teal', value: '#0d9488', swatch: '#0d9488' },
  { id: 'emerald', label: 'Green', value: '#059669', swatch: '#059669' },
  { id: 'amber', label: 'Gold', value: '#d97706', swatch: '#d97706' },
  { id: 'rose', label: 'Crimson', value: '#e11d48', swatch: '#e11d48' },
  { id: 'slate', label: 'Slate Gray', value: '#64748b', swatch: '#64748b' },
];

export const MS_WORD_SHAPE_PRESETS: ShapeStylePreset[] = [
  { id: 'outline-ink', label: 'Ink Outline', strokeColor: 'currentColor', fillMode: 'outline', strokeWidth: 2, shadow: false },
  { id: 'outline-blue', label: 'Blue Outline', strokeColor: '#2563eb', fillMode: 'outline', strokeWidth: 2, shadow: false },
  { id: 'subtle-blue', label: 'Subtle Blue', strokeColor: '#2563eb', fillMode: 'tinted', strokeWidth: 2, shadow: false },
  { id: 'subtle-emerald', label: 'Subtle Green', strokeColor: '#059669', fillMode: 'tinted', strokeWidth: 2, shadow: false },
  { id: 'subtle-amber', label: 'Subtle Gold', strokeColor: '#d97706', fillMode: 'tinted', strokeWidth: 2, shadow: false },
  { id: 'solid-blue', label: 'Moderate Blue', strokeColor: '#2563eb', fillMode: 'solid', strokeWidth: 2, shadow: true },
  { id: 'solid-indigo', label: 'Moderate Indigo', strokeColor: '#4f46e5', fillMode: 'solid', strokeWidth: 2, shadow: true },
  { id: 'solid-rose', label: 'Intense Rose', strokeColor: '#e11d48', fillMode: 'solid', strokeWidth: 2, shadow: true },
];

export const SHAPE_CATEGORIES = [
  { title: 'Lines', shapes: LineShapes },
  { title: 'Rectangles', shapes: RectangleShapes },
  { title: 'Basic Shapes', shapes: BasicShapes },
  { title: 'Block Arrows', shapes: BlockArrowShapes },
  { title: 'Equation Shapes', shapes: EquationShapes },
  { title: 'Flowchart', shapes: FlowchartShapes },
  { title: 'Stars and Banners', shapes: StarsAndBannersShapes },
];

export const ALL_SHAPES: ShapeDef[] = SHAPE_CATEGORIES.flatMap((c) => c.shapes);

export function findShapeDef(id: string): ShapeDef {
  return ALL_SHAPES.find((s) => s.id === id) || { id, title: id, path: '' };
}

let shapeUidCounter = 0;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function resolveFillPaint(strokeColor: string, fillMode: ShapeFillMode): string {
  if (fillMode === 'outline') return 'transparent';
  if (fillMode === 'solid') return strokeColor;
  if (strokeColor === 'currentColor') return 'rgba(37, 99, 235, 0.14)';
  if (/^#[0-9a-fA-F]{6}$/.test(strokeColor)) return `${strokeColor}24`;
  return 'rgba(37, 99, 235, 0.14)';
}

function getBaseDimension(size: ShapeSizePreset): number {
  if (size === 'sm') return 72;
  if (size === 'lg') return 156;
  return 108;
}

export function getDefaultDimensionsForShape(shapeId: string, sizePreset: ShapeSizePreset = 'md'): { width: number; height: number } {
  const base = getBaseDimension(sizePreset);
  const rectW = Math.round(base * 1.35);
  const rectH = Math.round(base * 0.82);

  switch (shapeId) {
    case 'TextBox':
      return { width: Math.max(150, rectW + 24), height: 66 };
    case 'Rectangle':
    case 'RoundedRectangle':
    case 'Process':
    case 'AlternateProcess':
    case 'Diamond':
    case 'Decision':
    case 'Parallelogram':
    case 'Data':
    case 'Trapezoid':
    case 'Hexagon':
    case 'Preparation':
    case 'RightArrow':
    case 'LeftArrow':
      return { width: rectW, height: rectH };
    case 'UpArrow':
    case 'DownArrow':
      return { width: rectH, height: rectW };
    case 'LeftRightArrow':
    case 'Terminator':
      return { width: rectW, height: Math.round(rectH * 0.78) };
    case 'UpDownArrow':
      return { width: Math.round(rectH * 0.78), height: rectW };
    case 'MathMinus':
      return { width: base, height: Math.round(base * 0.45) };
    default:
      return { width: base, height: base };
  }
}

export function createShapeConfig(shape: ShapeDef, options: ShapeStyleOptions = {}): ShapeInstanceConfig {
  const strokeColor = options.color || 'currentColor';
  const fillMode: ShapeFillMode = options.fillMode || 'outline';
  const sizePreset: ShapeSizePreset = options.size || 'md';
  const { width, height } = getDefaultDimensionsForShape(shape.id, sizePreset);

  return {
    shapeId: shape.id,
    title: shape.title,
    fillColor: resolveFillPaint(strokeColor, fillMode),
    fillMode,
    strokeColor,
    strokeWidth: 2,
    dashStyle: 'solid',
    rotation: 0,
    flipH: false,
    flipV: false,
    shadow: false,
    width,
    height,
    align: 'inline',
    text: shape.id === 'TextBox' ? 'Text Box' : '',
  };
}

function getDashAttr(dashStyle: ShapeDashStyle, strokeWidth: number): string {
  if (dashStyle === 'dashed') return `stroke-dasharray="${strokeWidth * 4} ${strokeWidth * 2.5}"`;
  if (dashStyle === 'dotted') return `stroke-dasharray="${strokeWidth} ${strokeWidth * 2.2}" stroke-linecap="round"`;
  return '';
}

export function isLineConnectorShape(shapeId: string): boolean {
  return LineShapes.some((s) => s.id === shapeId);
}

export function shapeSupportsInnerText(shapeId: string): boolean {
  return shapeId !== 'TextBox' && !isLineConnectorShape(shapeId);
}

export function renderShapeSvgInner(shape: ShapeDef, config: ShapeInstanceConfig): string {
  const strokeColor = config.strokeColor || 'currentColor';
  const fillPaint = resolveFillPaint(strokeColor, config.fillMode);
  const sw = Math.max(1, Math.min(8, Number(config.strokeWidth) || 2));
  const dashAttr = getDashAttr(config.dashStyle, sw);
  const uid = `${++shapeUidCounter}`;

  const transforms: string[] = [];
  if (config.rotation) transforms.push(`rotate(${config.rotation}deg)`);
  if (config.flipH) transforms.push('scaleX(-1)');
  if (config.flipV) transforms.push('scaleY(-1)');
  const transformCss = transforms.length ? `transform: ${transforms.join(' ')};` : '';
  const shadowCss = config.shadow ? 'filter: drop-shadow(0 3px 6px rgba(15, 23, 42, 0.22));' : '';
  const svgBaseStyle = `display: block; width: 100%; height: 100%; max-width: 100%; overflow: visible; pointer-events: none; ${transformCss} ${shadowCss}`;

  switch (shape.id) {
    case 'StraightConnector':
      return `<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style="${svgBaseStyle}">
        <line x1="8" y1="92" x2="92" y2="8" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" stroke-linecap="round" />
      </svg>`;

    case 'StraightConnectorArrow': {
      const mEnd = `shape-arrow-end-${uid}`;
      return `<svg width="100%" height="100%" viewBox="0 0 100 100" style="${svgBaseStyle}">
        <defs>
          <marker id="${mEnd}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="${strokeColor}" />
          </marker>
        </defs>
        <line x1="10" y1="90" x2="86" y2="14" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} stroke-linecap="round" marker-end="url(#${mEnd})" />
      </svg>`;
    }

    case 'StraightConnectorTwoArrow': {
      const mStart = `shape-arrow-start-${uid}`;
      const mEnd = `shape-arrow-end-${uid}`;
      return `<svg width="100%" height="100%" viewBox="0 0 100 100" style="${svgBaseStyle}">
        <defs>
          <marker id="${mStart}" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 10 0 L 0 5 L 10 10 z" fill="${strokeColor}" />
          </marker>
          <marker id="${mEnd}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="${strokeColor}" />
          </marker>
        </defs>
        <line x1="14" y1="86" x2="86" y2="14" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} stroke-linecap="round" marker-start="url(#${mStart})" marker-end="url(#${mEnd})" />
      </svg>`;
    }

    case 'Rectangle':
    case 'Process':
      return `<svg width="100%" height="100%" viewBox="0 0 120 80" preserveAspectRatio="none" style="${svgBaseStyle}">
        <rect x="2" y="2" width="116" height="76" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" />
      </svg>`;

    case 'RoundedRectangle':
    case 'AlternateProcess':
      return `<svg width="100%" height="100%" viewBox="0 0 120 80" preserveAspectRatio="none" style="${svgBaseStyle}">
        <rect x="2" y="2" width="116" height="76" rx="14" ry="14" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" />
      </svg>`;

    case 'Terminator':
      return `<svg width="100%" height="100%" viewBox="0 0 120 60" preserveAspectRatio="none" style="${svgBaseStyle}">
        <rect x="2" y="2" width="116" height="56" rx="28" ry="28" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" />
      </svg>`;

    case 'Ellipse':
      return `<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style="${svgBaseStyle}">
        <ellipse cx="50" cy="50" rx="47" ry="47" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" />
      </svg>`;

    case 'Triangle':
      return `<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style="${svgBaseStyle}">
        <polygon points="50,4 96,96 4,96" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      </svg>`;

    case 'RightTriangle':
      return `<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style="${svgBaseStyle}">
        <polygon points="4,4 4,96 96,96" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      </svg>`;

    case 'Diamond':
    case 'Decision':
      return `<svg width="100%" height="100%" viewBox="0 0 120 80" preserveAspectRatio="none" style="${svgBaseStyle}">
        <polygon points="60,3 117,40 60,77 3,40" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      </svg>`;

    case 'Parallelogram':
    case 'Data':
      return `<svg width="100%" height="100%" viewBox="0 0 120 80" preserveAspectRatio="none" style="${svgBaseStyle}">
        <polygon points="24,3 117,3 96,77 3,77" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      </svg>`;

    case 'Trapezoid':
      return `<svg width="100%" height="100%" viewBox="0 0 120 80" preserveAspectRatio="none" style="${svgBaseStyle}">
        <polygon points="22,3 98,3 117,77 3,77" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      </svg>`;

    case 'SPentagon':
      return `<svg width="100%" height="100%" viewBox="0 0 100 100" style="${svgBaseStyle}">
        <polygon points="50,4 96,38 78,94 22,94 4,38" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      </svg>`;

    case 'Hexagon':
    case 'Preparation':
      return `<svg width="100%" height="100%" viewBox="0 0 120 80" style="${svgBaseStyle}">
        <polygon points="24,3 96,3 117,40 96,77 24,77 3,40" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      </svg>`;

    case 'Octagon':
      return `<svg width="100%" height="100%" viewBox="0 0 100 100" style="${svgBaseStyle}">
        <polygon points="30,4 70,4 96,30 96,70 70,96 30,96 4,70 4,30" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      </svg>`;

    case 'RightArrow':
      return `<svg width="100%" height="100%" viewBox="0 0 120 80" style="${svgBaseStyle}">
        <polygon points="4,24 72,24 72,6 116,40 72,74 72,56 4,56" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      </svg>`;

    case 'LeftArrow':
      return `<svg width="100%" height="100%" viewBox="0 0 120 80" style="${svgBaseStyle}">
        <polygon points="116,24 48,24 48,6 4,40 48,74 48,56 116,56" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      </svg>`;

    case 'UpArrow':
      return `<svg width="100%" height="100%" viewBox="0 0 80 120" style="${svgBaseStyle}">
        <polygon points="24,116 24,48 6,48 40,4 74,48 56,48 56,116" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      </svg>`;

    case 'DownArrow':
      return `<svg width="100%" height="100%" viewBox="0 0 80 120" style="${svgBaseStyle}">
        <polygon points="24,4 24,72 6,72 40,116 74,72 56,72 56,4" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      </svg>`;

    case 'LeftRightArrow':
      return `<svg width="100%" height="100%" viewBox="0 0 120 70" style="${svgBaseStyle}">
        <polygon points="4,35 28,8 28,23 92,23 92,8 116,35 92,62 92,47 28,47 28,62" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      </svg>`;

    case 'UpDownArrow':
      return `<svg width="100%" height="100%" viewBox="0 0 70 120" style="${svgBaseStyle}">
        <polygon points="35,4 62,28 47,28 47,92 62,92 35,116 8,92 23,92 23,28 8,28" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      </svg>`;

    case 'Star4':
      return `<svg width="100%" height="100%" viewBox="0 0 100 100" style="${svgBaseStyle}">
        <polygon points="50,4 62,38 96,50 62,62 50,96 38,62 4,50 38,38" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      </svg>`;

    case 'Star5':
      return `<svg width="100%" height="100%" viewBox="0 0 100 100" style="${svgBaseStyle}">
        <polygon points="50,5 62,36 95,38 69,59 78,92 50,73 22,92 31,59 5,38 38,36" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      </svg>`;

    case 'MathPlus':
      return `<svg width="100%" height="100%" viewBox="0 0 100 100" style="${svgBaseStyle}">
        <polygon points="36,8 64,8 64,36 92,36 92,64 64,64 64,92 36,92 36,64 8,64 8,36 36,36" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      </svg>`;

    case 'MathMinus':
      return `<svg width="100%" height="100%" viewBox="0 0 100 40" preserveAspectRatio="none" style="${svgBaseStyle}">
        <rect x="6" y="8" width="88" height="24" rx="3" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" />
      </svg>`;

    case 'MathMultiply':
      return `<svg width="100%" height="100%" viewBox="0 0 100 100" style="${svgBaseStyle}">
        <polygon points="22,8 50,36 78,8 92,22 64,50 92,78 78,92 50,64 22,92 8,78 36,50 8,22" fill="${fillPaint}" stroke="${strokeColor}" stroke-width="${sw}" ${dashAttr} vector-effect="non-scaling-stroke" stroke-linejoin="round" />
      </svg>`;

    default:
      // All library paths in Shapes/*.tsx are double-contour 2048x2048 outline glyphs.
      return `<svg width="100%" height="100%" viewBox="0 0 2048 2048" fill="${strokeColor}" fill-rule="evenodd" stroke="none" preserveAspectRatio="xMidYMid meet" style="${svgBaseStyle}">
        <path d="${shape.path}" />
      </svg>`;
  }
}

function getWrapperAlignStyle(config: ShapeInstanceConfig): string {
  if (config.align === 'center') {
    return 'display: flex; margin: 10px auto;';
  }
  if (config.align === 'left') {
    return 'display: inline-flex; float: left; margin: 6px 14px 6px 0;';
  }
  if (config.align === 'right') {
    return 'display: inline-flex; float: right; margin: 6px 0 6px 14px;';
  }
  return 'display: inline-flex; vertical-align: middle; margin: 6px;';
}

function getTextContrastColor(config: ShapeInstanceConfig): string {
  if (config.fillMode === 'solid') {
    if (config.strokeColor === 'currentColor') return '#ffffff';
    return '#ffffff';
  }
  return 'inherit';
}

export function buildShapeWrapperStyle(config: ShapeInstanceConfig): string {
  const alignCss = getWrapperAlignStyle(config);
  if (config.shapeId === 'TextBox') {
    const borderCol = config.strokeColor === 'currentColor' ? '#64748b' : config.strokeColor;
    const borderStyle = config.dashStyle;
    const boxBg =
      config.fillMode === 'outline'
        ? 'transparent'
        : resolveFillPaint(config.strokeColor, config.fillMode === 'solid' ? 'tinted' : config.fillMode);
    const shadowCss = config.shadow ? 'box-shadow: 0 3px 8px rgba(15, 23, 42, 0.16);' : '';
    const transforms: string[] = [];
    if (config.rotation) transforms.push(`rotate(${config.rotation}deg)`);
    if (config.flipH) transforms.push('scaleX(-1)');
    if (config.flipV) transforms.push('scaleY(-1)');
    const transformCss = transforms.length ? `transform: ${transforms.join(' ')};` : '';
    const displayRule = config.align === 'center' ? 'display: block; margin: 10px auto;' : alignCss.replace('inline-flex', 'inline-block');
    return `${displayRule} position: relative; width: ${Math.round(config.width)}px; max-width: 100%; min-height: ${Math.round(config.height)}px; border: ${config.strokeWidth}px ${borderStyle} ${borderCol}; border-radius: 6px; background: ${boxBg}; padding: 8px 10px; font-size: 13px; line-height: 1.4; outline: none; box-sizing: border-box; ${shadowCss} ${transformCss}`;
  }

  return `${alignCss} position: relative; align-items: center; justify-content: center; width: ${Math.round(config.width)}px; height: ${Math.round(config.height)}px; max-width: 100%; box-sizing: border-box;`;
}

export function serializeShapeConfig(config: ShapeInstanceConfig): string {
  return escapeHtml(JSON.stringify(config));
}

export function renderShapeHTML(shape: ShapeDef, options: ShapeStyleOptions = {}): string {
  const config = createShapeConfig(shape, options);
  const encodedConfig = serializeShapeConfig(config);
  const style = buildShapeWrapperStyle(config);

  if (shape.id === 'TextBox') {
    return `<div class="prodoc-shape prodoc-textbox" contenteditable="true" data-shape-id="TextBox" data-shape-color="${config.strokeColor}" data-shape-fill="${config.fillMode}" data-shape-config="${encodedConfig}" style="${style}">${escapeHtml(config.text || 'Text Box')}</div>&nbsp;`;
  }

  const svgHtml = renderShapeSvgInner(shape, config).replace('<svg ', '<svg class="prodoc-shape-svg" ');
  const innerTextHtml = shapeSupportsInnerText(shape.id)
    ? `<span class="prodoc-shape-text" contenteditable="true" style="position:relative;z-index:1;display:block;width:90%;padding:4px 6px;text-align:center;font-size:12px;font-weight:500;line-height:1.25;color:${getTextContrastColor(config)};outline:none;overflow-wrap:break-word;">${escapeHtml(config.text)}</span>`
    : '';

  return `<span class="prodoc-shape" contenteditable="false" data-shape-id="${shape.id}" data-shape-color="${config.strokeColor}" data-shape-fill="${config.fillMode}" data-shape-config="${encodedConfig}" style="${style}">${svgHtml}${innerTextHtml}</span>&nbsp;`;
}

export function parseShapeFromElement(el: HTMLElement | null): ShapeInstanceConfig | null {
  if (!el) return null;
  const host = el.closest('.prodoc-shape') as HTMLElement | null;
  if (!host) return null;

  const rawJson = host.getAttribute('data-shape-config');
  const rectWidth = parseFloat(host.style.width) || Math.round(host.getBoundingClientRect().width) || 108;
  const rectHeight = parseFloat(host.style.height) || Math.round(host.getBoundingClientRect().height) || 84;
  const textEl = host.classList.contains('prodoc-textbox')
    ? host
    : (host.querySelector('.prodoc-shape-text') as HTMLElement | null);
  const currentText = textEl?.textContent || '';

  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as Partial<ShapeInstanceConfig>;
      const def = findShapeDef(parsed.shapeId || host.getAttribute('data-shape-id') || 'Rectangle');
      return {
        ...createShapeConfig(def),
        ...parsed,
        shapeId: def.id,
        title: parsed.title || def.title,
        width: rectWidth,
        height: rectHeight,
        text: currentText || parsed.text || '',
      };
    } catch {
      // fallback below
    }
  }

  const shapeId = host.getAttribute('data-shape-id') || (host.classList.contains('prodoc-textbox') ? 'TextBox' : 'Rectangle');
  const def = findShapeDef(shapeId);
  const strokeColor = host.getAttribute('data-shape-color') || 'currentColor';
  const fillMode = (host.getAttribute('data-shape-fill') as ShapeFillMode) || 'outline';

  return {
    ...createShapeConfig(def, { color: strokeColor, fillMode }),
    width: rectWidth,
    height: rectHeight,
    text: currentText,
  };
}

export function updateShapeElement(host: HTMLElement, next: ShapeInstanceConfig): void {
  const def = findShapeDef(next.shapeId);
  const cleanConfig: ShapeInstanceConfig = {
    ...next,
    title: def.title,
    fillColor: resolveFillPaint(next.strokeColor, next.fillMode),
  };

  host.setAttribute('data-shape-id', cleanConfig.shapeId);
  host.setAttribute('data-shape-color', cleanConfig.strokeColor);
  host.setAttribute('data-shape-fill', cleanConfig.fillMode);
  host.setAttribute('data-shape-config', JSON.stringify(cleanConfig));
  host.setAttribute('style', buildShapeWrapperStyle(cleanConfig));

  if (cleanConfig.shapeId === 'TextBox' || host.classList.contains('prodoc-textbox')) {
    return;
  }

  const textEl = host.querySelector('.prodoc-shape-text') as HTMLElement | null;
  const preservedText = textEl ? textEl.textContent || '' : cleanConfig.text;
  const svgHtml = renderShapeSvgInner(def, cleanConfig).replace('<svg ', '<svg class="prodoc-shape-svg" ');
  const existingSvg = host.querySelector('svg');
  const temp = document.createElement('div');
  temp.innerHTML = svgHtml;
  const newSvg = temp.firstElementChild;

  if (existingSvg && newSvg) {
    existingSvg.replaceWith(newSvg);
  } else if (newSvg) {
    host.prepend(newSvg);
  }

  if (shapeSupportsInnerText(cleanConfig.shapeId)) {
    if (textEl) {
      textEl.style.color = getTextContrastColor(cleanConfig);
    } else {
      const span = document.createElement('span');
      span.className = 'prodoc-shape-text';
      span.contentEditable = 'true';
      span.setAttribute(
        'style',
        `position:relative;z-index:1;display:block;width:90%;padding:4px 6px;text-align:center;font-size:12px;font-weight:500;line-height:1.25;color:${getTextContrastColor(cleanConfig)};outline:none;overflow-wrap:break-word;`
      );
      span.textContent = preservedText;
      host.appendChild(span);
    }
  } else if (textEl) {
    textEl.remove();
  }
}
