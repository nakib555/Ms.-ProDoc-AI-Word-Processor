import React, { useState, useEffect, useCallback } from 'react';
import { Check, Pipette, ChevronRight } from 'lucide-react';
import {
  normalizeHex,
  isDarkColor,
  readRecentColors,
  recordRecentColor,
  readSavedPaletteColors,
  describeColor,
} from '../../utils/colorUtils';
import { MoreColorsModal, MoreColorsTab } from './MoreColorsModal';

export { normalizeHex, readRecentColors, recordRecentColor };

export type ColorPickerVariant = 'font' | 'highlight' | 'shading' | 'page' | 'border';

export interface SwatchColor {
  hex: string;
  label: string;
}

export const MS_THEME_COLORS: SwatchColor[][] = [
  [
    { hex: '#ffffff', label: 'White, Background 1' },
    { hex: '#000000', label: 'Black, Text 1' },
    { hex: '#e7e6e6', label: 'Light Gray, Background 2' },
    { hex: '#44546a', label: 'Blue-Gray, Text 2' },
    { hex: '#4472c4', label: 'Blue, Accent 1' },
    { hex: '#ed7d31', label: 'Orange, Accent 2' },
    { hex: '#a5a5a5', label: 'Gray, Accent 3' },
    { hex: '#ffc000', label: 'Gold, Accent 4' },
    { hex: '#5b9bd5', label: 'Sky Blue, Accent 5' },
    { hex: '#70ad47', label: 'Green, Accent 6' },
  ],
  [
    { hex: '#f2f2f2', label: 'White, Background 1, Darker 5%' },
    { hex: '#7f7f7f', label: 'Black, Text 1, Lighter 50%' },
    { hex: '#d0cece', label: 'Light Gray, Background 2, Darker 10%' },
    { hex: '#d6dce4', label: 'Blue-Gray, Text 2, Lighter 80%' },
    { hex: '#d9e1f2', label: 'Blue, Accent 1, Lighter 80%' },
    { hex: '#fce4d6', label: 'Orange, Accent 2, Lighter 80%' },
    { hex: '#ededed', label: 'Gray, Accent 3, Lighter 80%' },
    { hex: '#fff2cc', label: 'Gold, Accent 4, Lighter 80%' },
    { hex: '#ddebf7', label: 'Sky Blue, Accent 5, Lighter 80%' },
    { hex: '#e2efda', label: 'Green, Accent 6, Lighter 80%' },
  ],
  [
    { hex: '#d9d9d9', label: 'White, Background 1, Darker 15%' },
    { hex: '#595959', label: 'Black, Text 1, Lighter 35%' },
    { hex: '#aeaaaa', label: 'Light Gray, Background 2, Darker 25%' },
    { hex: '#acb9ca', label: 'Blue-Gray, Text 2, Lighter 60%' },
    { hex: '#b4c6e7', label: 'Blue, Accent 1, Lighter 60%' },
    { hex: '#f8cbad', label: 'Orange, Accent 2, Lighter 60%' },
    { hex: '#dbdbdb', label: 'Gray, Accent 3, Lighter 60%' },
    { hex: '#ffe699', label: 'Gold, Accent 4, Lighter 60%' },
    { hex: '#bdd7ee', label: 'Sky Blue, Accent 5, Lighter 60%' },
    { hex: '#c6e0b4', label: 'Green, Accent 6, Lighter 60%' },
  ],
  [
    { hex: '#bfbfbf', label: 'White, Background 1, Darker 25%' },
    { hex: '#3f3f3f', label: 'Black, Text 1, Lighter 25%' },
    { hex: '#757171', label: 'Light Gray, Background 2, Darker 50%' },
    { hex: '#8497b0', label: 'Blue-Gray, Text 2, Lighter 40%' },
    { hex: '#8ea9db', label: 'Blue, Accent 1, Lighter 40%' },
    { hex: '#f4b084', label: 'Orange, Accent 2, Lighter 40%' },
    { hex: '#c9c9c9', label: 'Gray, Accent 3, Lighter 40%' },
    { hex: '#ffd966', label: 'Gold, Accent 4, Lighter 40%' },
    { hex: '#9bc2e6', label: 'Sky Blue, Accent 5, Lighter 40%' },
    { hex: '#a9d08e', label: 'Green, Accent 6, Lighter 40%' },
  ],
  [
    { hex: '#a5a5a5', label: 'White, Background 1, Darker 35%' },
    { hex: '#262626', label: 'Black, Text 1, Lighter 15%' },
    { hex: '#3a3838', label: 'Light Gray, Background 2, Darker 75%' },
    { hex: '#333f4f', label: 'Blue-Gray, Text 2, Darker 25%' },
    { hex: '#305496', label: 'Blue, Accent 1, Darker 25%' },
    { hex: '#c65911', label: 'Orange, Accent 2, Darker 25%' },
    { hex: '#7b7b7b', label: 'Gray, Accent 3, Darker 25%' },
    { hex: '#bf8f00', label: 'Gold, Accent 4, Darker 25%' },
    { hex: '#2f75b5', label: 'Sky Blue, Accent 5, Darker 25%' },
    { hex: '#548235', label: 'Green, Accent 6, Darker 25%' },
  ],
  [
    { hex: '#7f7f7f', label: 'White, Background 1, Darker 50%' },
    { hex: '#0c0c0c', label: 'Black, Text 1, Lighter 5%' },
    { hex: '#161616', label: 'Light Gray, Background 2, Darker 90%' },
    { hex: '#222b35', label: 'Blue-Gray, Text 2, Darker 50%' },
    { hex: '#203764', label: 'Blue, Accent 1, Darker 50%' },
    { hex: '#833c0c', label: 'Orange, Accent 2, Darker 50%' },
    { hex: '#525252', label: 'Gray, Accent 3, Darker 50%' },
    { hex: '#806000', label: 'Gold, Accent 4, Darker 50%' },
    { hex: '#1f4e78', label: 'Sky Blue, Accent 5, Darker 50%' },
    { hex: '#375623', label: 'Green, Accent 6, Darker 50%' },
  ],
];

export const MS_STANDARD_COLORS: SwatchColor[] = [
  { hex: '#c00000', label: 'Dark Red' },
  { hex: '#ff0000', label: 'Red' },
  { hex: '#ffc000', label: 'Orange' },
  { hex: '#ffff00', label: 'Yellow' },
  { hex: '#92d050', label: 'Light Green' },
  { hex: '#00b050', label: 'Green' },
  { hex: '#00b0f0', label: 'Light Blue' },
  { hex: '#0070c0', label: 'Blue' },
  { hex: '#002060', label: 'Dark Blue' },
  { hex: '#7030a0', label: 'Purple' },
];

export const MS_HIGHLIGHT_COLORS: SwatchColor[] = [
  { hex: '#ffff00', label: 'Yellow' },
  { hex: '#00ff00', label: 'Bright Green' },
  { hex: '#00ffff', label: 'Turquoise' },
  { hex: '#ff00ff', label: 'Pink' },
  { hex: '#0000ff', label: 'Blue' },
  { hex: '#ff0000', label: 'Red' },
  { hex: '#000080', label: 'Dark Blue' },
  { hex: '#008080', label: 'Teal' },
  { hex: '#008000', label: 'Green' },
  { hex: '#800080', label: 'Violet' },
  { hex: '#800000', label: 'Dark Red' },
  { hex: '#808000', label: 'Dark Yellow' },
  { hex: '#808080', label: 'Gray 50%' },
  { hex: '#c0c0c0', label: 'Gray 25%' },
  { hex: '#000000', label: 'Black' },
];

interface WordColorPickerProps {
  variant: ColorPickerVariant;
  currentColor?: string;
  backgroundContextColor?: string;
  onSelectColor: (color: string) => void;
  onClearColor?: () => void;
  title?: string;
  compact?: boolean;
  onClose?: () => void;
}

export const WordColorPicker: React.FC<WordColorPickerProps> = ({
  variant,
  currentColor = '#000000',
  backgroundContextColor,
  onSelectColor,
  onClearColor,
  title,
  compact = false,
  onClose,
}) => {
  const normalizedCurrent =
    normalizeHex(currentColor) || (variant === 'highlight' ? 'transparent' : '#000000');
  const [recentColors, setRecentColors] = useState<string[]>(() => readRecentColors());
  const [savedColors, setSavedColors] = useState<string[]>(() => readSavedPaletteColors());
  const [moreColorsOpen, setMoreColorsOpen] = useState(false);
  const [moreColorsTab, setMoreColorsTab] = useState<MoreColorsTab>('custom');
  const [hoveredName, setHoveredName] = useState<string | null>(null);

  useEffect(() => {
    setSavedColors(readSavedPaletteColors());
    setRecentColors(readRecentColors());
  }, [moreColorsOpen]);

  const supportsEyeDropper = typeof window !== 'undefined' && 'EyeDropper' in window;

  const commitColor = useCallback(
    (colorValue: string) => {
      const trimmed = colorValue.trim().toLowerCase();
      if (!trimmed || trimmed === 'transparent') {
        if (onClearColor) onClearColor();
        else onSelectColor('transparent');
        onClose?.();
        return;
      }
      const nextValue = trimmed.startsWith('rgba(') ? trimmed : normalizeHex(trimmed);
      setRecentColors(recordRecentColor(nextValue));
      onSelectColor(nextValue);
      setMoreColorsOpen(false);
      onClose?.();
    },
    [onSelectColor, onClearColor, onClose]
  );

  const handleClear = () => {
    if (onClearColor) {
      onClearColor();
    } else if (variant === 'font' || variant === 'border') {
      onSelectColor('#000000');
    } else {
      onSelectColor('transparent');
    }
    onClose?.();
  };

  const handleEyeDropper = async () => {
    try {
      const EyeDropperCtor = (
        window as unknown as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } }
      ).EyeDropper;
      if (!EyeDropperCtor) return;
      const eyeDropper = new EyeDropperCtor();
      const result = await eyeDropper.open();
      if (result?.sRGBHex) {
        commitColor(normalizeHex(result.sRGBHex));
      }
    } catch {
      // User cancelled eyedropper
    }
  };

  const isAutomaticOrNone =
    variant === 'font' || variant === 'border'
      ? normalizedCurrent === '#000000'
      : normalizedCurrent === 'transparent' || !normalizedCurrent;

  const clearLabel = variant === 'font' || variant === 'border' ? 'Automatic' : 'No Color';

  // Touch-adaptive cell classes: generous touch targets on mobile/tablet, crisp Word cells on desktop
  const swatchSizeClass = compact
    ? 'w-5 h-5'
    : 'w-8 h-8 sm:w-7 sm:h-7 md:w-[21px] md:h-[21px]';

  const highlightCellClass = compact
    ? 'w-7 h-7'
    : 'w-10 h-10 sm:w-9 sm:h-9 md:w-8 md:h-8';

  if (variant === 'highlight') {
    return (
      <div className="p-2.5 md:p-2 select-none space-y-2.5 w-full md:w-[228px]">
        {title && (
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {title}
          </div>
        )}

        <div className="grid grid-cols-5 gap-1.5 md:gap-1">
          {MS_HIGHLIGHT_COLORS.map((swatch) => {
            const active = normalizedCurrent === swatch.hex;
            return (
              <button
                key={swatch.hex}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setHoveredName(swatch.label)}
                onMouseLeave={() => setHoveredName(null)}
                onClick={() => commitColor(swatch.hex)}
                title={swatch.label}
                aria-label={swatch.label}
                aria-pressed={active}
                className={`${highlightCellClass} rounded-md md:rounded-[3px] border transition-all flex items-center justify-center relative focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  active
                    ? 'border-blue-600 ring-2 ring-amber-400/90 scale-105 z-10 shadow-sm'
                    : 'border-slate-200 dark:border-slate-600 hover:scale-105 hover:border-amber-500'
                }`}
                style={{ backgroundColor: swatch.hex }}
              >
                {active && (
                  <Check
                    size={13}
                    strokeWidth={3}
                    className={isDarkColor(swatch.hex) ? 'text-white' : 'text-slate-900'}
                  />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleClear}
          className={`w-full text-left px-2.5 py-2 md:py-1.5 rounded-lg md:rounded-md text-xs font-medium flex items-center gap-2.5 transition-colors ${
            isAutomaticOrNone
              ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
              : 'hover:bg-slate-100 dark:hover:bg-slate-700/70 text-slate-700 dark:text-slate-200'
          }`}
        >
          <span className="w-4 h-4 rounded-[3px] border border-slate-300 dark:border-slate-500 bg-white relative flex items-center justify-center overflow-hidden shrink-0">
            <span className="w-[1.5px] h-6 bg-rose-500 rotate-45" />
          </span>
          <span className="flex-1">No Color</span>
          {isAutomaticOrNone && <Check size={13} className="text-blue-600 dark:text-blue-400" />}
        </button>

        {hoveredName && (
          <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate px-0.5 tabular-nums">
            {hoveredName}
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <div
        className={`p-2.5 md:p-2 select-none space-y-2 w-full ${
          compact ? 'md:w-[232px]' : 'md:w-[254px]'
        }`}
      >
        {title && (
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-0.5">
            {title}
          </div>
        )}

        {/* Automatic / No Color Header */}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleClear}
          className={`w-full text-left px-2.5 py-2 md:py-1.5 rounded-lg md:rounded-md text-xs font-medium flex items-center gap-2.5 transition-colors border ${
            isAutomaticOrNone
              ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
              : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-700/70 text-slate-800 dark:text-slate-100'
          }`}
        >
          {variant === 'font' || variant === 'border' ? (
            <span className="w-4 h-4 rounded-[3px] bg-black border border-slate-300 dark:border-slate-500 shrink-0" />
          ) : (
            <span className="w-4 h-4 rounded-[3px] bg-white border border-slate-300 dark:border-slate-500 relative flex items-center justify-center overflow-hidden shrink-0">
              <span className="w-[1.5px] h-6 bg-rose-500 rotate-45" />
            </span>
          )}
          <span className="flex-1">{clearLabel}</span>
          {isAutomaticOrNone && <Check size={13} className="text-blue-600 dark:text-blue-400 shrink-0" />}
        </button>

        {/* Theme Colors 10x6 MS Office Matrix */}
        <div>
          <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 px-0.5">
            Theme Colors
          </div>
          <div className="space-y-1 md:space-y-[2px]">
            {MS_THEME_COLORS.map((row, rowIdx) => (
              <div
                key={rowIdx}
                className={`grid grid-cols-10 gap-1 md:gap-[2px] ${rowIdx === 0 ? 'mb-1.5 md:mb-1' : ''}`}
              >
                {row.map((swatch) => {
                  const active = normalizedCurrent === swatch.hex;
                  return (
                    <button
                      key={`${rowIdx}-${swatch.hex}`}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setHoveredName(swatch.label)}
                      onMouseLeave={() => setHoveredName(null)}
                      onClick={() => commitColor(swatch.hex)}
                      title={swatch.label}
                      aria-label={swatch.label}
                      aria-pressed={active}
                      className={`${swatchSizeClass} rounded-[3px] md:rounded-[2px] border transition-transform relative flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                        active
                          ? 'border-amber-500 ring-1 ring-amber-400 scale-110 z-10 shadow-sm'
                          : swatch.hex === '#ffffff'
                          ? 'border-slate-300 dark:border-slate-600 hover:border-amber-500 hover:scale-110 hover:z-10'
                          : 'border-slate-200/40 dark:border-slate-700/60 hover:border-amber-500 hover:scale-110 hover:z-10'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    >
                      {active && (
                        <Check
                          size={10}
                          strokeWidth={3}
                          className={isDarkColor(swatch.hex) ? 'text-white' : 'text-slate-900'}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Standard Colors */}
        <div>
          <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 px-0.5">
            Standard Colors
          </div>
          <div className="grid grid-cols-10 gap-1 md:gap-[2px]">
            {MS_STANDARD_COLORS.map((swatch) => {
              const active = normalizedCurrent === swatch.hex;
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setHoveredName(swatch.label)}
                  onMouseLeave={() => setHoveredName(null)}
                  onClick={() => commitColor(swatch.hex)}
                  title={swatch.label}
                  aria-label={swatch.label}
                  aria-pressed={active}
                  className={`${swatchSizeClass} rounded-[3px] md:rounded-[2px] border transition-transform relative flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    active
                      ? 'border-amber-500 ring-1 ring-amber-400 scale-110 z-10 shadow-sm'
                      : 'border-transparent hover:border-amber-500 hover:scale-110 hover:z-10'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                >
                  {active && (
                    <Check
                      size={10}
                      strokeWidth={3}
                      className={isDarkColor(swatch.hex) ? 'text-white' : 'text-slate-900'}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Saved Custom Palette (if any saved in More Colors) */}
        {savedColors.length > 0 && (
          <div>
            <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 px-0.5">
              Saved Palette
            </div>
            <div className="grid grid-cols-10 gap-1 md:gap-[2px]">
              {savedColors.slice(0, 10).map((hex) => {
                const active = normalizedCurrent === hex.toLowerCase();
                return (
                  <button
                    key={hex}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setHoveredName(`${describeColor(hex)} (${hex.toUpperCase()})`)}
                    onMouseLeave={() => setHoveredName(null)}
                    onClick={() => commitColor(hex)}
                    title={`Saved: ${describeColor(hex)} (${hex.toUpperCase()})`}
                    aria-label={`Saved color ${hex}`}
                    aria-pressed={active}
                    className={`${swatchSizeClass} rounded-[3px] md:rounded-[2px] border transition-transform relative flex items-center justify-center ${
                      active
                        ? 'border-amber-500 ring-1 ring-amber-400 scale-110 z-10'
                        : 'border-slate-300/70 dark:border-slate-600 hover:border-amber-500 hover:scale-110 hover:z-10'
                    }`}
                    style={{ backgroundColor: hex }}
                  >
                    {active && (
                      <Check
                        size={10}
                        strokeWidth={3}
                        className={isDarkColor(hex) ? 'text-white' : 'text-slate-900'}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Recent Colors (if any) */}
        {recentColors.length > 0 && (
          <div>
            <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 px-0.5">
              Recent Colors
            </div>
            <div className="grid grid-cols-10 gap-1 md:gap-[2px]">
              {recentColors.map((hex) => {
                const active = normalizedCurrent === hex.toLowerCase();
                return (
                  <button
                    key={hex}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setHoveredName(`Recent (${hex.toUpperCase()})`)}
                    onMouseLeave={() => setHoveredName(null)}
                    onClick={() => commitColor(hex)}
                    title={`Recent color ${hex.toUpperCase()}`}
                    aria-label={`Recent color ${hex}`}
                    aria-pressed={active}
                    className={`${swatchSizeClass} rounded-[3px] md:rounded-[2px] border transition-transform relative flex items-center justify-center ${
                      active
                        ? 'border-amber-500 ring-1 ring-amber-400 scale-110 z-10'
                        : 'border-slate-300/70 dark:border-slate-600 hover:border-amber-500 hover:scale-110 hover:z-10'
                    }`}
                    style={{ backgroundColor: hex }}
                  >
                    {active && (
                      <Check
                        size={10}
                        strokeWidth={3}
                        className={isDarkColor(hex) ? 'text-white' : 'text-slate-900'}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Hovered Color Name Readout */}
        {hoveredName && (
          <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate px-0.5 leading-tight">
            {hoveredName}
          </div>
        )}

        {/* More Colors Dialog Launchers + Eyedropper */}
        <div className="pt-1 border-t border-slate-100 dark:border-slate-700/80 space-y-1">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setMoreColorsTab('custom');
                setMoreColorsOpen(true);
              }}
              className="flex-1 text-left px-2.5 py-2 md:py-1.5 rounded-lg md:rounded-md text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/70 flex items-center justify-between transition-colors"
            >
              <span className="flex items-center gap-2">
                <span
                  className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-600 shrink-0"
                  style={{
                    background:
                      'conic-gradient(from 0deg, #ef4444, #eab308, #22c55e, #06b6d4, #3b82f6, #a855f7, #ef4444)',
                  }}
                />
                <span>More Colors...</span>
              </span>
              <ChevronRight size={13} className="text-slate-400" />
            </button>

            {supportsEyeDropper && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleEyeDropper}
                title="Eyedropper — pick color from screen"
                aria-label="Pick color with Eyedropper"
                className="p-2 md:p-1.5 rounded-lg md:rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/70 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                <Pipette size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      <MoreColorsModal
        isOpen={moreColorsOpen}
        variant={variant}
        currentColor={currentColor}
        backgroundContextColor={backgroundContextColor}
        initialTab={moreColorsTab}
        onApply={(nextColor) => commitColor(nextColor)}
        onClose={() => setMoreColorsOpen(false)}
      />
    </>
  );
};
