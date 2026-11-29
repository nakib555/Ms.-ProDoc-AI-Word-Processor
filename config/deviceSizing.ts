import type { DeviceType } from '../hooks/useResponsive';

/**
 * ============================================================================
 * CENTRALIZED MULTI-DEVICE SIZING & LAYOUT CONTROL
 * ============================================================================
 * Edit values in this file to control layout dimensions, typography sizes,
 * icon sizes, spacing, touch targets, controls, equations, and table chrome
 * BOTH:
 *   1) TOGETHER across ALL devices via `GLOBAL_SIZING_MULTIPLIERS`
 *   2) SEPARATELY per device (`mobile`, `tablet`, `desktop`) via `DEVICE_SIZING_PROFILES`
 *
 * Every runtime UI shell component reads CSS variables (`--ds-*`) injected
 * automatically from this file as well as `resolveDeviceSizing(deviceType)`.
 */

export interface GlobalSizingMultipliers {
  /** Master multiplier applied across every dimension, font, icon, and gap on ALL devices. */
  overall: number;
  /** Scales header/tabBar/ribbon/statusBar/control heights & widths across ALL devices. */
  layout: number;
  /** Scales typography font sizes across ALL devices. */
  text: number;
  /** Scales SVG icon sizes across ALL devices. */
  icon: number;
  /** Scales horizontal & vertical padding/gaps across ALL devices. */
  spacing: number;
  /** Scales border radii across ALL devices. */
  radius: number;
}

/**
 * Adjust these multipliers to scale ALL devices (`mobile`, `tablet`, `desktop`) together.
 */
export const GLOBAL_SIZING_MULTIPLIERS: GlobalSizingMultipliers = {
  overall: 1.0,
  layout: 1.0,
  text: 1.0,
  icon: 1.0,
  spacing: 1.0,
  radius: 1.0,
};

export interface DeviceSizingProfile {
  header: {
    heightPx: number;
    paddingXPx: number;
    gapPx: number;
    logoSizePx: number;
    logoTextPx: number;
    titleTextPx: number;
    brandTextPx: number;
    statusTextPx: number;
    iconPx: number;
    avatarSizePx: number;
    avatarTextPx: number;
    actionHitPx: number;
  };
  tabBar: {
    paddingXPx: number;
    paddingYPx: number;
    gapPx: number;
    tabPaddingXPx: number;
    tabPaddingYPx: number;
    tabTextPx: number;
    tabIconPx: number;
    collapseBtnPx: number;
    collapseIconPx: number;
    scrollArrowIconPx: number;
  };
  ribbon: {
    minHeightPx: number;
    panelPaddingXPx: number;
    panelPaddingYPx: number;
    sectionMinHeightPx: number;
    sectionPaddingXPx: number;
    sectionGapPx: number;
    buttonMinWidthPx: number;
    buttonHeightPx: number;
    buttonPaddingXPx: number;
    buttonPaddingYPx: number;
    buttonIconBoxPadPx: number;
    buttonIconPx: number;
    buttonTextPx: number;
    buttonArrowPx: number;
  };
  statusBar: {
    minHeightPx: number;
    paddingXPx: number;
    gapPx: number;
    textPx: number;
    compactTextPx: number;
    iconPx: number;
    touchTargetPx: number;
    zoomWidthPx: number;
  };
  floatingBars: {
    selectionBtnPx: number;
    selectionIconPx: number;
    selectionBarGapPx: number;
    selectionBarPadXPx: number;
    selectionBarPadYPx: number;
    tableBarGapPx: number;
    tableBarPadXPx: number;
    tableBarPadYPx: number;
    tableBtnPadXPx: number;
    tableBtnPadYPx: number;
    tableBtnTextPx: number;
    tableBtnIconPx: number;
  };
  controls: {
    selectXsHeightPx: number;
    selectSmHeightPx: number;
    selectMdHeightPx: number;
    selectTextPx: number;
    selectOptionTextPx: number;
    selectOptionPadYPx: number;
    selectIconPx: number;
    toggleSmTrackWPx: number;
    toggleSmTrackHPx: number;
    toggleSmThumbPx: number;
    toggleMdTrackWPx: number;
    toggleMdTrackHPx: number;
    toggleMdThumbPx: number;
    toggleLabelTextPx: number;
    toggleDescTextPx: number;
  };
  equation: {
    inlineFontScale: number;
    blockFontScale: number;
    minWidthPx: number;
    minHeightPx: number;
    wrapperPadYPx: number;
    wrapperPadXPx: number;
    blockPadYPx: number;
    blockPadXPx: number;
    handleFontPx: number;
    handleMinHitPx: number;
    dropdownFontPx: number;
    dropdownMinHitPx: number;
    kbdBtnMinHitPx: number;
    kbdBtnIconPx: number;
  };
  table: {
    cellPadYPx: number;
    cellPadXPx: number;
    resizeHitPx: number;
  };
}

/**
 * Separate per-device sizing baselines (`mobile`, `tablet`, `desktop`).
 * Mobile sizes are tuned noticeably larger for crisp readability and comfortable
 * touch ergonomics on phones without horizontal overflow.
 */
export const DEVICE_SIZING_PROFILES: Record<DeviceType, DeviceSizingProfile> = {
  mobile: {
    header: {
      heightPx: 48,
      paddingXPx: 12,
      gapPx: 10,
      logoSizePx: 30,
      logoTextPx: 16,
      titleTextPx: 15,
      brandTextPx: 14,
      statusTextPx: 11,
      iconPx: 20,
      avatarSizePx: 30,
      avatarTextPx: 12,
      actionHitPx: 36,
    },
    tabBar: {
      paddingXPx: 8,
      paddingYPx: 6,
      gapPx: 6,
      tabPaddingXPx: 12,
      tabPaddingYPx: 6,
      tabTextPx: 13,
      tabIconPx: 16,
      collapseBtnPx: 34,
      collapseIconPx: 18,
      scrollArrowIconPx: 16,
    },
    ribbon: {
      minHeightPx: 100,
      panelPaddingXPx: 10,
      panelPaddingYPx: 6,
      sectionMinHeightPx: 86,
      sectionPaddingXPx: 10,
      sectionGapPx: 6,
      buttonMinWidthPx: 64,
      buttonHeightPx: 78,
      buttonPaddingXPx: 8,
      buttonPaddingYPx: 6,
      buttonIconBoxPadPx: 5,
      buttonIconPx: 21,
      buttonTextPx: 12,
      buttonArrowPx: 12,
    },
    statusBar: {
      minHeightPx: 40,
      paddingXPx: 10,
      gapPx: 8,
      textPx: 13,
      compactTextPx: 12,
      iconPx: 17,
      touchTargetPx: 34,
      zoomWidthPx: 54,
    },
    floatingBars: {
      selectionBtnPx: 40,
      selectionIconPx: 19,
      selectionBarGapPx: 6,
      selectionBarPadXPx: 10,
      selectionBarPadYPx: 8,
      tableBarGapPx: 6,
      tableBarPadXPx: 10,
      tableBarPadYPx: 8,
      tableBtnPadXPx: 12,
      tableBtnPadYPx: 8,
      tableBtnTextPx: 13,
      tableBtnIconPx: 16,
    },
    controls: {
      selectXsHeightPx: 34,
      selectSmHeightPx: 38,
      selectMdHeightPx: 42,
      selectTextPx: 14,
      selectOptionTextPx: 14,
      selectOptionPadYPx: 10,
      selectIconPx: 16,
      toggleSmTrackWPx: 40,
      toggleSmTrackHPx: 22,
      toggleSmThumbPx: 18,
      toggleMdTrackWPx: 46,
      toggleMdTrackHPx: 26,
      toggleMdThumbPx: 22,
      toggleLabelTextPx: 14,
      toggleDescTextPx: 12,
    },
    equation: {
      inlineFontScale: 1.12,
      blockFontScale: 1.2,
      minWidthPx: 44,
      minHeightPx: 36,
      wrapperPadYPx: 6,
      wrapperPadXPx: 8,
      blockPadYPx: 14,
      blockPadXPx: 16,
      handleFontPx: 14,
      handleMinHitPx: 28,
      dropdownFontPx: 13,
      dropdownMinHitPx: 28,
      kbdBtnMinHitPx: 28,
      kbdBtnIconPx: 15,
    },
    table: {
      cellPadYPx: 6,
      cellPadXPx: 8,
      resizeHitPx: 22,
    },
  },
  tablet: {
    header: {
      heightPx: 48,
      paddingXPx: 16,
      gapPx: 14,
      logoSizePx: 30,
      logoTextPx: 17,
      titleTextPx: 14,
      brandTextPx: 14,
      statusTextPx: 11,
      iconPx: 20,
      avatarSizePx: 30,
      avatarTextPx: 12,
      actionHitPx: 36,
    },
    tabBar: {
      paddingXPx: 10,
      paddingYPx: 6,
      gapPx: 6,
      tabPaddingXPx: 13,
      tabPaddingYPx: 6,
      tabTextPx: 13,
      tabIconPx: 16,
      collapseBtnPx: 30,
      collapseIconPx: 17,
      scrollArrowIconPx: 15,
    },
    ribbon: {
      minHeightPx: 104,
      panelPaddingXPx: 12,
      panelPaddingYPx: 6,
      sectionMinHeightPx: 88,
      sectionPaddingXPx: 11,
      sectionGapPx: 7,
      buttonMinWidthPx: 64,
      buttonHeightPx: 78,
      buttonPaddingXPx: 8,
      buttonPaddingYPx: 6,
      buttonIconBoxPadPx: 5,
      buttonIconPx: 21,
      buttonTextPx: 12,
      buttonArrowPx: 12,
    },
    statusBar: {
      minHeightPx: 38,
      paddingXPx: 14,
      gapPx: 12,
      textPx: 12.5,
      compactTextPx: 12,
      iconPx: 16,
      touchTargetPx: 32,
      zoomWidthPx: 76,
    },
    floatingBars: {
      selectionBtnPx: 38,
      selectionIconPx: 18,
      selectionBarGapPx: 8,
      selectionBarPadXPx: 12,
      selectionBarPadYPx: 8,
      tableBarGapPx: 6,
      tableBarPadXPx: 10,
      tableBarPadYPx: 7,
      tableBtnPadXPx: 11,
      tableBtnPadYPx: 7,
      tableBtnTextPx: 12.5,
      tableBtnIconPx: 15,
    },
    controls: {
      selectXsHeightPx: 30,
      selectSmHeightPx: 34,
      selectMdHeightPx: 38,
      selectTextPx: 13,
      selectOptionTextPx: 13,
      selectOptionPadYPx: 8,
      selectIconPx: 14,
      toggleSmTrackWPx: 36,
      toggleSmTrackHPx: 20,
      toggleSmThumbPx: 16,
      toggleMdTrackWPx: 42,
      toggleMdTrackHPx: 22,
      toggleMdThumbPx: 18,
      toggleLabelTextPx: 13,
      toggleDescTextPx: 11,
    },
    equation: {
      inlineFontScale: 1.05,
      blockFontScale: 1.12,
      minWidthPx: 32,
      minHeightPx: 30,
      wrapperPadYPx: 5,
      wrapperPadXPx: 7,
      blockPadYPx: 12,
      blockPadXPx: 14,
      handleFontPx: 12,
      handleMinHitPx: 22,
      dropdownFontPx: 11,
      dropdownMinHitPx: 22,
      kbdBtnMinHitPx: 24,
      kbdBtnIconPx: 14,
    },
    table: {
      cellPadYPx: 4,
      cellPadXPx: 6,
      resizeHitPx: 16,
    },
  },
  desktop: {
    header: {
      heightPx: 48,
      paddingXPx: 16,
      gapPx: 16,
      logoSizePx: 32,
      logoTextPx: 18,
      titleTextPx: 14,
      brandTextPx: 14,
      statusTextPx: 10,
      iconPx: 20,
      avatarSizePx: 32,
      avatarTextPx: 12,
      actionHitPx: 34,
    },
    tabBar: {
      paddingXPx: 8,
      paddingYPx: 6,
      gapPx: 6,
      tabPaddingXPx: 14,
      tabPaddingYPx: 6,
      tabTextPx: 13.5,
      tabIconPx: 16,
      collapseBtnPx: 28,
      collapseIconPx: 16,
      scrollArrowIconPx: 14,
    },
    ribbon: {
      minHeightPx: 112,
      panelPaddingXPx: 16,
      panelPaddingYPx: 6,
      sectionMinHeightPx: 92,
      sectionPaddingXPx: 12,
      sectionGapPx: 8,
      buttonMinWidthPx: 70,
      buttonHeightPx: 82,
      buttonPaddingXPx: 10,
      buttonPaddingYPx: 6,
      buttonIconBoxPadPx: 6,
      buttonIconPx: 22,
      buttonTextPx: 12,
      buttonArrowPx: 11,
    },
    statusBar: {
      minHeightPx: 40,
      paddingXPx: 16,
      gapPx: 16,
      textPx: 13,
      compactTextPx: 12,
      iconPx: 16,
      touchTargetPx: 28,
      zoomWidthPx: 96,
    },
    floatingBars: {
      selectionBtnPx: 36,
      selectionIconPx: 16,
      selectionBarGapPx: 8,
      selectionBarPadXPx: 12,
      selectionBarPadYPx: 8,
      tableBarGapPx: 4,
      tableBarPadXPx: 8,
      tableBarPadYPx: 6,
      tableBtnPadXPx: 10,
      tableBtnPadYPx: 6,
      tableBtnTextPx: 12,
      tableBtnIconPx: 13,
    },
    controls: {
      selectXsHeightPx: 28,
      selectSmHeightPx: 32,
      selectMdHeightPx: 36,
      selectTextPx: 13,
      selectOptionTextPx: 12.5,
      selectOptionPadYPx: 6,
      selectIconPx: 13,
      toggleSmTrackWPx: 32,
      toggleSmTrackHPx: 18,
      toggleSmThumbPx: 14,
      toggleMdTrackWPx: 40,
      toggleMdTrackHPx: 20,
      toggleMdThumbPx: 16,
      toggleLabelTextPx: 12.5,
      toggleDescTextPx: 10.5,
    },
    equation: {
      inlineFontScale: 1.0,
      blockFontScale: 1.08,
      minWidthPx: 26,
      minHeightPx: 26,
      wrapperPadYPx: 4,
      wrapperPadXPx: 6,
      blockPadYPx: 12,
      blockPadXPx: 14,
      handleFontPx: 11,
      handleMinHitPx: 18,
      dropdownFontPx: 10,
      dropdownMinHitPx: 18,
      kbdBtnMinHitPx: 20,
      kbdBtnIconPx: 13,
    },
    table: {
      cellPadYPx: 3,
      cellPadXPx: 5,
      resizeHitPx: 14,
    },
  },
};

const round2 = (v: number): number => Math.round(v * 100) / 100;

export function resolveDeviceSizing(
  deviceType: DeviceType,
  multipliers: Partial<GlobalSizingMultipliers> = {},
  customOverrides?: Partial<Record<DeviceType, Partial<DeviceSizingProfile>>>
): DeviceSizingProfile {
  const m: GlobalSizingMultipliers = {
    ...GLOBAL_SIZING_MULTIPLIERS,
    ...multipliers,
  };
  const base = DEVICE_SIZING_PROFILES[deviceType];
  const ov = customOverrides?.[deviceType];

  const L = (v: number) => round2(v * m.overall * m.layout);
  const T = (v: number) => round2(v * m.overall * m.text);
  const I = (v: number) => round2(v * m.overall * m.icon);
  const S = (v: number) => round2(v * m.overall * m.spacing);

  const header = { ...base.header, ...ov?.header };
  const tabBar = { ...base.tabBar, ...ov?.tabBar };
  const ribbon = { ...base.ribbon, ...ov?.ribbon };
  const statusBar = { ...base.statusBar, ...ov?.statusBar };
  const floatingBars = { ...base.floatingBars, ...ov?.floatingBars };
  const controls = { ...base.controls, ...ov?.controls };
  const equation = { ...base.equation, ...ov?.equation };
  const table = { ...base.table, ...ov?.table };

  return {
    header: {
      heightPx: L(header.heightPx),
      paddingXPx: S(header.paddingXPx),
      gapPx: S(header.gapPx),
      logoSizePx: L(header.logoSizePx),
      logoTextPx: T(header.logoTextPx),
      titleTextPx: T(header.titleTextPx),
      brandTextPx: T(header.brandTextPx),
      statusTextPx: T(header.statusTextPx),
      iconPx: I(header.iconPx),
      avatarSizePx: L(header.avatarSizePx),
      avatarTextPx: T(header.avatarTextPx),
      actionHitPx: L(header.actionHitPx),
    },
    tabBar: {
      paddingXPx: S(tabBar.paddingXPx),
      paddingYPx: S(tabBar.paddingYPx),
      gapPx: S(tabBar.gapPx),
      tabPaddingXPx: S(tabBar.tabPaddingXPx),
      tabPaddingYPx: S(tabBar.tabPaddingYPx),
      tabTextPx: T(tabBar.tabTextPx),
      tabIconPx: I(tabBar.tabIconPx),
      collapseBtnPx: L(tabBar.collapseBtnPx),
      collapseIconPx: I(tabBar.collapseIconPx),
      scrollArrowIconPx: I(tabBar.scrollArrowIconPx),
    },
    ribbon: {
      minHeightPx: L(ribbon.minHeightPx),
      panelPaddingXPx: S(ribbon.panelPaddingXPx),
      panelPaddingYPx: S(ribbon.panelPaddingYPx),
      sectionMinHeightPx: L(ribbon.sectionMinHeightPx),
      sectionPaddingXPx: S(ribbon.sectionPaddingXPx),
      sectionGapPx: S(ribbon.sectionGapPx),
      buttonMinWidthPx: L(ribbon.buttonMinWidthPx),
      buttonHeightPx: L(ribbon.buttonHeightPx),
      buttonPaddingXPx: S(ribbon.buttonPaddingXPx),
      buttonPaddingYPx: S(ribbon.buttonPaddingYPx),
      buttonIconBoxPadPx: S(ribbon.buttonIconBoxPadPx),
      buttonIconPx: I(ribbon.buttonIconPx),
      buttonTextPx: T(ribbon.buttonTextPx),
      buttonArrowPx: I(ribbon.buttonArrowPx),
    },
    statusBar: {
      minHeightPx: L(statusBar.minHeightPx),
      paddingXPx: S(statusBar.paddingXPx),
      gapPx: S(statusBar.gapPx),
      textPx: T(statusBar.textPx),
      compactTextPx: T(statusBar.compactTextPx),
      iconPx: I(statusBar.iconPx),
      touchTargetPx: L(statusBar.touchTargetPx),
      zoomWidthPx: L(statusBar.zoomWidthPx),
    },
    floatingBars: {
      selectionBtnPx: L(floatingBars.selectionBtnPx),
      selectionIconPx: I(floatingBars.selectionIconPx),
      selectionBarGapPx: S(floatingBars.selectionBarGapPx),
      selectionBarPadXPx: S(floatingBars.selectionBarPadXPx),
      selectionBarPadYPx: S(floatingBars.selectionBarPadYPx),
      tableBarGapPx: S(floatingBars.tableBarGapPx),
      tableBarPadXPx: S(floatingBars.tableBarPadXPx),
      tableBarPadYPx: S(floatingBars.tableBarPadYPx),
      tableBtnPadXPx: S(floatingBars.tableBtnPadXPx),
      tableBtnPadYPx: S(floatingBars.tableBtnPadYPx),
      tableBtnTextPx: T(floatingBars.tableBtnTextPx),
      tableBtnIconPx: I(floatingBars.tableBtnIconPx),
    },
    controls: {
      selectXsHeightPx: L(controls.selectXsHeightPx),
      selectSmHeightPx: L(controls.selectSmHeightPx),
      selectMdHeightPx: L(controls.selectMdHeightPx),
      selectTextPx: T(controls.selectTextPx),
      selectOptionTextPx: T(controls.selectOptionTextPx),
      selectOptionPadYPx: S(controls.selectOptionPadYPx),
      selectIconPx: I(controls.selectIconPx),
      toggleSmTrackWPx: L(controls.toggleSmTrackWPx),
      toggleSmTrackHPx: L(controls.toggleSmTrackHPx),
      toggleSmThumbPx: L(controls.toggleSmThumbPx),
      toggleMdTrackWPx: L(controls.toggleMdTrackWPx),
      toggleMdTrackHPx: L(controls.toggleMdTrackHPx),
      toggleMdThumbPx: L(controls.toggleMdThumbPx),
      toggleLabelTextPx: T(controls.toggleLabelTextPx),
      toggleDescTextPx: T(controls.toggleDescTextPx),
    },
    equation: {
      inlineFontScale: round2(equation.inlineFontScale * m.overall * m.text),
      blockFontScale: round2(equation.blockFontScale * m.overall * m.text),
      minWidthPx: L(equation.minWidthPx),
      minHeightPx: L(equation.minHeightPx),
      wrapperPadYPx: S(equation.wrapperPadYPx),
      wrapperPadXPx: S(equation.wrapperPadXPx),
      blockPadYPx: S(equation.blockPadYPx),
      blockPadXPx: S(equation.blockPadXPx),
      handleFontPx: T(equation.handleFontPx),
      handleMinHitPx: L(equation.handleMinHitPx),
      dropdownFontPx: T(equation.dropdownFontPx),
      dropdownMinHitPx: L(equation.dropdownMinHitPx),
      kbdBtnMinHitPx: L(equation.kbdBtnMinHitPx),
      kbdBtnIconPx: I(equation.kbdBtnIconPx),
    },
    table: {
      cellPadYPx: S(table.cellPadYPx),
      cellPadXPx: S(table.cellPadXPx),
      resizeHitPx: L(table.resizeHitPx),
    },
  };
}

export function getDeviceSizingCssVars(
  deviceType: DeviceType,
  multipliers: Partial<GlobalSizingMultipliers> = {},
  customOverrides?: Partial<Record<DeviceType, Partial<DeviceSizingProfile>>>
): Record<string, string> {
  const s = resolveDeviceSizing(deviceType, multipliers, customOverrides);
  const toggleSmOffset = Math.max(2, round2((s.controls.toggleSmTrackHPx - s.controls.toggleSmThumbPx) / 2));
  const toggleSmCheckedX = round2(s.controls.toggleSmTrackWPx - s.controls.toggleSmThumbPx - toggleSmOffset);
  const toggleMdOffset = Math.max(2, round2((s.controls.toggleMdTrackHPx - s.controls.toggleMdThumbPx) / 2));
  const toggleMdCheckedX = round2(s.controls.toggleMdTrackWPx - s.controls.toggleMdThumbPx - toggleMdOffset);

  return {
    '--ds-device': deviceType,
    '--ds-header-height': `${s.header.heightPx}px`,
    '--ds-header-px': `${s.header.paddingXPx}px`,
    '--ds-header-gap': `${s.header.gapPx}px`,
    '--ds-header-logo-size': `${s.header.logoSizePx}px`,
    '--ds-header-logo-text': `${s.header.logoTextPx}px`,
    '--ds-header-title-text': `${s.header.titleTextPx}px`,
    '--ds-header-brand-text': `${s.header.brandTextPx}px`,
    '--ds-header-status-text': `${s.header.statusTextPx}px`,
    '--ds-header-icon-size': `${s.header.iconPx}px`,
    '--ds-header-avatar-size': `${s.header.avatarSizePx}px`,
    '--ds-header-avatar-text': `${s.header.avatarTextPx}px`,
    '--ds-header-action-hit': `${s.header.actionHitPx}px`,

    '--ds-tabbar-px': `${s.tabBar.paddingXPx}px`,
    '--ds-tabbar-py': `${s.tabBar.paddingYPx}px`,
    '--ds-tabbar-gap': `${s.tabBar.gapPx}px`,
    '--ds-tab-px': `${s.tabBar.tabPaddingXPx}px`,
    '--ds-tab-py': `${s.tabBar.tabPaddingYPx}px`,
    '--ds-tab-text': `${s.tabBar.tabTextPx}px`,
    '--ds-tab-icon': `${s.tabBar.tabIconPx}px`,
    '--ds-tab-collapse-size': `${s.tabBar.collapseBtnPx}px`,
    '--ds-tab-collapse-icon': `${s.tabBar.collapseIconPx}px`,
    '--ds-tab-arrow-icon': `${s.tabBar.scrollArrowIconPx}px`,

    '--ds-ribbon-min-height': `${s.ribbon.minHeightPx}px`,
    '--ds-ribbon-panel-px': `${s.ribbon.panelPaddingXPx}px`,
    '--ds-ribbon-panel-py': `${s.ribbon.panelPaddingYPx}px`,
    '--ds-ribbon-section-min-height': `${s.ribbon.sectionMinHeightPx}px`,
    '--ds-ribbon-section-px': `${s.ribbon.sectionPaddingXPx}px`,
    '--ds-ribbon-section-gap': `${s.ribbon.sectionGapPx}px`,
    '--ds-ribbon-btn-min-w': `${s.ribbon.buttonMinWidthPx}px`,
    '--ds-ribbon-btn-h': `${s.ribbon.buttonHeightPx}px`,
    '--ds-ribbon-btn-px': `${s.ribbon.buttonPaddingXPx}px`,
    '--ds-ribbon-btn-py': `${s.ribbon.buttonPaddingYPx}px`,
    '--ds-ribbon-btn-icon-pad': `${s.ribbon.buttonIconBoxPadPx}px`,
    '--ds-ribbon-btn-icon': `${s.ribbon.buttonIconPx}px`,
    '--ds-ribbon-btn-text': `${s.ribbon.buttonTextPx}px`,
    '--ds-ribbon-btn-arrow': `${s.ribbon.buttonArrowPx}px`,

    '--ds-status-bar-height': `${s.statusBar.minHeightPx}px`,
    '--ds-status-bar-px': `${s.statusBar.paddingXPx}px`,
    '--ds-status-bar-gap': `${s.statusBar.gapPx}px`,
    '--ds-status-bar-text': `${s.statusBar.textPx}px`,
    '--ds-status-bar-compact-text': `${s.statusBar.compactTextPx}px`,
    '--ds-status-bar-icon': `${s.statusBar.iconPx}px`,
    '--ds-status-bar-touch': `${s.statusBar.touchTargetPx}px`,
    '--ds-status-bar-zoom-w': `${s.statusBar.zoomWidthPx}px`,

    '--ds-selection-btn-size': `${s.floatingBars.selectionBtnPx}px`,
    '--ds-selection-icon-size': `${s.floatingBars.selectionIconPx}px`,
    '--ds-selection-bar-gap': `${s.floatingBars.selectionBarGapPx}px`,
    '--ds-selection-bar-px': `${s.floatingBars.selectionBarPadXPx}px`,
    '--ds-selection-bar-py': `${s.floatingBars.selectionBarPadYPx}px`,
    '--ds-table-bar-gap': `${s.floatingBars.tableBarGapPx}px`,
    '--ds-table-bar-px': `${s.floatingBars.tableBarPadXPx}px`,
    '--ds-table-bar-py': `${s.floatingBars.tableBarPadYPx}px`,
    '--ds-table-btn-px': `${s.floatingBars.tableBtnPadXPx}px`,
    '--ds-table-btn-py': `${s.floatingBars.tableBtnPadYPx}px`,
    '--ds-table-btn-text': `${s.floatingBars.tableBtnTextPx}px`,
    '--ds-table-btn-icon': `${s.floatingBars.tableBtnIconPx}px`,

    '--ds-select-xs-h': `${s.controls.selectXsHeightPx}px`,
    '--ds-select-sm-h': `${s.controls.selectSmHeightPx}px`,
    '--ds-select-md-h': `${s.controls.selectMdHeightPx}px`,
    '--ds-select-text': `${s.controls.selectTextPx}px`,
    '--ds-select-option-text': `${s.controls.selectOptionTextPx}px`,
    '--ds-select-option-py': `${s.controls.selectOptionPadYPx}px`,
    '--ds-select-icon': `${s.controls.selectIconPx}px`,
    '--ds-toggle-sm-w': `${s.controls.toggleSmTrackWPx}px`,
    '--ds-toggle-sm-h': `${s.controls.toggleSmTrackHPx}px`,
    '--ds-toggle-sm-thumb': `${s.controls.toggleSmThumbPx}px`,
    '--ds-toggle-sm-x-off': `${toggleSmOffset}px`,
    '--ds-toggle-sm-x-on': `${toggleSmCheckedX}px`,
    '--ds-toggle-md-w': `${s.controls.toggleMdTrackWPx}px`,
    '--ds-toggle-md-h': `${s.controls.toggleMdTrackHPx}px`,
    '--ds-toggle-md-thumb': `${s.controls.toggleMdThumbPx}px`,
    '--ds-toggle-md-x-off': `${toggleMdOffset}px`,
    '--ds-toggle-md-x-on': `${toggleMdCheckedX}px`,
    '--ds-toggle-label-text': `${s.controls.toggleLabelTextPx}px`,
    '--ds-toggle-desc-text': `${s.controls.toggleDescTextPx}px`,

    '--ds-eq-inline-scale': `${s.equation.inlineFontScale}em`,
    '--ds-eq-block-scale': `${s.equation.blockFontScale}em`,
    '--ds-eq-min-w': `${s.equation.minWidthPx}px`,
    '--ds-eq-min-h': `${s.equation.minHeightPx}px`,
    '--ds-eq-pad-y': `${s.equation.wrapperPadYPx}px`,
    '--ds-eq-pad-x': `${s.equation.wrapperPadXPx}px`,
    '--ds-eq-block-pad-y': `${s.equation.blockPadYPx}px`,
    '--ds-eq-block-pad-x': `${s.equation.blockPadXPx}px`,
    '--ds-eq-handle-font': `${s.equation.handleFontPx}px`,
    '--ds-eq-handle-hit': `${s.equation.handleMinHitPx}px`,
    '--ds-eq-dropdown-font': `${s.equation.dropdownFontPx}px`,
    '--ds-eq-dropdown-hit': `${s.equation.dropdownMinHitPx}px`,
    '--ds-eq-kbd-hit': `${s.equation.kbdBtnMinHitPx}px`,
    '--ds-eq-kbd-icon': `${s.equation.kbdBtnIconPx}px`,

    '--ds-table-cell-py': `${s.table.cellPadYPx}px`,
    '--ds-table-cell-px': `${s.table.cellPadXPx}px`,
    '--ds-table-resize-hit': `${s.table.resizeHitPx}px`,
  };
}

export function applyDeviceSizingCssVars(
  deviceType: DeviceType,
  targetEl?: HTMLElement | null
): Record<string, string> {
  const vars = getDeviceSizingCssVars(deviceType);
  const el = targetEl ?? (typeof document !== 'undefined' ? document.documentElement : null);
  if (el) {
    el.dataset.deviceType = deviceType;
    Object.entries(vars).forEach(([key, value]) => {
      if (key === '--ds-device') return;
      el.style.setProperty(key, value);
    });
  }
  return vars;
}
