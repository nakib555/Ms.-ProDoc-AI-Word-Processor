import { describe, it, expect } from 'vitest';
import {
  DEVICE_SIZING_PROFILES,
  GLOBAL_SIZING_MULTIPLIERS,
  applyDeviceSizingCssVars,
  getDeviceSizingCssVars,
  resolveDeviceSizing,
} from '../../config/deviceSizing';

describe('Centralized Multi-Device Sizing Control (/config/deviceSizing.ts)', () => {
  it('enlarges mobile typography, touch targets, controls, equations, and table chrome for comfortable mobile use', () => {
    const mobile = resolveDeviceSizing('mobile');
    const tablet = resolveDeviceSizing('tablet');
    const desktop = resolveDeviceSizing('desktop');

    expect(mobile.header.heightPx).toBeGreaterThanOrEqual(48);
    expect(mobile.header.titleTextPx).toBeGreaterThan(desktop.header.titleTextPx);
    expect(mobile.header.actionHitPx).toBeGreaterThan(desktop.header.actionHitPx);
    expect(mobile.tabBar.collapseBtnPx).toBeGreaterThan(desktop.tabBar.collapseBtnPx);
    expect(mobile.ribbon.buttonTextPx).toBeGreaterThanOrEqual(12);
    expect(mobile.ribbon.buttonIconPx).toBeGreaterThanOrEqual(20);
    expect(mobile.statusBar.minHeightPx).toBeGreaterThanOrEqual(40);
    expect(mobile.statusBar.touchTargetPx).toBeGreaterThan(desktop.statusBar.touchTargetPx);
    expect(mobile.statusBar.iconPx).toBeGreaterThan(desktop.statusBar.iconPx);
    expect(mobile.floatingBars.selectionBtnPx).toBeGreaterThan(desktop.floatingBars.selectionBtnPx);
    expect(mobile.floatingBars.tableBtnTextPx).toBeGreaterThan(desktop.floatingBars.tableBtnTextPx);
    expect(mobile.controls.selectMdHeightPx).toBeGreaterThan(desktop.controls.selectMdHeightPx);
    expect(mobile.controls.selectTextPx).toBeGreaterThan(desktop.controls.selectTextPx);
    expect(mobile.controls.toggleMdTrackWPx).toBeGreaterThan(desktop.controls.toggleMdTrackWPx);
    expect(mobile.equation.inlineFontScale).toBeGreaterThan(desktop.equation.inlineFontScale);
    expect(mobile.equation.handleMinHitPx).toBeGreaterThan(desktop.equation.handleMinHitPx);
    expect(mobile.table.cellPadXPx).toBeGreaterThan(desktop.table.cellPadXPx);
    expect(mobile.table.resizeHitPx).toBeGreaterThan(desktop.table.resizeHitPx);

    expect(tablet.header.heightPx).toBeGreaterThanOrEqual(desktop.header.heightPx);
    expect(GLOBAL_SIZING_MULTIPLIERS.overall).toBe(1);
    expect(DEVICE_SIZING_PROFILES.mobile).toBeTruthy();
  });

  it('scales ALL devices together when global multipliers are changed', () => {
    const baseMobile = resolveDeviceSizing('mobile');
    const baseDesktop = resolveDeviceSizing('desktop');

    const scaledMobile = resolveDeviceSizing('mobile', { overall: 1.25, text: 1.1 });
    const scaledDesktop = resolveDeviceSizing('desktop', { overall: 1.25, text: 1.1 });

    expect(scaledMobile.header.heightPx).toBeGreaterThan(baseMobile.header.heightPx);
    expect(scaledDesktop.header.heightPx).toBeGreaterThan(baseDesktop.header.heightPx);
    expect(scaledMobile.statusBar.textPx).toBeGreaterThan(baseMobile.statusBar.textPx);
    expect(scaledDesktop.statusBar.textPx).toBeGreaterThan(baseDesktop.statusBar.textPx);
  });

  it('supports independent per-device overrides without mutating sibling device profiles', () => {
    const baseDesktop = resolveDeviceSizing('desktop');
    const customMobile = resolveDeviceSizing('mobile', {}, {
      mobile: {
        header: { ...DEVICE_SIZING_PROFILES.mobile.header, heightPx: 62 },
      },
    });
    const untouchedDesktop = resolveDeviceSizing('desktop', {}, {
      mobile: {
        header: { ...DEVICE_SIZING_PROFILES.mobile.header, heightPx: 62 },
      },
    });

    expect(customMobile.header.heightPx).toBe(62);
    expect(untouchedDesktop.header.heightPx).toBe(baseDesktop.header.heightPx);
  });

  it('injects complete --ds-* CSS variables and data-device-type onto target element', () => {
    const root = document.createElement('div');
    const vars = applyDeviceSizingCssVars('mobile', root);

    expect(root.dataset.deviceType).toBe('mobile');
    expect(root.style.getPropertyValue('--ds-header-height')).toBe(vars['--ds-header-height']);
    expect(root.style.getPropertyValue('--ds-eq-inline-scale')).toBe(vars['--ds-eq-inline-scale']);
    expect(root.style.getPropertyValue('--ds-status-bar-text')).toBe(vars['--ds-status-bar-text']);
    expect(getDeviceSizingCssVars('desktop')['--ds-device']).toBe('desktop');
  });
});
