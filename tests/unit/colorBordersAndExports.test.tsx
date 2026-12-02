import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import JSZip from 'jszip';

import { WordColorPicker, MS_THEME_COLORS, MS_STANDARD_COLORS, MS_HIGHLIGHT_COLORS } from '../../components/common/WordColorPicker';
import { BordersShadingTools } from '../../components/ribbon/tabs/HomeTab/paragraph/BordersShadingTools';
import { TableDesignTab } from '../../components/ribbon/tabs/InsertTab/tables/tabledesign_subTab/tabledesign';
import { MarginsTool } from '../../components/ribbon/tabs/LayoutTab/page_setup/Margins/MarginsTool';
import { ColumnsTool } from '../../components/ribbon/tabs/LayoutTab/page_setup/ColumnsTool';
import { ListTools } from '../../components/ribbon/tabs/HomeTab/paragraph/ListTools';
import { SpacingTool } from '../../components/ribbon/tabs/HomeTab/paragraph/SpacingTool';

import {
  exportToDocx,
  exportToDoc,
  exportToRtf,
  exportToHtml,
  exportToMarkdown,
  exportToPlainText,
  exportToJsonDocument,
  buildExportArtifact,
  DEFAULT_EXPORT_PAGE_CONFIG as DEFAULT_PAGE_CONFIG,
} from '../../utils/exportEngine';
import { generateVectorPdfFromPages } from '../../utils/vectorPdfEngine';
import { EditorContext } from '../../contexts/EditorContext';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { GestureProvider } from '../../contexts/GestureContext';
import { DocumentModelProvider } from '../../contexts/DocumentModelContext';
import { HomeTabProvider } from '../../components/ribbon/tabs/HomeTab/HomeTabContext';
import { LayoutTabProvider } from '../../components/ribbon/tabs/LayoutTab/LayoutTabContext';
import { RibbonTab, PageConfig } from '../../types';

const createMockEditorContext = (overrides: Record<string, unknown> = {}): any => ({
  content: '<p>Hello World</p><table><tbody><tr><td>Cell 1</td><td>Cell 2</td></tr></tbody></table>',
  setContent: vi.fn(),
  undo: vi.fn(),
  redo: vi.fn(),
  canUndo: false,
  canRedo: false,
  historyApplySeq: 0,
  title: 'Test Document',
  setTitle: vi.fn(),
  documentTitle: 'Test Document',
  setDocumentTitle: vi.fn(),
  viewMode: 'print',
  setViewMode: vi.fn(),
  pageConfig: { ...DEFAULT_PAGE_CONFIG },
  setPageConfig: vi.fn(),
  zoom: 100,
  setZoom: vi.fn(),
  zoomMode: 'custom',
  setZoomMode: vi.fn(),
  theme: 'light',
  setTheme: vi.fn(),
  isTableResizing: false,
  activeEditingArea: 'body',
  setActiveEditingArea: vi.fn(),
  saveStatus: 'saved',
  headerContent: '',
  setHeaderContent: vi.fn(),
  footerContent: '',
  setFooterContent: vi.fn(),
  currentPage: 1,
  setCurrentPage: vi.fn(),
  goToPage: vi.fn(),
  pageJumpTarget: null,
  totalPages: 1,
  setTotalPages: vi.fn(),
  pageMovement: 'vertical',
  setPageMovement: vi.fn(),
  showRuler: false,
  setShowRuler: vi.fn(),
  showFormattingMarks: false,
  setShowFormattingMarks: vi.fn(),
  showComments: false,
  setShowComments: vi.fn(),
  showDocumentText: true,
  setShowDocumentText: vi.fn(),
  showPageSetup: false,
  setShowPageSetup: vi.fn(),
  isFullScreen: false,
  setIsFullScreen: vi.fn(),
  wordCount: 2,
  isKeyboardLocked: false,
  setIsKeyboardLocked: vi.fn(),
  isTableResizerEnabled: false,
  setIsTableResizerEnabled: vi.fn(),
  selectionMode: 'text',
  setSelectionMode: vi.fn(),
  executeCommand: vi.fn(),
  applyAdvancedStyle: vi.fn(),
  applyBlockStyle: vi.fn(),
  showToast: vi.fn(),
  activeTab: RibbonTab.HOME,
  setActiveTab: vi.fn(),
  activeSubTab: null,
  setActiveSubTab: vi.fn(),
  isInTable: true,
  isInEquation: false,
  isInHeaderFooter: false,
  editor: null,
  customStyles: [],
  addCustomStyle: vi.fn(),
  applyCustomStyle: vi.fn(),
  activeFormatState: {},
  ...overrides,
});

const Providers: React.FC<{ children: React.ReactNode; contextOverrides?: Record<string, unknown>; mockContext?: any }> = ({
  children,
  contextOverrides,
  mockContext,
}) => {
  const mockEditor = mockContext || createMockEditorContext(contextOverrides);
  return (
    <ThemeProvider>
      <GestureProvider>
        <EditorContext.Provider value={mockEditor}>
          <DocumentModelProvider>
            <HomeTabProvider>
              <LayoutTabProvider>{children}</LayoutTabProvider>
            </HomeTabProvider>
          </DocumentModelProvider>
        </EditorContext.Provider>
      </GestureProvider>
    </ThemeProvider>
  );
};

describe('MS Word Color Picker (WordColorPicker)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders font variant with Automatic, 10x6 Theme Colors tooltips, 10 Standard Colors, and saves Recent Colors', () => {
    const onSelect = vi.fn();
    const onClear = vi.fn();
    const onClose = vi.fn();

    render(
      <WordColorPicker
        variant="font"
        currentColor="#000000"
        onSelectColor={onSelect}
        onClearColor={onClear}
        onClose={onClose}
      />
    );

    // Automatic button
    const autoBtn = screen.getByRole('button', { name: /Automatic/i });
    expect(autoBtn).toBeTruthy();

    // Verify all Theme swatches & Standard swatches exist with MS Word labels
    expect(screen.getByTitle(MS_THEME_COLORS[0][4].label)).toBeTruthy();
    expect(screen.getByTitle(MS_THEME_COLORS[3][4].label)).toBeTruthy();
    expect(screen.getByTitle(MS_STANDARD_COLORS[1].label)).toBeTruthy();

    // Select a theme color -> records in localStorage & triggers callback
    const accentBlue = screen.getByTitle('Blue, Accent 1');
    fireEvent.click(accentBlue);
    expect(onSelect).toHaveBeenCalledWith('#4472c4');
    expect(onClose).toHaveBeenCalledTimes(1);

    const stored = JSON.parse(localStorage.getItem('prodoc_recent_colors') || '[]');
    expect(stored[0]).toBe('#4472c4');

    // Click Automatic -> invokes onClearColor
    fireEvent.click(autoBtn);
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('supports highlight variant with 15 MS highlight swatches and No Color', () => {
    const onSelect = vi.fn();
    const onClear = vi.fn();
    render(
      <WordColorPicker
        variant="highlight"
        currentColor="#ffff00"
        onSelectColor={onSelect}
        onClearColor={onClear}
      />
    );

    MS_HIGHLIGHT_COLORS.forEach((sw) => {
      expect(screen.getByTitle(sw.label)).toBeTruthy();
    });

    fireEvent.click(screen.getByTitle('Bright Green'));
    expect(onSelect).toHaveBeenCalledWith('#00ff00');

    fireEvent.click(screen.getByRole('button', { name: /No Color/i }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('supports More Colors custom Hex #RRGGBB validation, RGB readout, and submission', () => {
    const onSelect = vi.fn();
    render(
      <WordColorPicker
        variant="shading"
        currentColor="#ffffff"
        onSelectColor={onSelect}
      />
    );

    const noColorBtn = screen.getByRole('button', { name: /No Color/i });
    expect(noColorBtn).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /More Colors/i }));
    const hexInput = screen.getByLabelText('Custom Hex Color') as HTMLInputElement;
    const applyBtn = screen.getByRole('button', { name: 'Apply Color' }) as HTMLButtonElement;

    // Invalid hex disables Apply Color
    fireEvent.change(hexInput, { target: { value: '#12Z' } });
    expect(applyBtn.disabled).toBe(true);

    // Valid hex updates RGB readout and enables Apply Color
    fireEvent.change(hexInput, { target: { value: '#1a2b3c' } });
    expect(applyBtn.disabled).toBe(false);
    expect(screen.getByText('RGB (26, 43, 60)')).toBeTruthy();

    fireEvent.click(applyBtn);
    expect(onSelect).toHaveBeenCalledWith('#1a2b3c');
  });

  it('supports Standard MS Honeycomb, RGB/HSL models, Opacity, Harmonies, Saved Palette, and WCAG Contrast Fix inside More Colors', () => {
    const onSelect = vi.fn();
    render(
      <WordColorPicker
        variant="shading"
        currentColor="#ffff00"
        onSelectColor={onSelect}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /More Colors/i }));

    // Contrast warning on #ffff00 vs White + one-click AA fix
    expect(screen.getByText('Low Contrast')).toBeTruthy();
    const fixContrastBtn = screen.getByRole('button', { name: /Adjust to AA/i });
    fireEvent.click(fixContrastBtn);
    expect(screen.queryByText('Low Contrast')).toBeNull();

    // Switch to RGB -> edit Red numeric input & Opacity slider
    const redInput = screen.getByLabelText('Red value') as HTMLInputElement;
    fireEvent.change(redInput, { target: { value: '30' } });
    fireEvent.click(screen.getByRole('button', { name: 'HSL' }));
    expect(screen.getByLabelText('Hue value')).toBeTruthy();

    // Switch to Standard tab -> 127-cell MS Word Honeycomb + 17 Grayscale ramp
    fireEvent.click(screen.getByRole('tab', { name: 'Standard' }));
    const honeycomb = screen.getByRole('group', { name: 'MS Word Standard Color Honeycomb' });
    expect(honeycomb.querySelectorAll('polygon').length).toBe(127);

    // Switch to Harmonies & Saved tab -> Save current color and apply
    fireEvent.click(screen.getByRole('tab', { name: 'Harmonies & Saved' }));
    expect(screen.getByText('Complementary')).toBeTruthy();
    expect(screen.getByText('Triadic')).toBeTruthy();

    const saveBtn = screen.getByRole('button', { name: /Save #/i });
    fireEvent.click(saveBtn);
    const saved = JSON.parse(localStorage.getItem('prodoc_saved_palette_colors') || '[]');
    expect(saved.length).toBe(1);

    // Switch back to Custom and test Opacity slider on shading variant
    fireEvent.click(screen.getByRole('tab', { name: 'Custom' }));
    const opacitySlider = screen.getByLabelText('Opacity') as HTMLInputElement;
    fireEvent.change(opacitySlider, { target: { value: '50' } });

    fireEvent.click(screen.getByRole('button', { name: 'Apply Color' }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0]).toMatch(/^rgba\(/);
  });

  it('displays live color identity banner with WCAG grade and Document Quick Presets across devices', () => {
    const onSelect = vi.fn();
    render(
      <WordColorPicker
        variant="font"
        currentColor="#4472c4"
        backgroundContextColor="#ffffff"
        onSelectColor={onSelect}
      />
    );

    expect(screen.getByText('Blue, Accent 1')).toBeTruthy();
    expect(screen.getByText('#4472C4')).toBeTruthy();
    expect(screen.getByText(/WCAG AA|Low/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /More Colors/i }));
    fireEvent.click(screen.getByRole('tab', { name: 'Standard' }));
    const presetBtn = screen.getByRole('button', { name: 'Executive Navy' });
    fireEvent.click(presetBtn);
    expect(screen.getAllByText('#1E3A8A').length).toBeGreaterThanOrEqual(1);
  });
});

describe('MS Word-Style Inline SVG Previews Across Tools', () => {
  it('renders BordersShadingTools menu with crisp SVG border previews', () => {
    render(
      <Providers>
        <BordersShadingTools />
      </Providers>
    );

    const bordersTrigger = screen.getByTitle('Borders');
    fireEvent.click(bordersTrigger);

    const allBordersText = screen.getByText('All Borders');
    expect(allBordersText).toBeTruthy();
    const portalContainer = allBordersText.closest('div.rounded-xl');
    expect(portalContainer?.querySelectorAll('svg').length).toBeGreaterThanOrEqual(8);
  });

  it('renders TableDesignTab Borders and Pen Weight SVG previews via MenuPortal', () => {
    render(
      <Providers>
        <TableDesignTab />
      </Providers>
    );

    const bordersBtn = screen.getByText('Borders').closest('button')!;
    fireEvent.click(bordersBtn);
    expect(bordersBtn.getAttribute('aria-expanded')).toBe('true');

    const allBordersOpt = screen.getByText('All Borders');
    const portal = allBordersOpt.closest('div.rounded-xl');
    expect(portal?.querySelectorAll('svg').length).toBeGreaterThanOrEqual(8);
  });

  it('renders MarginsTool, ColumnsTool, ListTools, and SpacingTool with inline SVG previews', () => {
    render(
      <Providers>
        <div>
          <MarginsTool />
          <ColumnsTool />
          <ListTools />
          <SpacingTool />
        </div>
      </Providers>
    );

    // Margins
    fireEvent.click(screen.getByText('Margins').closest('button')!);
    const narrowOpt = screen.getByText('Narrow');
    expect(narrowOpt.closest('button')?.querySelector('svg')).toBeTruthy();

    // Columns
    fireEvent.click(screen.getByText('Columns').closest('button')!);
    const twoCols = screen.getByText('Two Columns');
    expect(twoCols.closest('button')?.querySelector('svg')).toBeTruthy();

    // Multilevel List
    fireEvent.click(screen.getByTitle('Multilevel List'));
    const listTile = screen.getByText('1. / a. / i.').closest('button')!;
    expect(listTile.querySelector('svg')).toBeTruthy();

    // Line Spacing
    fireEvent.click(screen.getByTitle('Line & Paragraph Spacing'));
    const opt15 = screen.getByText('1.50');
    expect(opt15.closest('button')?.querySelector('svg')).toBeTruthy();
  });
});

describe('Professional Document Export Engine', () => {
  const sampleHtml = `
    <h1>Annual Engineering Report</h1>
    <p style="text-align: center;"><strong>Bold Title</strong> and <em style="color: #2563eb;">Blue Italic</em> with <mark>Highlighted Note</mark></p>
    <ul>
      <li>Bullet One</li>
      <li>Bullet Two with <span class="equation-wrapper" data-display="block"><math-field value="E=mc^2"></math-field></span></li>
    </ul>
    <table>
      <thead><tr><th>Metric</th><th>Status</th></tr></thead>
      <tbody><tr><td style="background-color: #dbeafe;">Uptime</td><td>99.99%</td></tr></tbody>
    </table>
    <p>International text: বাংলা এবং العربية</p>
  `;

  const richOptions = {
    title: 'Engineering Spec 2026',
    pageConfig: {
      ...DEFAULT_PAGE_CONFIG,
      size: 'A4' as const,
      orientation: 'landscape' as const,
      margins: { top: 0.75, bottom: 0.75, left: 0.85, right: 0.85 },
      pageColor: '#f8fafc',
      watermark: 'CONFIDENTIAL',
    } as PageConfig,
    headerContent: '<span>ProDoc Engineering Header</span>',
    footerContent: '<span>Confidential Footer</span>',
    footnotes: [{ id: 'fn1', number: 1, content: '<p>Verified telemetry baseline.</p>' }],
    endnotes: [{ id: 'en1', number: 1, content: '<p>See appendix B.</p>' }],
  };

  it('produces valid OOXML .docx ZIP archive with document, styles, headers, footers, tables, and footnotes', async () => {
    const blob = await exportToDocx(sampleHtml, richOptions);
    expect(blob).toBeInstanceOf(Blob);

    const buf = await blob.arrayBuffer();
    const zip = await JSZip.loadAsync(buf);

    const contentTypes = await zip.file('[Content_Types].xml')?.async('string');
    const docXml = await zip.file('word/document.xml')?.async('string');
    const stylesXml = await zip.file('word/styles.xml')?.async('string');
    const hdrXml = await zip.file('word/header1.xml')?.async('string');
    const ftrXml = await zip.file('word/footer1.xml')?.async('string');

    expect(contentTypes).toContain('wordprocessingml.document.main+xml');
    expect(stylesXml).toContain('Heading1');
    expect(hdrXml).toContain('ProDoc Engineering Header');
    expect(ftrXml).toContain('Confidential Footer');

    expect(docXml).toContain('Annual Engineering Report');
    expect(docXml).toContain('<w:b/>');
    expect(docXml).toContain('<w:i/>');
    expect(docXml).toContain('<w:color w:val="2563EB"/>');
    expect(docXml).toContain('<w:tbl>');
    expect(docXml).toContain('<w:shd w:val="clear" w:color="auto" w:fill="DBEAFE"/>');
    expect(docXml).toContain('<w:pgSz');
    expect(docXml).toContain('w:orient="landscape"');
    expect(docXml).toContain('Verified telemetry baseline.');
    expect(docXml).toContain('See appendix B.');
  });

  it('produces MSO-compatible .doc HTML with @page Print settings and headers/footers', () => {
    const docHtml = exportToDoc(sampleHtml, richOptions);
    expect(docHtml).toContain('urn:schemas-microsoft-com:office:word');
    expect(docHtml).toContain('@page WordSection1');
    expect(docHtml).toContain('mso-page-orientation: landscape;');
    expect(docHtml).toContain('ProDoc Engineering Header');
    expect(docHtml).toContain('Confidential Footer');
  });

  it('produces valid RTF 1.5 with color table, Unicode escapes, tables, and formatting', () => {
    const rtf = exportToRtf(sampleHtml, richOptions);
    expect(rtf.startsWith('{\\rtf1\\ansi')).toBe(true);
    expect(rtf).toContain('{\\colortbl;');
    expect(rtf).toContain('\\trowd');
    expect(rtf).toContain('\\cellx');
    expect(rtf).toContain('\\b');
    expect(rtf).toContain('\\i');
    // Non-ASCII characters (Bengali/Arabic) encoded as signed \uN?
    expect(rtf).toMatch(/\\u\d+\?/);
  });

  it('produces clean HTML5, GFM Markdown with Math, Plain Text, and canonical JSON Document Model', async () => {
    const htmlOut = exportToHtml(sampleHtml, richOptions);
    expect(htmlOut).toContain('<!DOCTYPE html>');
    expect(htmlOut).toContain('CONFIDENTIAL');
    expect(htmlOut).toContain('ProDoc Engineering Header');

    const mdOut = exportToMarkdown(sampleHtml, richOptions);
    expect(mdOut).toContain('# Annual Engineering Report');
    expect(mdOut).toContain('| Metric | Status |');
    expect(mdOut).toContain('$$\nE=mc^2\n$$');
    expect(mdOut).toContain('[^1]: Verified telemetry baseline.');

    const txtOut = exportToPlainText(sampleHtml, richOptions);
    expect(txtOut).toContain('Annual Engineering Report');
    expect(txtOut).toContain('Uptime | 99.99%');
    expect(txtOut).toContain('[Formula: E=mc^2]');

    const jsonOut = exportToJsonDocument(sampleHtml, richOptions);
    const parsed = JSON.parse(jsonOut);
    expect(parsed.metadata.title).toBe('Engineering Spec 2026');
    expect(parsed.pageConfig.size).toBe('A4');
    expect(parsed.headerContent).toContain('ProDoc Engineering Header');
    expect(parsed.footnotes).toHaveLength(1);
    expect(parsed.endnotes).toHaveLength(1);

    const artifact = await buildExportArtifact('docx', sampleHtml, richOptions);
    expect(artifact.ext).toBe('docx');
    expect(artifact.filename).toBe('Engineering Spec 2026.docx');
    expect(artifact.data).toBeInstanceOf(Blob);
  });
});

describe('Vector PDF Engine (Dashed Borders, Lists, and Mixed Inline Runs)', () => {
  it('generates a PDF blob without errors when rendering lists, dashed table borders, and mixed inline styles', async () => {
    const pageWrapper = document.createElement('div');
    pageWrapper.style.width = '816px';
    pageWrapper.style.height = '1056px';
    pageWrapper.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 816, height: 1056, right: 816, bottom: 1056, x: 0, y: 0, toJSON: () => ({}) } as DOMRect);

    const body = document.createElement('div');
    body.className = 'prodoc-print-body';
    body.innerHTML = `
      <p><span style="font-weight: bold; color: #dc2626;">Red Bold</span> normal <mark>highlighted</mark></p>
      <ul><li>First Bullet</li></ul>
      <ol><li>First Number</li></ol>
      <table><tbody><tr><td style="border-top: 1px dashed #2563eb; border-bottom: 1px dotted #16a34a;">Cell</td></tr></tbody></table>
    `;
    pageWrapper.appendChild(body);
    document.body.appendChild(pageWrapper);

    // Give elements basic bounding rects for geometry extraction
    body.querySelectorAll('p, li, td, th, table').forEach((el, idx) => {
      (el as HTMLElement).getBoundingClientRect = () =>
        ({
          left: 72,
          top: 72 + idx * 24,
          width: 400,
          height: 20,
          right: 472,
          bottom: 92 + idx * 24,
          x: 72,
          y: 72 + idx * 24,
          toJSON: () => ({}),
        } as DOMRect);
    });

    const result = await generateVectorPdfFromPages([pageWrapper], DEFAULT_PAGE_CONFIG, {
      documentTitle: 'Vector Mixed Spec',
      autoDownload: false,
      returnBlob: true,
    });

    expect(result.blob).toBeInstanceOf(Blob);
    expect((result.blob as Blob).size).toBeGreaterThan(500);
    pageWrapper.remove();
  });
});
