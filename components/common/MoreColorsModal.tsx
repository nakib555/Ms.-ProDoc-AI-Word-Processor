import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Pipette,
  RotateCcw,
  Check,
  Copy,
  BookmarkPlus,
  Trash2,
  Sparkles,
  Contrast,
} from 'lucide-react';
import {
  clamp,
  normalizeHex,
  isValidHex6,
  parseColorRgba,
  hexToRgb,
  rgbToHexString,
  rgbToHsl,
  hslToHex,
  rgbToHsv,
  hsvToHex,
  formatColorOutput,
  blendWithWhite,
  isDarkColor,
  getContrastRatio,
  getWcagGrade,
  adjustForContrast,
  generateTintsAndShades,
  generateColorHarmonies,
  describeColor,
  generateMsWordHoneycombCells,
  MS_GRAYSCALE_RAMP,
  readRecentColors,
  readSavedPaletteColors,
  savePaletteColor,
  removeSavedPaletteColor,
} from '../../utils/colorUtils';

export type ColorModalVariant = 'font' | 'highlight' | 'shading' | 'page' | 'border';
export type MoreColorsTab = 'custom' | 'standard' | 'harmonies';
export type ColorModelMode = 'rgb' | 'hsl';

interface MoreColorsModalProps {
  isOpen: boolean;
  variant: ColorModalVariant;
  currentColor: string;
  backgroundContextColor?: string;
  initialTab?: MoreColorsTab;
  onApply: (color: string) => void;
  onClose: () => void;
}

const VARIANT_LABELS: Record<ColorModalVariant, string> = {
  font: 'Font Color',
  highlight: 'Highlight Color',
  shading: 'Shading Fill',
  page: 'Page Background',
  border: 'Border Color',
};

export const MoreColorsModal: React.FC<MoreColorsModalProps> = ({
  isOpen,
  variant,
  currentColor,
  backgroundContextColor,
  initialTab = 'custom',
  onApply,
  onClose,
}) => {
  const supportsAlpha = variant === 'shading' || variant === 'page' || variant === 'border';
  const parsedInitial = useMemo(() => parseColorRgba(currentColor), [currentColor]);
  const initialHex = useMemo(() => {
    const norm = normalizeHex(currentColor);
    return isValidHex6(norm) ? norm : '#2563eb';
  }, [currentColor]);

  const [activeTab, setActiveTab] = useState<MoreColorsTab>(initialTab);
  const [colorModel, setColorModel] = useState<ColorModelMode>('rgb');
  const [hexInput, setHexInput] = useState<string>(initialHex);
  const [alpha, setAlpha] = useState<number>(supportsAlpha ? parsedInitial.a : 1);
  const [hueLock, setHueLock] = useState<number>(() => rgbToHsv(parsedInitial.r, parsedInitial.g, parsedInitial.b).h);
  const [copied, setCopied] = useState(false);
  const [contrastRefDark, setContrastRefDark] = useState(false);
  const [savedColors, setSavedColors] = useState<string[]>(() => readSavedPaletteColors());
  const [recentColors, setRecentColors] = useState<string[]>(() => readRecentColors());

  const spectrumCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDraggingSpectrum = useRef(false);

  useEffect(() => {
    if (!isOpen) return;
    const p = parseColorRgba(currentColor);
    const norm = normalizeHex(currentColor);
    const nextHex = isValidHex6(norm) ? norm : '#2563eb';
    setHexInput(nextHex);
    setAlpha(supportsAlpha ? p.a : 1);
    setHueLock(rgbToHsv(p.r, p.g, p.b).h);
    setSavedColors(readSavedPaletteColors());
    setRecentColors(readRecentColors());
  }, [isOpen, currentColor, supportsAlpha]);

  // Capture-phase Escape so closing More Colors returns cleanly without closing parent dialogs
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [isOpen, onClose]);

  const normalizedDraft = normalizeHex(hexInput);
  const isHexValid = isValidHex6(normalizedDraft);
  const safeHex = isHexValid ? normalizedDraft : '#000000';
  const rgb = useMemo(() => hexToRgb(safeHex), [safeHex]);
  const hsl = useMemo(() => rgbToHsl(rgb.r, rgb.g, rgb.b), [rgb]);
  const hsv = useMemo(() => rgbToHsv(rgb.r, rgb.g, rgb.b), [rgb]);

  // Keep hue stable when saturation/value reaches gray/black/white
  const activeHue = hsv.s > 0 && hsv.v > 0 ? hsv.h : hueLock;

  const setColorFromHex = useCallback((nextHex: string) => {
    const clean = normalizeHex(nextHex);
    if (!isValidHex6(clean)) return;
    const nextRgb = hexToRgb(clean);
    const nextHsv = rgbToHsv(nextRgb.r, nextRgb.g, nextRgb.b);
    if (nextHsv.s > 0 && nextHsv.v > 0) {
      setHueLock(nextHsv.h);
    }
    setHexInput(clean);
  }, []);

  // Draw 2D HSV saturation/value canvas whenever activeHue or tab changes
  useEffect(() => {
    if (!isOpen || activeTab !== 'custom') return;
    const canvas = spectrumCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Base hue fill
    ctx.fillStyle = hslToHex(activeHue, 100, 50);
    ctx.fillRect(0, 0, w, h);

    // White -> Transparent horizontal saturation gradient
    const whiteGrad = ctx.createLinearGradient(0, 0, w, 0);
    whiteGrad.addColorStop(0, '#ffffff');
    whiteGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = whiteGrad;
    ctx.fillRect(0, 0, w, h);

    // Transparent -> Black vertical brightness gradient
    const blackGrad = ctx.createLinearGradient(0, 0, 0, h);
    blackGrad.addColorStop(0, 'rgba(0,0,0,0)');
    blackGrad.addColorStop(1, '#000000');
    ctx.fillStyle = blackGrad;
    ctx.fillRect(0, 0, w, h);
  }, [isOpen, activeTab, activeHue]);

  const updateFromSpectrumPointer = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = spectrumCanvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const sx = clamp((clientX - rect.left) / rect.width, 0, 1);
      const vy = clamp((clientY - rect.top) / rect.height, 0, 1);
      const nextSat = Math.round(sx * 100);
      const nextVal = Math.round((1 - vy) * 100);
      setHexInput(hsvToHex(activeHue, nextSat, nextVal));
    },
    [activeHue]
  );

  const supportsEyeDropper = typeof window !== 'undefined' && 'EyeDropper' in window;

  const handleEyeDropper = async () => {
    try {
      const EyeDropperCtor = (
        window as unknown as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } }
      ).EyeDropper;
      if (!EyeDropperCtor) return;
      const eyeDropper = new EyeDropperCtor();
      const res = await eyeDropper.open();
      if (res?.sRGBHex) {
        setColorFromHex(res.sRGBHex);
      }
    } catch {
      // User dismissed eyedropper
    }
  };

  const effectiveOutputColor = supportsAlpha ? formatColorOutput(safeHex, alpha) : safeHex;
  const effectiveSolidHex = supportsAlpha && alpha < 0.995 ? blendWithWhite(safeHex, alpha) : safeHex;

  const honeycombCells = useMemo(() => generateMsWordHoneycombCells(), []);
  const tintsAndShades = useMemo(() => generateTintsAndShades(safeHex), [safeHex]);
  const harmonies = useMemo(() => generateColorHarmonies(safeHex), [safeHex]);

  const refBgColor = useMemo(() => {
    if (contrastRefDark) return '#0f172a';
    if (backgroundContextColor && isValidHex6(normalizeHex(backgroundContextColor))) {
      return normalizeHex(backgroundContextColor);
    }
    return '#ffffff';
  }, [contrastRefDark, backgroundContextColor]);

  const contrastRatio = useMemo(
    () => getContrastRatio(effectiveOutputColor, refBgColor),
    [effectiveOutputColor, refBgColor]
  );
  const wcagGrade = getWcagGrade(contrastRatio);
  const colorName = useMemo(() => describeColor(safeHex), [safeHex]);

  const handleCopyHex = async () => {
    const textToCopy = alpha < 0.995 && supportsAlpha ? effectiveOutputColor : safeHex.toUpperCase();
    try {
      await navigator.clipboard?.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked in restricted headless frames
    }
  };

  const handleSaveToPalette = () => {
    setSavedColors(savePaletteColor(safeHex));
  };

  const handleRemoveFromPalette = (hex: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedColors(removeSavedPaletteColor(hex));
  };

  const handleApply = () => {
    if (!isHexValid) return;
    onApply(effectiveOutputColor);
  };

  if (!isOpen) return null;

  const isSaved = savedColors.some((c) => c.toLowerCase() === safeHex.toLowerCase());
  const normalizedCurrentPreview =
    currentColor === 'transparent' || !currentColor ? '#ffffff' : currentColor;

  return createPortal(
    <div
      data-color-modal-portal="true"
      className="fixed inset-0 z-[10050] flex items-end sm:items-center justify-center sm:p-4 bg-slate-950/50 backdrop-blur-[2px] overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-label="More Colors"
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className="w-full sm:w-[540px] max-w-full max-h-[92dvh] sm:max-h-[88dvh] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-t-2xl sm:rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <span>Colors</span>
              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400 truncate">
                {VARIANT_LABELS[variant]}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Colors Dialog"
            className="w-9 h-9 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Navigation Tabs (Segmented Buttons) */}
        <div className="px-4 sm:px-5 pt-2.5 pb-2 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 shrink-0">
          <div
            role="tablist"
            aria-label="Color Picker Modes"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800"
          >
            {(
              [
                { id: 'custom', label: 'Custom' },
                { id: 'standard', label: 'Standard' },
                { id: 'harmonies', label: 'Harmonies & Saved' },
              ] as Array<{ id: MoreColorsTab; label: string }>
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors min-h-[34px] sm:min-h-[30px] ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
            <span className="truncate max-w-[140px]">{colorName}</span>
          </div>
        </div>

        {/* Scrollable Workspace Content */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 py-3.5 space-y-4 overscroll-contain">
          {/* TAB 1: CUSTOM (2D HSV Spectrum + RGB/HSL + Hex + Alpha) */}
          {activeTab === 'custom' && (
            <div className="space-y-3.5">
              {/* Interactive 2D HSV Spectrum */}
              <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 select-none touch-none">
                <canvas
                  ref={spectrumCanvasRef}
                  width={460}
                  height={165}
                  tabIndex={0}
                  role="slider"
                  aria-label="Color Saturation and Brightness Spectrum"
                  aria-valuetext={`Saturation ${hsv.s}%, Brightness ${hsv.v}%`}
                  onPointerDown={(e) => {
                    isDraggingSpectrum.current = true;
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                    updateFromSpectrumPointer(e.clientX, e.clientY);
                  }}
                  onPointerMove={(e) => {
                    if (!isDraggingSpectrum.current) return;
                    updateFromSpectrumPointer(e.clientX, e.clientY);
                  }}
                  onPointerUp={(e) => {
                    isDraggingSpectrum.current = false;
                    e.currentTarget.releasePointerCapture?.(e.pointerId);
                  }}
                  onKeyDown={(e) => {
                    const step = e.shiftKey ? 10 : 2;
                    let nextS = hsv.s;
                    let nextV = hsv.v;
                    if (e.key === 'ArrowRight') nextS = clamp(hsv.s + step, 0, 100);
                    else if (e.key === 'ArrowLeft') nextS = clamp(hsv.s - step, 0, 100);
                    else if (e.key === 'ArrowUp') nextV = clamp(hsv.v + step, 0, 100);
                    else if (e.key === 'ArrowDown') nextV = clamp(hsv.v - step, 0, 100);
                    else return;
                    e.preventDefault();
                    setHexInput(hsvToHex(activeHue, nextS, nextV));
                  }}
                  className="w-full h-[155px] sm:h-[168px] block cursor-crosshair focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                />
                {/* Crosshair Reticle */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute w-4 h-4 -ml-2 -mt-2 rounded-full border-2 border-white shadow-[0_0_0_1.5px_rgba(15,23,42,0.75)]"
                  style={{
                    left: `${hsv.s}%`,
                    top: `${100 - hsv.v}%`,
                    backgroundColor: safeHex,
                  }}
                />
              </div>

              {/* Hue + Optional Alpha Bars */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-3">
                  <label htmlFor="more-colors-hue" className="text-xs font-medium text-slate-600 dark:text-slate-300 w-14 shrink-0">
                    Hue
                  </label>
                  <input
                    id="more-colors-hue"
                    type="range"
                    min={0}
                    max={360}
                    value={activeHue}
                    aria-label="Hue"
                    onChange={(e) => {
                      const nextH = Number(e.target.value);
                      setHueLock(nextH);
                      const sat = hsv.s === 0 ? 75 : hsv.s;
                      const val = hsv.v === 0 ? 85 : hsv.v;
                      setHexInput(hsvToHex(nextH, sat, val));
                    }}
                    className="flex-1 h-3 rounded-lg appearance-none cursor-pointer border border-slate-200 dark:border-slate-700"
                    style={{
                      background:
                        'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)',
                    }}
                  />
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 w-10 text-right">
                    {activeHue}°
                  </span>
                </div>

                {supportsAlpha && (
                  <div className="flex items-center gap-3">
                    <label htmlFor="more-colors-opacity" className="text-xs font-medium text-slate-600 dark:text-slate-300 w-14 shrink-0">
                      Opacity
                    </label>
                    <div
                      className="flex-1 h-3 rounded-lg border border-slate-200 dark:border-slate-700 relative overflow-hidden flex items-center"
                      style={{
                        backgroundImage:
                          'linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)',
                        backgroundSize: '8px 8px',
                        backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0',
                      }}
                    >
                      <input
                        id="more-colors-opacity"
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(alpha * 100)}
                        aria-label="Opacity"
                        onChange={(e) => setAlpha(clamp(Number(e.target.value) / 100, 0, 1))}
                        className="w-full h-full appearance-none cursor-pointer bg-transparent"
                        style={{
                          background: `linear-gradient(to right, transparent, ${safeHex})`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 w-10 text-right">
                      {Math.round(alpha * 100)}%
                    </span>
                  </div>
                )}
              </div>

              {/* Hex Input + Actions + Color Model Switcher */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="custom-hex-color-input"
                      className="text-xs font-medium text-slate-600 dark:text-slate-300"
                    >
                      Hex Color
                    </label>
                    <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      RGB ({rgb.r}, {rgb.g}, {rgb.b})
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      id="custom-hex-color-input"
                      type="text"
                      aria-label="Custom Hex Color"
                      value={hexInput}
                      onChange={(e) => setHexInput(e.target.value)}
                      placeholder="#2563EB"
                      maxLength={7}
                      className={`flex-1 min-w-0 px-3 py-2 text-xs font-mono tabular-nums rounded-lg border bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 ${
                        isHexValid
                          ? 'border-slate-300 dark:border-slate-700 focus:ring-blue-500'
                          : 'border-rose-500 focus:ring-rose-500'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={handleCopyHex}
                      title="Copy color code"
                      aria-label="Copy color code"
                      className="h-[36px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors shrink-0"
                    >
                      {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                    </button>
                    {supportsEyeDropper && (
                      <button
                        type="button"
                        onClick={handleEyeDropper}
                        title="Pick color from screen"
                        aria-label="Eyedropper"
                        className="h-[36px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors shrink-0"
                      >
                        <Pipette size={14} />
                      </button>
                    )}
                  </div>
                  {!isHexValid && (
                    <p className="text-[11px] text-rose-600 dark:text-rose-400">
                      Enter a valid 6-digit hex code (e.g. #1A2B3C)
                    </p>
                  )}
                </div>

                {/* Color Model Selector + Quick Save */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Color Model</span>
                    {supportsAlpha && alpha < 0.995 && (
                      <button
                        type="button"
                        onClick={() => {
                          setHexInput(effectiveSolidHex);
                          setAlpha(1);
                        }}
                        className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        Flatten Tint
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="flex-1 inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => setColorModel('rgb')}
                        className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                          colorModel === 'rgb'
                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        RGB
                      </button>
                      <button
                        type="button"
                        onClick={() => setColorModel('hsl')}
                        className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                          colorModel === 'hsl'
                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        HSL
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveToPalette}
                      disabled={!isHexValid}
                      title={isSaved ? 'Saved in My Palette' : 'Save color to My Palette'}
                      className={`h-[36px] px-2.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors shrink-0 ${
                        isSaved
                          ? 'border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <BookmarkPlus size={14} />
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Channel Numeric Inputs + Gradient Sliders */}
              {colorModel === 'rgb' ? (
                <div className="grid grid-cols-3 gap-2.5 pt-0.5">
                  {(
                    [
                      {
                        key: 'r',
                        label: 'Red',
                        val: rgb.r,
                        grad: `linear-gradient(to right, rgb(0,${rgb.g},${rgb.b}), rgb(255,${rgb.g},${rgb.b}))`,
                        update: (v: number) => setColorFromHex(rgbToHexString(v, rgb.g, rgb.b)),
                      },
                      {
                        key: 'g',
                        label: 'Green',
                        val: rgb.g,
                        grad: `linear-gradient(to right, rgb(${rgb.r},0,${rgb.b}), rgb(${rgb.r},255,${rgb.b}))`,
                        update: (v: number) => setColorFromHex(rgbToHexString(rgb.r, v, rgb.b)),
                      },
                      {
                        key: 'b',
                        label: 'Blue',
                        val: rgb.b,
                        grad: `linear-gradient(to right, rgb(${rgb.r},${rgb.g},0), rgb(${rgb.r},${rgb.g},255))`,
                        update: (v: number) => setColorFromHex(rgbToHexString(rgb.r, rgb.g, v)),
                      },
                    ] as const
                  ).map((ch) => (
                    <div key={ch.key} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-1">
                        <label
                          htmlFor={`rgb-num-${ch.key}`}
                          className="text-[11px] font-medium text-slate-500 dark:text-slate-400"
                        >
                          {ch.label}
                        </label>
                        <input
                          id={`rgb-num-${ch.key}`}
                          type="number"
                          min={0}
                          max={255}
                          value={ch.val}
                          aria-label={`${ch.label} value`}
                          onChange={(e) => ch.update(clamp(Number(e.target.value) || 0, 0, 255))}
                          className="w-14 px-1.5 py-0.5 text-xs font-mono tabular-nums text-right rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                        />
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={255}
                        value={ch.val}
                        aria-label={`${ch.label} slider`}
                        onChange={(e) => ch.update(Number(e.target.value))}
                        className="w-full h-2 rounded-lg appearance-none cursor-pointer border border-slate-200 dark:border-slate-700"
                        style={{ background: ch.grad }}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2.5 pt-0.5">
                  {(
                    [
                      {
                        key: 'h',
                        label: 'Hue',
                        val: activeHue,
                        max: 360,
                        grad: 'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)',
                        update: (v: number) => {
                          setHueLock(v);
                          setHexInput(hslToHex(v, Math.max(20, hsl.s), hsl.l === 0 || hsl.l === 100 ? 50 : hsl.l));
                        },
                      },
                      {
                        key: 's',
                        label: 'Sat',
                        val: hsl.s,
                        max: 100,
                        grad: `linear-gradient(to right, ${hslToHex(activeHue, 0, hsl.l)}, ${hslToHex(activeHue, 100, hsl.l)})`,
                        update: (v: number) => setHexInput(hslToHex(activeHue, v, hsl.l)),
                      },
                      {
                        key: 'l',
                        label: 'Lum',
                        val: hsl.l,
                        max: 100,
                        grad: `linear-gradient(to right, #000000, ${hslToHex(activeHue, Math.max(40, hsl.s), 50)}, #ffffff)`,
                        update: (v: number) => setHexInput(hslToHex(activeHue, hsl.s, v)),
                      },
                    ] as const
                  ).map((ch) => (
                    <div key={ch.key} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-1">
                        <label
                          htmlFor={`hsl-num-${ch.key}`}
                          className="text-[11px] font-medium text-slate-500 dark:text-slate-400"
                        >
                          {ch.label}
                        </label>
                        <input
                          id={`hsl-num-${ch.key}`}
                          type="number"
                          min={0}
                          max={ch.max}
                          value={ch.val}
                          aria-label={`${ch.label} value`}
                          onChange={(e) => ch.update(clamp(Number(e.target.value) || 0, 0, ch.max))}
                          className="w-14 px-1.5 py-0.5 text-xs font-mono tabular-nums text-right rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                        />
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={ch.max}
                        value={ch.val}
                        aria-label={`${ch.label} slider`}
                        onChange={(e) => ch.update(Number(e.target.value))}
                        className="w-full h-2 rounded-lg appearance-none cursor-pointer border border-slate-200 dark:border-slate-700"
                        style={{ background: ch.grad }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: STANDARD (Classic MS Office 127-Cell Hexagonal Honeycomb + Grayscale Ramp) */}
          {activeTab === 'standard' && (
            <div className="space-y-4">
              <div className="flex flex-col items-center">
                <svg
                  viewBox="0 0 320 296"
                  className="w-full max-w-[320px] h-auto select-none"
                  role="group"
                  aria-label="MS Word Standard Color Honeycomb"
                >
                  {honeycombCells.map((cell) => {
                    const selected = safeHex.toLowerCase() === cell.hex.toLowerCase();
                    return (
                      <polygon
                        key={cell.id}
                        points={cell.points}
                        fill={cell.hex}
                        stroke={selected ? '#1d4ed8' : cell.hex === '#ffffff' ? '#cbd5e1' : 'rgba(15,23,42,0.12)'}
                        strokeWidth={selected ? 2.2 : 0.65}
                        tabIndex={0}
                        role="button"
                        aria-label={cell.label}
                        aria-pressed={selected}
                        onClick={() => setColorFromHex(cell.hex)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setColorFromHex(cell.hex);
                          }
                        }}
                        className="cursor-pointer transition-opacity hover:opacity-85 focus:outline-none"
                      >
                        <title>{cell.label}</title>
                      </polygon>
                    );
                  })}
                </svg>
              </div>

              {/* 17-step Grayscale Ramp */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium">Grayscale & Black / White</span>
                  <span className="font-mono tabular-nums text-[11px]">{safeHex.toUpperCase()}</span>
                </div>
                <div className="grid grid-cols-[repeat(17,minmax(0,1fr))] gap-1">
                  {MS_GRAYSCALE_RAMP.map((g) => {
                    const active = safeHex.toLowerCase() === g.hex;
                    return (
                      <button
                        key={g.hex}
                        type="button"
                        onClick={() => setColorFromHex(g.hex)}
                        title={`${g.label} (${g.hex.toUpperCase()})`}
                        aria-label={`${g.label} ${g.hex}`}
                        aria-pressed={active}
                        className={`h-7 sm:h-6 rounded-[3px] border transition-transform flex items-center justify-center ${
                          active
                            ? 'border-blue-600 ring-2 ring-blue-400 scale-110 z-10'
                            : 'border-slate-300 dark:border-slate-600 hover:scale-105'
                        }`}
                        style={{ backgroundColor: g.hex }}
                      >
                        {active && (
                          <Check
                            size={10}
                            strokeWidth={3}
                            className={isDarkColor(g.hex) ? 'text-white' : 'text-slate-900'}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: HARMONIES, TINTS/SHADES & SAVED PALETTE */}
          {activeTab === 'harmonies' && (
            <div className="space-y-4">
              {/* Tints & Shades Scale */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-200">Tints & Shades</span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">9 steps from base</span>
                </div>
                <div className="grid grid-cols-9 gap-1.5">
                  {tintsAndShades.map((step, idx) => {
                    const active = safeHex.toLowerCase() === step.hex.toLowerCase();
                    return (
                      <button
                        key={`${idx}-${step.hex}`}
                        type="button"
                        onClick={() => setColorFromHex(step.hex)}
                        title={step.label}
                        aria-label={step.label}
                        className={`h-9 sm:h-8 rounded-md border flex items-center justify-center transition-transform ${
                          active
                            ? 'border-blue-600 ring-2 ring-blue-400 scale-105 z-10'
                            : 'border-slate-200 dark:border-slate-700 hover:scale-105'
                        }`}
                        style={{ backgroundColor: step.hex }}
                      >
                        {active && (
                          <Check
                            size={12}
                            strokeWidth={3}
                            className={isDarkColor(step.hex) ? 'text-white' : 'text-slate-900'}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color Harmonies */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                  <Sparkles size={13} className="text-blue-600 dark:text-blue-400" />
                  <span>Color Harmonies</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {harmonies.map((group) => (
                    <div
                      key={group.name}
                      className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5"
                    >
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {group.name}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {group.colors.map((item, cIdx) => {
                          const active = safeHex.toLowerCase() === item.hex.toLowerCase();
                          return (
                            <button
                              key={`${group.name}-${cIdx}`}
                              type="button"
                              onClick={() => setColorFromHex(item.hex)}
                              title={`${item.role}: ${item.hex.toUpperCase()}`}
                              aria-label={`${group.name} ${item.role} ${item.hex}`}
                              className={`flex-1 h-8 rounded-md border flex items-center justify-center transition-transform ${
                                active
                                  ? 'border-blue-600 ring-2 ring-blue-400 scale-[1.03]'
                                  : 'border-slate-200 dark:border-slate-700 hover:scale-[1.03]'
                              }`}
                              style={{ backgroundColor: item.hex }}
                            >
                              <span
                                className={`text-[10px] font-mono tabular-nums ${
                                  isDarkColor(item.hex) ? 'text-white/90' : 'text-slate-900/80'
                                }`}
                              >
                                {item.hex.toUpperCase()}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* My Saved Colors */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                    My Saved Palette
                  </span>
                  <button
                    type="button"
                    onClick={handleSaveToPalette}
                    disabled={!isHexValid}
                    className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                  >
                    <BookmarkPlus size={13} />
                    <span>Save {safeHex.toUpperCase()}</span>
                  </button>
                </div>

                {savedColors.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                    No saved colors yet. Save custom brand or heading colors here for reuse across documents.
                  </p>
                ) : (
                  <div className="grid grid-cols-8 gap-2">
                    {savedColors.map((hex) => {
                      const active = safeHex.toLowerCase() === hex.toLowerCase();
                      return (
                        <div key={hex} className="relative group">
                          <button
                            type="button"
                            onClick={() => setColorFromHex(hex)}
                            title={`Saved color ${hex.toUpperCase()}`}
                            aria-label={`Select saved color ${hex}`}
                            className={`w-full h-9 rounded-lg border flex items-center justify-center transition-transform ${
                              active
                                ? 'border-blue-600 ring-2 ring-blue-400 scale-105'
                                : 'border-slate-300 dark:border-slate-600 hover:scale-105'
                            }`}
                            style={{ backgroundColor: hex }}
                          >
                            {active && (
                              <Check
                                size={12}
                                strokeWidth={3}
                                className={isDarkColor(hex) ? 'text-white' : 'text-slate-900'}
                              />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleRemoveFromPalette(hex, e)}
                            aria-label={`Remove saved color ${hex}`}
                            title="Remove saved color"
                            className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-slate-900 text-white opacity-0 group-hover:opacity-100 focus:opacity-100 flex items-center justify-center transition-opacity shadow-xs"
                          >
                            <Trash2 size={9} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Recent Colors Quick Row */}
              {recentColors.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                    Recently Used
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {recentColors.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setColorFromHex(hex)}
                        title={hex.toUpperCase()}
                        aria-label={`Use recent color ${hex}`}
                        className="w-7 h-7 rounded-md border border-slate-300 dark:border-slate-600 hover:scale-110 transition-transform"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer: New vs Current Preview + WCAG Contrast Readout + Actions */}
        <div className="px-4 sm:px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-2.5 shrink-0 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:pb-3">
          {/* WCAG Contrast & Live Document Sample Strip (Unboxed Typography, Zero-Pill) */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2 min-w-0">
              <Contrast size={13} className="text-slate-400 shrink-0" />
              <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-100">
                {contrastRatio.toFixed(2)}:1
              </span>
              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
              <span
                className={
                  wcagGrade === 'Low'
                    ? 'text-amber-700 dark:text-amber-400 font-medium'
                    : 'text-emerald-700 dark:text-emerald-400 font-medium'
                }
              >
                {wcagGrade === 'Low' ? 'Low Contrast' : `WCAG ${wcagGrade}`}
              </span>
              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setContrastRefDark((prev) => !prev)}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 underline decoration-dotted underline-offset-2"
              >
                vs {contrastRefDark ? 'Dark' : refBgColor === '#ffffff' ? 'White' : refBgColor.toUpperCase()}
              </button>
            </div>

            {contrastRatio < 4.5 && (
              <button
                type="button"
                onClick={() => setColorFromHex(adjustForContrast(safeHex, refBgColor, 4.5))}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                Adjust to AA (4.5:1)
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            {/* Classic MS Word New / Current + Contextual Preview */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex items-center border border-slate-300 dark:border-slate-600 rounded-lg overflow-hidden shrink-0">
                <div className="flex flex-col items-center">
                  <div
                    className="w-10 h-5 flex items-center justify-center text-[9px] font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: effectiveOutputColor,
                      color: isDarkColor(effectiveSolidHex) ? '#ffffff' : '#0f172a',
                    }}
                  >
                    New
                  </div>
                  <div
                    className="w-10 h-5 flex items-center justify-center text-[9px] font-bold uppercase tracking-wider border-t border-slate-300/60 dark:border-slate-600/60"
                    style={{
                      backgroundColor: normalizedCurrentPreview,
                      color: isDarkColor(normalizedCurrentPreview) ? '#ffffff' : '#0f172a',
                    }}
                  >
                    Cur
                  </div>
                </div>
              </div>

              {/* Contextual Document Sample */}
              <div
                className="hidden xs:flex items-center justify-center px-2.5 h-10 rounded-lg border text-xs font-medium shrink-0"
                style={{
                  backgroundColor:
                    variant === 'shading' || variant === 'page'
                      ? effectiveOutputColor
                      : refBgColor,
                  color:
                    variant === 'font'
                      ? effectiveOutputColor
                      : isDarkColor(
                          variant === 'shading' || variant === 'page' ? effectiveSolidHex : refBgColor
                        )
                      ? '#f8fafc'
                      : '#0f172a',
                  borderColor: variant === 'border' ? effectiveOutputColor : '#cbd5e1',
                  borderWidth: variant === 'border' ? '2px' : '1px',
                }}
              >
                {variant === 'border' ? 'Border Sample' : 'Aa Bb Cc'}
              </div>
            </div>

            {/* Footer Action Buttons */}
            <div className="flex items-center gap-2 ml-auto shrink-0">
              <button
                type="button"
                onClick={() => {
                  setHexInput(initialHex);
                  setAlpha(supportsAlpha ? parsedInitial.a : 1);
                }}
                className="px-2.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-lg flex items-center gap-1 transition-colors"
              >
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApply}
                disabled={!isHexValid}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white shadow-xs transition-colors whitespace-nowrap"
              >
                Apply Color
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
