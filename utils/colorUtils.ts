export interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface HoneycombCell {
  id: string;
  hex: string;
  label: string;
  cx: number;
  cy: number;
  points: string;
}

export interface HarmonyGroup {
  name: string;
  colors: Array<{ hex: string; role: string }>;
}

const RECENT_STORAGE_KEY = 'prodoc_recent_colors';
const SAVED_PALETTE_STORAGE_KEY = 'prodoc_saved_palette_colors';

export const MS_GRAYSCALE_RAMP: Array<{ hex: string; label: string }> = [
  { hex: '#ffffff', label: 'Pure White' },
  { hex: '#f2f2f2', label: 'Gray 5%' },
  { hex: '#e5e5e5', label: 'Gray 10%' },
  { hex: '#d9d9d9', label: 'Gray 15%' },
  { hex: '#cccccc', label: 'Gray 20%' },
  { hex: '#bfbfbf', label: 'Gray 25%' },
  { hex: '#a6a6a6', label: 'Gray 35%' },
  { hex: '#8c8c8c', label: 'Gray 45%' },
  { hex: '#7f7f7f', label: 'Gray 50%' },
  { hex: '#666666', label: 'Gray 60%' },
  { hex: '#595959', label: 'Gray 65%' },
  { hex: '#404040', label: 'Gray 75%' },
  { hex: '#333333', label: 'Gray 80%' },
  { hex: '#262626', label: 'Gray 85%' },
  { hex: '#1a1a1a', label: 'Gray 90%' },
  { hex: '#0d0d0d', label: 'Gray 95%' },
  { hex: '#000000', label: 'Pure Black' },
];

export const clamp = (n: number, min: number, max: number): number => {
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
};

export const normalizeHex = (color?: string | null): string => {
  if (!color) return '';
  const trimmed = color.trim().toLowerCase();
  if (trimmed === 'transparent' || trimmed === 'none' || trimmed === 'rgba(0, 0, 0, 0)') {
    return 'transparent';
  }
  if (trimmed.startsWith('#')) {
    if (/^#[0-9a-f]{3}$/i.test(trimmed)) {
      return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`;
    }
    if (/^#[0-9a-f]{6}$/i.test(trimmed)) return trimmed;
    if (/^#[0-9a-f]{8}$/i.test(trimmed)) return trimmed.slice(0, 7);
    return trimmed;
  }
  const rgbMatch = trimmed.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (rgbMatch) {
    const r = clamp(parseInt(rgbMatch[1], 10), 0, 255);
    const g = clamp(parseInt(rgbMatch[2], 10), 0, 255);
    const b = clamp(parseInt(rgbMatch[3], 10), 0, 255);
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }
  return trimmed;
};

export const isValidHex6 = (color: string): boolean => /^#[0-9a-f]{6}$/i.test(color.trim());

export const parseColorRgba = (color?: string | null): RgbaColor => {
  if (!color) return { r: 0, g: 0, b: 0, a: 1 };
  const s = color.trim().toLowerCase();
  if (s === 'transparent' || s === 'none') return { r: 255, g: 255, b: 255, a: 0 };

  const rgba = s.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/);
  if (rgba) {
    return {
      r: clamp(parseInt(rgba[1], 10), 0, 255),
      g: clamp(parseInt(rgba[2], 10), 0, 255),
      b: clamp(parseInt(rgba[3], 10), 0, 255),
      a: rgba[4] !== undefined ? clamp(parseFloat(rgba[4]), 0, 1) : 1,
    };
  }

  const hex = normalizeHex(s);
  if (/^#[0-9a-f]{6}$/i.test(hex)) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return { r, g, b, a: 1 };
    }
  }
  return { r: 0, g: 0, b: 0, a: 1 };
};

export const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
  const clean = normalizeHex(hex);
  if (!/^#[0-9a-f]{6}$/i.test(clean)) return { r: 0, g: 0, b: 0 };
  const r = parseInt(clean.slice(1, 3), 16);
  const g = parseInt(clean.slice(3, 5), 16);
  const b = parseInt(clean.slice(5, 7), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return { r: 0, g: 0, b: 0 };
  }
  return { r, g, b };
};

export const rgbToHexString = (r: number, g: number, b: number): string => {
  const cr = Math.round(clamp(r, 0, 255));
  const cg = Math.round(clamp(g, 0, 255));
  const cb = Math.round(clamp(b, 0, 255));
  return `#${((1 << 24) + (cr << 16) + (cg << 8) + cb).toString(16).slice(1)}`;
};

export const formatColorOutput = (hex: string, alpha = 1): string => {
  const clean = normalizeHex(hex);
  if (!isValidHex6(clean)) return '#000000';
  const a = clamp(alpha, 0, 1);
  if (a >= 0.995) return clean;
  if (a <= 0.004) return 'transparent';
  const { r, g, b } = hexToRgb(clean);
  return `rgba(${r}, ${g}, ${b}, ${Math.round(a * 100) / 100})`;
};

export const blendWithWhite = (hex: string, alpha: number): string => {
  const { r, g, b } = hexToRgb(hex);
  const a = clamp(alpha, 0, 1);
  return rgbToHexString(r * a + 255 * (1 - a), g * a + 255 * (1 - a), b * a + 255 * (1 - a));
};

export const isDarkColor = (color: string): boolean => {
  const { r, g, b, a } = parseColorRgba(color);
  if (a < 0.35) return false;
  const luma = 0.299 * r + 0.587 * g + 0.114 * b;
  return luma < 145;
};

export const rgbToHsl = (r: number, g: number, b: number): { h: number; s: number; l: number } => {
  const rn = clamp(r, 0, 255) / 255;
  const gn = clamp(g, 0, 255) / 255;
  const bn = clamp(b, 0, 255) / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360) % 360, s: Math.round(s * 100), l: Math.round(l * 100) };
};

export const hslToHex = (h: number, s: number, l: number): string => {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
  const k = (n: number) => (n + hn / 30) % 12;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number) => ln - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return rgbToHexString(f(0) * 255, f(8) * 255, f(4) * 255);
};

export const rgbToHsv = (r: number, g: number, b: number): { h: number; s: number; v: number } => {
  const rn = clamp(r, 0, 255) / 255;
  const gn = clamp(g, 0, 255) / 255;
  const bn = clamp(b, 0, 255) / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const s = max === 0 ? 0 : d / max;
  const v = max;

  if (max !== min) {
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360) % 360,
    s: Math.round(s * 100),
    v: Math.round(v * 100),
  };
};

export const hsvToHex = (h: number, s: number, v: number): string => {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const vn = clamp(v, 0, 100) / 100;
  const c = vn * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = vn - c;

  let rp = 0;
  let gp = 0;
  let bp = 0;
  if (hn < 60) {
    rp = c; gp = x; bp = 0;
  } else if (hn < 120) {
    rp = x; gp = c; bp = 0;
  } else if (hn < 180) {
    rp = 0; gp = c; bp = x;
  } else if (hn < 240) {
    rp = 0; gp = x; bp = c;
  } else if (hn < 300) {
    rp = x; gp = 0; bp = c;
  } else {
    rp = c; gp = 0; bp = x;
  }

  return rgbToHexString((rp + m) * 255, (gp + m) * 255, (bp + m) * 255);
};

export const getRelativeLuminance = (color: string): number => {
  const { r, g, b, a } = parseColorRgba(color);
  // Composite semi-transparent colors over white paper
  const cr = r * a + 255 * (1 - a);
  const cg = g * a + 255 * (1 - a);
  const cb = b * a + 255 * (1 - a);
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(cr) + 0.7152 * toLinear(cg) + 0.0722 * toLinear(cb);
};

export const getContrastRatio = (colorA: string, colorB: string): number => {
  const l1 = getRelativeLuminance(colorA);
  const l2 = getRelativeLuminance(colorB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
};

export const getWcagGrade = (ratio: number): 'AAA' | 'AA' | 'AA Large' | 'Low' => {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA Large';
  return 'Low';
};

export const adjustForContrast = (
  fgColor: string,
  bgColor = '#ffffff',
  targetRatio = 4.5
): string => {
  const { r, g, b } = hexToRgb(fgColor);
  const { h, s, l } = rgbToHsl(r, g, b);
  const bgLum = getRelativeLuminance(bgColor);
  const goDarker = bgLum >= 0.45;

  if (getContrastRatio(fgColor, bgColor) >= targetRatio) {
    return normalizeHex(fgColor);
  }

  let low = goDarker ? 0 : l;
  let high = goDarker ? l : 100;
  let best = goDarker ? '#000000' : '#ffffff';

  for (let i = 0; i < 16; i++) {
    const mid = (low + high) / 2;
    const candidate = hslToHex(h, s, mid);
    const ratio = getContrastRatio(candidate, bgColor);
    if (ratio >= targetRatio) {
      best = candidate;
      if (goDarker) low = mid;
      else high = mid;
    } else {
      if (goDarker) high = mid;
      else low = mid;
    }
  }

  return best;
};

export const generateTintsAndShades = (hex: string): Array<{ hex: string; label: string }> => {
  const { r, g, b } = hexToRgb(hex);
  const { h, s, l } = rgbToHsl(r, g, b);
  const steps = [
    { delta: +34, tag: 'Tint 80%' },
    { delta: +24, tag: 'Tint 60%' },
    { delta: +15, tag: 'Tint 40%' },
    { delta: +7, tag: 'Tint 20%' },
    { delta: 0, tag: 'Base' },
    { delta: -7, tag: 'Shade 20%' },
    { delta: -15, tag: 'Shade 40%' },
    { delta: -24, tag: 'Shade 60%' },
    { delta: -34, tag: 'Shade 80%' },
  ];

  return steps.map((step) => {
    const nextL = clamp(l + step.delta, 6, 96);
    const candidate = step.delta === 0 ? normalizeHex(hex) : hslToHex(h, s, nextL);
    return { hex: candidate, label: `${step.tag} (${candidate.toUpperCase()})` };
  });
};

export const generateColorHarmonies = (hex: string): HarmonyGroup[] => {
  const { r, g, b } = hexToRgb(hex);
  const { h, s, l } = rgbToHsl(r, g, b);
  const sat = s < 12 ? 55 : s;
  const lum = l < 12 || l > 90 ? 50 : l;
  const base = normalizeHex(hex);

  return [
    {
      name: 'Complementary',
      colors: [
        { hex: base, role: 'Base' },
        { hex: hslToHex(h + 180, sat, lum), role: 'Complement' },
      ],
    },
    {
      name: 'Analogous',
      colors: [
        { hex: hslToHex(h - 30, sat, lum), role: 'Analogous -30°' },
        { hex: base, role: 'Base' },
        { hex: hslToHex(h + 30, sat, lum), role: 'Analogous +30°' },
      ],
    },
    {
      name: 'Triadic',
      colors: [
        { hex: base, role: 'Base' },
        { hex: hslToHex(h + 120, sat, lum), role: 'Triad +120°' },
        { hex: hslToHex(h + 240, sat, lum), role: 'Triad +240°' },
      ],
    },
    {
      name: 'Split Complementary',
      colors: [
        { hex: base, role: 'Base' },
        { hex: hslToHex(h + 150, sat, lum), role: 'Split +150°' },
        { hex: hslToHex(h + 210, sat, lum), role: 'Split +210°' },
      ],
    },
  ];
};

export const describeColor = (hex: string): string => {
  const clean = normalizeHex(hex);
  if (clean === 'transparent') return 'No Color';
  if (clean === '#ffffff') return 'Pure White';
  if (clean === '#000000') return 'Pure Black';

  const { r, g, b } = hexToRgb(clean);
  const { h, s, l } = rgbToHsl(r, g, b);

  if (s < 10) {
    if (l > 85) return 'Pale Silver';
    if (l > 65) return 'Light Gray';
    if (l > 40) return 'Neutral Gray';
    if (l > 20) return 'Charcoal';
    return 'Deep Slate';
  }

  const tone =
    l > 82 ? 'Pale ' : l > 65 ? 'Light ' : l < 24 ? 'Deep ' : l < 38 ? 'Dark ' : s > 75 ? 'Vivid ' : '';

  let hueName = 'Red';
  if (h >= 15 && h < 38) hueName = 'Orange';
  else if (h >= 38 && h < 55) hueName = 'Amber';
  else if (h >= 55 && h < 75) hueName = 'Yellow';
  else if (h >= 75 && h < 145) hueName = 'Green';
  else if (h >= 145 && h < 175) hueName = 'Mint';
  else if (h >= 175 && h < 198) hueName = 'Cyan';
  else if (h >= 198 && h < 225) hueName = 'Sky Blue';
  else if (h >= 225 && h < 258) hueName = 'Blue';
  else if (h >= 258 && h < 288) hueName = 'Violet';
  else if (h >= 288 && h < 325) hueName = 'Magenta';
  else if (h >= 325 && h < 345) hueName = 'Rose';

  return `${tone}${hueName}`.trim();
};

let cachedHoneycomb: HoneycombCell[] | null = null;

/**
 * Generates MS Word's signature 127-cell hexagonal color honeycomb (radius = 6 axial rings)
 * with pure white at the center fading outward to saturated spectral hues.
 */
export const generateMsWordHoneycombCells = (
  radiusRings = 6,
  hexRadius = 11.5,
  centerX = 160,
  centerY = 148
): HoneycombCell[] => {
  if (cachedHoneycomb && radiusRings === 6 && hexRadius === 11.5 && centerX === 160 && centerY === 148) {
    return cachedHoneycomb;
  }

  const cells: HoneycombCell[] = [];
  const sqrt3 = Math.sqrt(3);

  for (let q = -radiusRings; q <= radiusRings; q++) {
    const r1 = Math.max(-radiusRings, -q - radiusRings);
    const r2 = Math.min(radiusRings, -q + radiusRings);
    for (let r = r1; r <= r2; r++) {
      const s = -q - r;
      const dist = (Math.abs(q) + Math.abs(r) + Math.abs(s)) / 2;

      // Pointy-top axial to pixel coordinates
      const cx = centerX + hexRadius * sqrt3 * (q + r / 2);
      const cy = centerY + hexRadius * 1.5 * r;

      let hex = '#ffffff';
      if (dist > 0) {
        const angleRad = Math.atan2(cy - centerY, cx - centerX);
        const hueDeg = ((angleRad * 180) / Math.PI + 360) % 360;
        const t = dist / radiusRings;
        // Center is white, mid rings pastel/bright, outer ring rich saturated MS spectrum
        const saturation = Math.min(100, Math.round(t * 102));
        const lightness = Math.round(100 - t * 50);
        hex = hslToHex(hueDeg, saturation, lightness);
      }

      const drawR = hexRadius - 0.55;
      const pts: string[] = [];
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 180) * (60 * i - 30);
        pts.push(`${(cx + drawR * Math.cos(a)).toFixed(2)},${(cy + drawR * Math.sin(a)).toFixed(2)}`);
      }

      cells.push({
        id: `${q}_${r}`,
        hex,
        label: `${describeColor(hex)} (${hex.toUpperCase()})`,
        cx,
        cy,
        points: pts.join(' '),
      });
    }
  }

  if (radiusRings === 6 && hexRadius === 11.5 && centerX === 160 && centerY === 148) {
    cachedHoneycomb = cells;
  }
  return cells;
};

export const readRecentColors = (): string[] => {
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((c) => typeof c === 'string' && (/^#[0-9a-f]{6}$/i.test(c) || c.startsWith('rgba(')))
      .slice(0, 10);
  } catch {
    return [];
  }
};

export const recordRecentColor = (color: string): string[] => {
  const clean = color.trim().toLowerCase();
  if (!clean || clean === 'transparent') return readRecentColors();
  const isRgb = clean.startsWith('rgba(');
  const value = isRgb ? clean : normalizeHex(clean);
  if (!isRgb && !/^#[0-9a-f]{6}$/i.test(value)) {
    return readRecentColors();
  }
  const existing = readRecentColors().filter((c) => c.toLowerCase() !== value);
  const next = [value, ...existing].slice(0, 10);
  try {
    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage limits
  }
  return next;
};

export const readSavedPaletteColors = (): string[] => {
  try {
    const raw = localStorage.getItem(SAVED_PALETTE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((c) => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)).slice(0, 16);
  } catch {
    return [];
  }
};

export const savePaletteColor = (hex: string): string[] => {
  const clean = normalizeHex(hex);
  if (!isValidHex6(clean)) return readSavedPaletteColors();
  const existing = readSavedPaletteColors().filter((c) => c.toLowerCase() !== clean);
  const next = [clean, ...existing].slice(0, 16);
  try {
    localStorage.setItem(SAVED_PALETTE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage limits
  }
  return next;
};

export const removeSavedPaletteColor = (hex: string): string[] => {
  const clean = normalizeHex(hex);
  const next = readSavedPaletteColors().filter((c) => c.toLowerCase() !== clean);
  try {
    localStorage.setItem(SAVED_PALETTE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage limits
  }
  return next;
};
