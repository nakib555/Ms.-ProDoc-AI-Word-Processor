import React from 'react';
import type { MarginValues } from '../../types';
import type { BorderPresetMode } from '../../utils/tableUtils';

export type ExtendedBorderPreviewMode = BorderPresetMode | 'horizontalLine' | 'bordersShading';

/**
 * MS Word-style crisp 2x2 / cell Border Preview SVG
 */
export const BorderPreviewSvg: React.FC<{
  mode: ExtendedBorderPreviewMode;
  className?: string;
}> = ({ mode, className = 'w-4 h-4 shrink-0' }) => {
  const accent = '#2563eb';
  const guide = '#94a3b8';

  if (mode === 'horizontalLine') {
    return (
      <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
        <line x1="2" y1="6" x2="18" y2="6" stroke={guide} strokeWidth="1" strokeDasharray="2 2" strokeOpacity="0.65" />
        <line x1="2" y1="10" x2="18" y2="10" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        <line x1="2" y1="14" x2="14" y2="14" stroke={guide} strokeWidth="1" strokeDasharray="2 2" strokeOpacity="0.65" />
      </svg>
    );
  }

  const showTop = ['all', 'outside', 'top', 'topBottom', 'bordersShading'].includes(mode);
  const showBottom = ['all', 'outside', 'bottom', 'topBottom', 'bordersShading'].includes(mode);
  const showLeft = ['all', 'outside', 'left', 'bordersShading'].includes(mode);
  const showRight = ['all', 'outside', 'right', 'bordersShading'].includes(mode);
  const showInsideH = ['all', 'inside', 'insideH'].includes(mode);
  const showInsideV = ['all', 'inside', 'insideV'].includes(mode);
  const showDiagDown = mode === 'diagDown';
  const showDiagUp = mode === 'diagUp';

  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      {/* Subtle cell sheet fill */}
      <rect x="2.5" y="2.5" width="15" height="15" rx="1" className="fill-white/80 dark:fill-slate-800/80" />
      {/* Structural dotted grid guides */}
      <rect
        x="2.5"
        y="2.5"
        width="15"
        height="15"
        stroke={guide}
        strokeWidth="0.9"
        strokeDasharray="1.6 1.6"
        strokeOpacity="0.65"
      />
      <line x1="10" y1="2.5" x2="10" y2="17.5" stroke={guide} strokeWidth="0.8" strokeDasharray="1.6 1.6" strokeOpacity="0.55" />
      <line x1="2.5" y1="10" x2="17.5" y2="10" stroke={guide} strokeWidth="0.8" strokeDasharray="1.6 1.6" strokeOpacity="0.55" />

      {/* Active MS Word borders */}
      {showTop && <line x1="2" y1="2.5" x2="18" y2="2.5" stroke={accent} strokeWidth="1.9" strokeLinecap="square" />}
      {showBottom && <line x1="2" y1="17.5" x2="18" y2="17.5" stroke={accent} strokeWidth="1.9" strokeLinecap="square" />}
      {showLeft && <line x1="2.5" y1="2" x2="2.5" y2="18" stroke={accent} strokeWidth="1.9" strokeLinecap="square" />}
      {showRight && <line x1="17.5" y1="2" x2="17.5" y2="18" stroke={accent} strokeWidth="1.9" strokeLinecap="square" />}
      {showInsideH && <line x1="2.5" y1="10" x2="17.5" y2="10" stroke={accent} strokeWidth="1.8" />}
      {showInsideV && <line x1="10" y1="2.5" x2="10" y2="17.5" stroke={accent} strokeWidth="1.8" />}
      {showDiagDown && <line x1="2.5" y1="2.5" x2="17.5" y2="17.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />}
      {showDiagUp && <line x1="2.5" y1="17.5" x2="17.5" y2="2.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />}
      {mode === 'none' && (
        <>
          <line x1="6" y1="6" x2="14" y2="14" stroke="#ef4444" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.7" />
          <line x1="14" y1="6" x2="6" y2="14" stroke="#ef4444" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.7" />
        </>
      )}
    </svg>
  );
};

/**
 * Crisp SVG stroke preview for Border Line Styles & Weights
 */
export const LineStrokePreviewSvg: React.FC<{
  lineStyle?: 'solid' | 'dashed' | 'dotted' | 'double';
  strokeWidth?: number;
  color?: string;
  className?: string;
}> = ({ lineStyle = 'solid', strokeWidth = 2, color = 'currentColor', className = 'w-12 h-3 shrink-0' }) => {
  if (lineStyle === 'double') {
    return (
      <svg viewBox="0 0 48 12" fill="none" className={className} aria-hidden="true">
        <line x1="1" y1="4" x2="47" y2="4" stroke={color} strokeWidth="1.4" />
        <line x1="1" y1="8" x2="47" y2="8" stroke={color} strokeWidth="1.4" />
      </svg>
    );
  }
  const dashArray = lineStyle === 'dashed' ? '5 3' : lineStyle === 'dotted' ? '1.5 2.5' : undefined;
  return (
    <svg viewBox="0 0 48 12" fill="none" className={className} aria-hidden="true">
      <line
        x1="1"
        y1="6"
        x2="47"
        y2="6"
        stroke={color}
        strokeWidth={Math.min(5, Math.max(1, strokeWidth))}
        strokeDasharray={dashArray}
        strokeLinecap={lineStyle === 'dotted' ? 'round' : 'butt'}
      />
    </svg>
  );
};

/**
 * MS Word-style Line Spacing SVG preview
 */
export const LineSpacingPreviewSvg: React.FC<{
  value: number;
  className?: string;
}> = ({ value, className = 'w-4 h-4 shrink-0' }) => {
  const gap = value <= 1.0 ? 2.5 : value <= 1.15 ? 3.2 : value <= 1.5 ? 4.3 : 5.5;
  const startY = 10 - gap;
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      {/* Vertical bi-directional arrow */}
      <path d="M4 3.5V16.5M4 3.5L2.2 5.5M4 3.5L5.8 5.5M4 16.5L2.2 14.5M4 16.5L5.8 14.5" stroke="#2563eb" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
      {/* Proportional ruled lines */}
      <line x1="8" y1={startY} x2="18" y2={startY} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.8" />
      <line x1="8" y1={10} x2="16.5" y2={10} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.8" />
      <line x1="8" y1={10 + gap} x2="18" y2={10 + gap} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.8" />
    </svg>
  );
};

/**
 * MS Word Design Tab Paragraph Spacing SVG preview
 */
export const ParagraphSpacingPreviewSvg: React.FC<{
  preset: 'default' | 'compact' | 'tight' | 'open' | 'relaxed' | 'double' | 'none';
  className?: string;
}> = ({ preset, className = 'w-5 h-5 shrink-0' }) => {
  const ys =
    preset === 'none'
      ? [4, 7, 10, 13, 16]
      : preset === 'compact'
      ? [3.5, 6.5, 11, 14, 17]
      : preset === 'tight'
      ? [3, 6.5, 11.5, 15, 18]
      : preset === 'open'
      ? [2.5, 6, 12.5, 16]
      : preset === 'relaxed'
      ? [2.5, 7, 13.5, 18]
      : preset === 'double'
      ? [2.5, 8, 13.5, 18.5]
      : [3, 6.5, 12, 15.5];

  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="2.5" y="1.5" width="15" height="17" rx="1.5" className="fill-white dark:fill-slate-800" stroke="#94a3b8" strokeWidth="1" />
      {ys.map((y, idx) => (
        <line
          key={idx}
          x1="5"
          y1={y}
          x2={idx % 2 === 1 ? 12.5 : 15}
          y2={y}
          stroke={idx === 0 || idx === 2 ? '#2563eb' : '#64748b'}
          strokeWidth={idx === 0 || idx === 2 ? '1.5' : '1.15'}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
};

/**
 * MS Word Multilevel List Library Tile SVG
 */
export const MultilevelListPreviewSvg: React.FC<{
  pattern: 'decimal' | 'upper-roman' | 'lower-alpha' | 'square';
  className?: string;
}> = ({ pattern, className = 'w-9 h-9 shrink-0' }) => {
  const labels =
    pattern === 'decimal'
      ? ['1.', 'a.', 'i.']
      : pattern === 'upper-roman'
      ? ['I.', 'A.', '1.']
      : pattern === 'lower-alpha'
      ? ['a.', 'b.', 'c.']
      : ['■', '◦', '•'];

  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect x="1.5" y="1.5" width="33" height="33" rx="4" className="fill-white dark:fill-slate-900" stroke="#cbd5e1" strokeWidth="1" />
      {/* Level 1 */}
      <text x="5.5" y="12" fill="#2563eb" fontSize="6.5" fontWeight="700" fontFamily="system-ui, sans-serif">
        {labels[0]}
      </text>
      <line x1="13" y1="10" x2="30" y2="10" stroke="#64748b" strokeWidth="1.6" strokeLinecap="round" />

      {/* Level 2 */}
      <text x="9" y="20.5" fill="#4f46e5" fontSize="6.2" fontWeight="700" fontFamily="system-ui, sans-serif">
        {labels[1]}
      </text>
      <line x1="16.5" y1="18.5" x2="30" y2="18.5" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />

      {/* Level 3 */}
      <text x="12.5" y="28.5" fill="#0891b2" fontSize="6.2" fontWeight="700" fontFamily="system-ui, sans-serif">
        {labels[2]}
      </text>
      <line x1="19.5" y1="26.5" x2="30" y2="26.5" stroke="#94a3b8" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
};

/**
 * Scaled MS Word-style Margins Page Schematic SVG
 */
export const MarginPreviewSvg: React.FC<{
  margins: MarginValues;
  mirrored?: boolean;
  className?: string;
}> = ({ margins, mirrored = false, className = 'w-7 h-8 shrink-0' }) => {
  if (mirrored) {
    return (
      <svg viewBox="0 0 28 30" fill="none" className={className} aria-hidden="true">
        <rect x="2" y="3" width="11.5" height="24" rx="1" className="fill-white dark:fill-slate-800" stroke="#94a3b8" strokeWidth="1" />
        <rect x="14.5" y="3" width="11.5" height="24" rx="1" className="fill-white dark:fill-slate-800" stroke="#94a3b8" strokeWidth="1" />
        <rect x="4" y="6.5" width="6.5" height="17" stroke="#2563eb" strokeWidth="0.9" strokeDasharray="1.5 1.2" />
        <rect x="17.5" y="6.5" width="6.5" height="17" stroke="#2563eb" strokeWidth="0.9" strokeDasharray="1.5 1.2" />
        <line x1="5.5" y1="10" x2="9" y2="10" stroke="#64748b" strokeWidth="1" />
        <line x1="5.5" y1="13" x2="9" y2="13" stroke="#64748b" strokeWidth="1" />
        <line x1="19" y1="10" x2="22.5" y2="10" stroke="#64748b" strokeWidth="1" />
        <line x1="19" y1="13" x2="22.5" y2="13" stroke="#64748b" strokeWidth="1" />
      </svg>
    );
  }

  // Page viewBox 24x30, sheet 20x26 centered
  const topPx = Math.max(1.8, Math.min(6.5, (margins.top || 1) * 3.1));
  const bottomPx = Math.max(1.8, Math.min(6.5, (margins.bottom || 1) * 3.1));
  const leftPx = Math.max(1.5, Math.min(6.0, (margins.left || 1) * 2.6));
  const rightPx = Math.max(1.5, Math.min(6.0, (margins.right || 1) * 2.6));
  const innerX = 2 + leftPx;
  const innerY = 2 + topPx;
  const innerW = Math.max(6, 20 - leftPx - rightPx);
  const innerH = Math.max(8, 26 - topPx - bottomPx);

  return (
    <svg viewBox="0 0 24 30" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="2" width="20" height="26" rx="1.2" className="fill-white dark:fill-slate-800" stroke="#94a3b8" strokeWidth="1" />
      <rect x={innerX} y={innerY} width={innerW} height={innerH} stroke="#2563eb" strokeWidth="0.9" strokeDasharray="1.5 1.2" />
      {[0.25, 0.45, 0.65, 0.8].map((ratio, i) => (
        <line
          key={i}
          x1={innerX + 1.5}
          y1={innerY + innerH * ratio}
          x2={innerX + innerW - (i === 3 ? 3 : 1.5)}
          y2={innerY + innerH * ratio}
          stroke="#64748b"
          strokeWidth="1"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
};

/**
 * Miniature Portrait / Landscape Page Orientation SVG
 */
export const OrientationPreviewSvg: React.FC<{
  orientation: 'portrait' | 'landscape';
  className?: string;
}> = ({ orientation, className = 'w-6 h-6 shrink-0' }) => {
  if (orientation === 'landscape') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect x="2" y="5" width="20" height="14" rx="1.5" className="fill-white dark:fill-slate-800" stroke="#2563eb" strokeWidth="1.4" />
        <line x1="5" y1="9" x2="15" y2="9" stroke="#64748b" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="5" y1="12" x2="19" y2="12" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="5" y1="15" x2="17" y2="15" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="2" width="14" height="20" rx="1.5" className="fill-white dark:fill-slate-800" stroke="#2563eb" strokeWidth="1.4" />
      <line x1="8" y1="6.5" x2="15" y2="6.5" stroke="#64748b" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="8" y1="10" x2="16" y2="10" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="8" y1="13.5" x2="16" y2="13.5" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="8" y1="17" x2="13" y2="17" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
};

/**
 * Proportional Paper Size Preview SVG
 */
export const PaperSizePreviewSvg: React.FC<{
  id: string;
  className?: string;
}> = ({ id, className = 'w-6 h-6 shrink-0' }) => {
  if (id.includes('Envelope')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect x="2" y="6" width="20" height="12" rx="1.5" className="fill-white dark:fill-slate-800" stroke="#f59e0b" strokeWidth="1.3" />
        <path d="M2.5 6.5L12 13L21.5 6.5" stroke="#f59e0b" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    );
  }
  const isWideOrTall = id === 'Legal' || id === 'Tabloid' || id === 'A3';
  const w = id === 'A5' || id === 'Statement' ? 11 : id === 'A3' || id === 'Tabloid' ? 16 : 13.5;
  const h = isWideOrTall ? 20 : id === 'A5' || id === 'Statement' ? 16 : 18.5;
  const x = (24 - w) / 2;
  const y = (24 - h) / 2;

  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x={x} y={y} width={w} height={h} rx="1.2" className="fill-white dark:fill-slate-800" stroke="#2563eb" strokeWidth="1.2" />
      <line x1={x + 2.5} y1={y + 4.5} x2={x + w - 2.5} y2={y + 4.5} stroke="#94a3b8" strokeWidth="1.1" />
      <line x1={x + 2.5} y1={y + 7.5} x2={x + w - 3.5} y2={y + 7.5} stroke="#cbd5e1" strokeWidth="1.1" />
      <line x1={x + 2.5} y1={y + 10.5} x2={x + w - 2.5} y2={y + 10.5} stroke="#cbd5e1" strokeWidth="1.1" />
    </svg>
  );
};

/**
 * MS Word Page Columns Preview SVG (1, 2, or 3 balanced columns)
 */
export const ColumnsPreviewSvg: React.FC<{
  count: number;
  className?: string;
}> = ({ count, className = 'w-6 h-6 shrink-0' }) => {
  const cols = Math.max(1, Math.min(3, count));
  const sheetW = 16;
  const gap = cols === 3 ? 1.5 : 2;
  const colW = (sheetW - 4 - gap * (cols - 1)) / cols;

  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="2.5" width="16" height="19" rx="1.5" className="fill-white dark:fill-slate-800" stroke="#94a3b8" strokeWidth="1.1" />
      {Array.from({ length: cols }).map((_, cIdx) => {
        const cx = 6 + cIdx * (colW + gap);
        return (
          <g key={cIdx}>
            <line x1={cx} y1="6.5" x2={cx + colW} y2="6.5" stroke="#2563eb" strokeWidth="1.3" strokeLinecap="round" />
            <line x1={cx} y1="9.5" x2={cx + colW} y2="9.5" stroke="#64748b" strokeWidth="1.2" strokeLinecap="round" />
            <line x1={cx} y1="12.5" x2={cx + colW} y2="12.5" stroke="#64748b" strokeWidth="1.2" strokeLinecap="round" />
            <line x1={cx} y1="15.5" x2={cx + colW} y2="15.5" stroke="#64748b" strokeWidth="1.2" strokeLinecap="round" />
            <line x1={cx} y1="18.2" x2={cx + colW * 0.75} y2="18.2" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        );
      })}
    </svg>
  );
};

/**
 * MS Word Page & Section Break Preview SVG
 */
export const BreakPreviewSvg: React.FC<{
  kind: 'page' | 'column' | 'wrap' | 'nextPage' | 'continuous' | 'flipOrientation';
  className?: string;
}> = ({ kind, className = 'w-6 h-6 shrink-0' }) => {
  if (kind === 'column') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="1.5" className="fill-white dark:fill-slate-800" stroke="#94a3b8" strokeWidth="1" />
        <line x1="6" y1="7" x2="10.5" y2="7" stroke="#64748b" strokeWidth="1.2" />
        <line x1="6" y1="10" x2="10.5" y2="10" stroke="#64748b" strokeWidth="1.2" />
        <line x1="13.5" y1="7" x2="18" y2="7" stroke="#2563eb" strokeWidth="1.4" />
        <line x1="13.5" y1="10" x2="18" y2="10" stroke="#2563eb" strokeWidth="1.4" />
        <path d="M8.5 13.5V16.5H15.5V12.5M15.5 12.5L14 14M15.5 12.5L17 14" stroke="#2563eb" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === 'wrap') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="1.5" className="fill-white dark:fill-slate-800" stroke="#94a3b8" strokeWidth="1" />
        <rect x="6" y="7" width="6" height="6" rx="1" fill="#dbeafe" stroke="#2563eb" strokeWidth="1" />
        <line x1="14" y1="8" x2="18" y2="8" stroke="#64748b" strokeWidth="1.2" />
        <line x1="14" y1="11" x2="18" y2="11" stroke="#64748b" strokeWidth="1.2" />
        <line x1="6" y1="16.5" x2="18" y2="16.5" stroke="#2563eb" strokeWidth="1.3" />
      </svg>
    );
  }
  if (kind === 'continuous') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect x="4" y="3" width="16" height="18" rx="1.5" className="fill-white dark:fill-slate-800" stroke="#94a3b8" strokeWidth="1" />
        <line x1="7" y1="7.5" x2="17" y2="7.5" stroke="#64748b" strokeWidth="1.2" />
        <line x1="6" y1="12" x2="18" y2="12" stroke="#f97316" strokeWidth="1.4" strokeDasharray="2 1.5" />
        <line x1="7" y1="16.5" x2="17" y2="16.5" stroke="#64748b" strokeWidth="1.2" />
      </svg>
    );
  }
  if (kind === 'flipOrientation') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect x="3" y="3" width="8.5" height="13" rx="1" className="fill-white dark:fill-slate-800" stroke="#94a3b8" strokeWidth="1" />
        <rect x="9" y="10" width="12" height="10" rx="1" className="fill-white dark:fill-slate-800" stroke="#f97316" strokeWidth="1.3" />
        <line x1="11.5" y1="13.5" x2="18.5" y2="13.5" stroke="#64748b" strokeWidth="1.1" />
        <line x1="11.5" y1="16.5" x2="17" y2="16.5" stroke="#94a3b8" strokeWidth="1.1" />
      </svg>
    );
  }
  // page / nextPage
  const isSection = kind === 'nextPage';
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="2.5" width="16" height="8" rx="1" className="fill-white dark:fill-slate-800" stroke="#94a3b8" strokeWidth="1" />
      <rect x="4" y="13.5" width="16" height="8" rx="1" className="fill-white dark:fill-slate-800" stroke={isSection ? '#f97316' : '#2563eb'} strokeWidth="1.2" />
      <line x1="5" y1="12" x2="19" y2="12" stroke={isSection ? '#f97316' : '#2563eb'} strokeWidth="1.3" strokeDasharray="2 1.5" />
      <line x1="7" y1="6.5" x2="15" y2="6.5" stroke="#94a3b8" strokeWidth="1.1" />
      <line x1="7" y1="17.5" x2="16" y2="17.5" stroke={isSection ? '#f97316' : '#2563eb'} strokeWidth="1.2" />
    </svg>
  );
};

/**
 * MS Word Text Wrapping Icon SVG (In Line, Square, Tight, Behind Text, In Front of Text)
 */
export const WrapTextPreviewSvg: React.FC<{
  mode: 'inline' | 'square' | 'tight' | 'topBottom' | 'behind' | 'inFront';
  className?: string;
}> = ({ mode, className = 'w-6 h-6 shrink-0' }) => {
  const accent = '#2563eb';
  const fillAccent = '#dbeafe';
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      {/* Top & bottom lines */}
      <line x1="3" y1="5" x2="21" y2="5" stroke="#64748b" strokeWidth="1.3" strokeLinecap="round" />
      <line x1="3" y1="19" x2="21" y2="19" stroke="#64748b" strokeWidth="1.3" strokeLinecap="round" />

      {mode === 'inline' && (
        <>
          <rect x="8" y="8" width="8" height="7" rx="1" fill={fillAccent} stroke={accent} strokeWidth="1.3" />
          <line x1="3" y1="15" x2="6.5" y2="15" stroke="#64748b" strokeWidth="1.3" strokeLinecap="round" />
          <line x1="17.5" y1="15" x2="21" y2="15" stroke="#64748b" strokeWidth="1.3" strokeLinecap="round" />
        </>
      )}

      {mode === 'square' && (
        <>
          <rect x="7" y="8" width="10" height="8" rx="1" fill={fillAccent} stroke={accent} strokeWidth="1.3" />
          <line x1="3" y1="9" x2="5.5" y2="9" stroke="#64748b" strokeWidth="1.2" />
          <line x1="3" y1="12" x2="5.5" y2="12" stroke="#64748b" strokeWidth="1.2" />
          <line x1="3" y1="15" x2="5.5" y2="15" stroke="#64748b" strokeWidth="1.2" />
          <line x1="18.5" y1="9" x2="21" y2="9" stroke="#64748b" strokeWidth="1.2" />
          <line x1="18.5" y1="12" x2="21" y2="12" stroke="#64748b" strokeWidth="1.2" />
          <line x1="18.5" y1="15" x2="21" y2="15" stroke="#64748b" strokeWidth="1.2" />
        </>
      )}

      {mode === 'tight' && (
        <>
          <circle cx="12" cy="12" r="4.3" fill={fillAccent} stroke={accent} strokeWidth="1.3" />
          <line x1="3" y1="9" x2="7.5" y2="9" stroke="#64748b" strokeWidth="1.2" />
          <line x1="3" y1="12" x2="6" y2="12" stroke="#64748b" strokeWidth="1.2" />
          <line x1="3" y1="15" x2="7.5" y2="15" stroke="#64748b" strokeWidth="1.2" />
          <line x1="16.5" y1="9" x2="21" y2="9" stroke="#64748b" strokeWidth="1.2" />
          <line x1="18" y1="12" x2="21" y2="12" stroke="#64748b" strokeWidth="1.2" />
          <line x1="16.5" y1="15" x2="21" y2="15" stroke="#64748b" strokeWidth="1.2" />
        </>
      )}

      {mode === 'topBottom' && (
        <rect x="7" y="8" width="10" height="8" rx="1" fill={fillAccent} stroke={accent} strokeWidth="1.3" />
      )}

      {mode === 'behind' && (
        <>
          <rect x="7.5" y="7.5" width="9" height="9" rx="1" fill={fillAccent} stroke={accent} strokeWidth="1.1" strokeOpacity="0.65" />
          <line x1="3" y1="9" x2="21" y2="9" stroke="#475569" strokeWidth="1.3" strokeLinecap="round" />
          <line x1="3" y1="12" x2="21" y2="12" stroke="#475569" strokeWidth="1.3" strokeLinecap="round" />
          <line x1="3" y1="15" x2="21" y2="15" stroke="#475569" strokeWidth="1.3" strokeLinecap="round" />
        </>
      )}

      {mode === 'inFront' && (
        <>
          <line x1="3" y1="9" x2="21" y2="9" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="3" y1="12" x2="21" y2="12" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="3" y1="15" x2="21" y2="15" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round" />
          <rect x="7" y="7.5" width="10" height="9" rx="1" fill="#2563eb" stroke="#1d4ed8" strokeWidth="1.2" />
        </>
      )}
    </svg>
  );
};

/**
 * MS Word 9-grid Page Position Preview SVG
 */
export const PositionPreviewSvg: React.FC<{
  horizontal: 'left' | 'center' | 'right';
  vertical: 'top' | 'middle' | 'bottom';
  className?: string;
}> = ({ horizontal, vertical, className = 'w-7 h-8 shrink-0' }) => {
  const bx = horizontal === 'left' ? 5 : horizontal === 'center' ? 9.5 : 14;
  const by = vertical === 'top' ? 5 : vertical === 'middle' ? 11.5 : 18;
  return (
    <svg viewBox="0 0 24 30" fill="none" className={className} aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="25" rx="1.5" className="fill-white dark:fill-slate-800" stroke="#94a3b8" strokeWidth="1" />
      <line x1="5" y1="7" x2="19" y2="7" stroke="#cbd5e1" strokeWidth="1" />
      <line x1="5" y1="10.5" x2="19" y2="10.5" stroke="#cbd5e1" strokeWidth="1" />
      <line x1="5" y1="14" x2="19" y2="14" stroke="#cbd5e1" strokeWidth="1" />
      <line x1="5" y1="17.5" x2="19" y2="17.5" stroke="#cbd5e1" strokeWidth="1" />
      <line x1="5" y1="21" x2="19" y2="21" stroke="#cbd5e1" strokeWidth="1" />
      <rect x={bx} y={by} width="5" height="6" rx="0.8" fill="#2563eb" stroke="#1d4ed8" strokeWidth="0.9" />
    </svg>
  );
};

/**
 * Watermark miniature page silhouette SVG
 */
export const WatermarkPreviewSvg: React.FC<{
  text: string;
  horizontal?: boolean;
  className?: string;
}> = ({ text, horizontal = false, className = 'w-full h-14' }) => (
  <svg viewBox="0 0 64 52" fill="none" className={className} aria-hidden="true">
    <rect x="12" y="3" width="40" height="46" rx="2" className="fill-white dark:fill-slate-900" stroke="#cbd5e1" strokeWidth="1" />
    <line x1="17" y1="11" x2="47" y2="11" stroke="#e2e8f0" strokeWidth="1.5" />
    <line x1="17" y1="16" x2="43" y2="16" stroke="#e2e8f0" strokeWidth="1.5" />
    <line x1="17" y1="36" x2="47" y2="36" stroke="#e2e8f0" strokeWidth="1.5" />
    <line x1="17" y1="41" x2="39" y2="41" stroke="#e2e8f0" strokeWidth="1.5" />
    <g transform={horizontal ? undefined : 'rotate(-30 32 26)'}>
      <text
        x="32"
        y="28"
        textAnchor="middle"
        fill="#64748b"
        fillOpacity="0.65"
        fontSize={text.length > 8 ? '5.4' : '6.6'}
        fontWeight="700"
        letterSpacing="0.5"
        fontFamily="system-ui, sans-serif"
      >
        {text}
      </text>
    </g>
  </svg>
);

/**
 * MS Office Multi-Swatch Theme Palette Strip SVG
 */
export const ThemePaletteStripSvg: React.FC<{
  colors: string[];
  className?: string;
}> = ({ colors, className = 'w-14 h-4 shrink-0' }) => {
  const swatches = colors.slice(0, 6);
  const w = 10;
  return (
    <svg viewBox={`0 0 ${swatches.length * w} 14`} fill="none" className={className} aria-hidden="true">
      {swatches.map((hex, i) => (
        <rect
          key={`${hex}-${i}`}
          x={i * w + 0.5}
          y="1"
          width={w - 1.5}
          height="12"
          rx="1.5"
          fill={hex}
          stroke="#cbd5e1"
          strokeWidth="0.6"
        />
      ))}
    </svg>
  );
};

/**
 * Page Borders Dialog Setting Preview SVG (None / Box / Shadow / 3-D)
 */
export const PageBorderSettingSvg: React.FC<{
  setting: 'none' | 'box' | 'shadow' | '3d';
  className?: string;
}> = ({ setting, className = 'w-6 h-7 shrink-0' }) => (
  <svg viewBox="0 0 24 28" fill="none" className={className} aria-hidden="true">
    {setting === 'shadow' && <rect x="5.5" y="5.5" width="16" height="20" rx="1" fill="#94a3b8" fillOpacity="0.45" />}
    <rect
      x="3.5"
      y="3.5"
      width="16"
      height="20"
      rx="1"
      className="fill-white dark:fill-slate-800"
      stroke={setting === 'none' ? '#cbd5e1' : setting === '3d' ? '#1d4ed8' : '#2563eb'}
      strokeWidth={setting === 'none' ? 1 : setting === '3d' ? 2 : 1.5}
      strokeDasharray={setting === 'none' ? '2 2' : undefined}
    />
    {setting === '3d' && <rect x="5" y="5" width="13" height="17" stroke="#93c5fd" strokeWidth="0.9" />}
    <line x1="7" y1="9" x2="16" y2="9" stroke="#cbd5e1" strokeWidth="1.2" />
    <line x1="7" y1="12.5" x2="15" y2="12.5" stroke="#cbd5e1" strokeWidth="1.2" />
    <line x1="7" y1="16" x2="16" y2="16" stroke="#cbd5e1" strokeWidth="1.2" />
  </svg>
);
