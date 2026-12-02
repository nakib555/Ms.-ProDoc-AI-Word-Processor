
import React from 'react';

export interface DocumentState {
  content: string;
  wordCount: number;
  charCount: number;
  lastSaved: Date | null;
  zoom: number;
  isSaved: boolean;
}

export interface EditorConfig {
  fontFamily: string;
  fontSize: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  alignment: 'justifyLeft' | 'justifyCenter' | 'justifyRight' | 'justifyFull';
}

export enum StudioTab {
  FORMAT = 'Compose',
  INSERT = 'Insert',
  LAYOUT = 'Page Setup',
  DESIGN = 'Styles & Themes',
  STRUCTURE = 'Citations & Structure',
  COLLABORATE = 'Review & Audit',
  TEMPLATES = 'Templates & Merge',
  VIEW = 'Display',
  // Contextual Tabs
  TABLE_DESIGN = 'Table Studio',
  TABLE_LAYOUT = 'Table Layout',
  EQUATION = 'Equation Studio',
  SMARTART_DESIGN = 'SmartArt Design',
  SHAPE_FORMAT = 'Shape Format',
  HEADER_FOOTER = 'Header & Footer',
}

export type RibbonTab = StudioTab | 'Project' | 'File' | 'Draw' | 'References' | 'Mailings';
export const RibbonTab = {
  ...StudioTab,
  FILE: 'Project' as const,
  HOME: StudioTab.FORMAT,
  DRAW: StudioTab.INSERT,
  DESIGN: StudioTab.DESIGN,
  LAYOUT: StudioTab.LAYOUT,
  REFERENCES: StudioTab.STRUCTURE,
  MAILINGS: StudioTab.TEMPLATES,
  REVIEW: StudioTab.COLLABORATE,
  VIEW: StudioTab.VIEW,
};

export type ViewMode = 'print' | 'web' | 'read';
export type PageMovement = 'vertical' | 'side-to-side';
export type MeasurementUnit = 'in' | 'cm' | 'mm';
export type ZoomLayoutMode = 'single' | 'multiple';

export interface PageBorderConfig {
  style: 'none' | 'box' | 'shadow' | '3d';
  lineStyle: 'solid' | 'dashed' | 'dotted' | 'double';
  color: string;
  widthPt: number;
  sides?: {
    top: boolean;
    right: boolean;
    bottom: boolean;
    left: boolean;
  };
  marginPt?: number;
}

export type SaveStatus = 'saved' | 'saving' | 'unsaved';

export type PageSize = 
  // North American
  | 'Letter' | 'Legal' | 'Half Letter' | 'Statement' | 'Junior Legal' | 'Tabloid' | 'Ledger' | 'Executive' 
  | 'Government Letter' | 'Government Legal' | 'Folio' | 'Quarto' | 'Note'
  // ISO A
  | 'A0' | 'A1' | 'A2' | 'A3' | 'A4' | 'A5' | 'A6' | 'A7' | 'A8' | 'A9' | 'A10'
  // ISO B
  | 'B0' | 'B1' | 'B2' | 'B3' | 'B4' | 'B5' | 'B6' | 'B7' | 'B8' | 'B9' | 'B10'
  // JIS B (Legacy)
  | 'B4 (JIS)' | 'B5 (JIS)'
  // Architectural
  | 'Arch A' | 'Arch B' | 'Arch C' | 'Arch D' | 'Arch E' | 'Arch E1' | 'Arch E2' | 'Arch E3'
  // Engineering
  | 'ANSI C' | 'ANSI D' | 'ANSI E'
  // Photo
  | '2R' | '3R' | '4R' | '5R' | '6R' | '8R' | '10R' | '11x14' | '12x18' | '16x20' | '20x24'
  // Envelopes
  | 'Envelope #6 3/4' | 'Envelope #8' | 'Envelope #9' | 'Envelope #10' | 'Envelope #11' | 'Envelope #12' | 'Envelope #14'
  | 'Envelope Monarch' | 'Envelope DL' | 'Envelope C4' | 'Envelope C5' | 'Envelope C6' | 'Envelope B4' | 'Envelope B5'
  // Misc
  | 'Index Card 3x5' | 'Index Card 4x6' | 'Index Card 5x8' | 'Postcard' | 'Square 5x5' | 'Square 6x6'
  | 'Custom';

export type PageOrientation = 'portrait' | 'landscape';
export type PageBackground = 'none' | 'ruled' | 'grid';
export type VerticalAlignment = 'top' | 'center' | 'justify' | 'bottom';
export type MultiplePagesType = 'normal' | 'mirrorMargins' | 'twoPagesPerSheet' | 'bookFold';
export type ApplyToType = 'wholeDocument' | 'thisSection' | 'thisPointForward';
export type SheetsPerBookletType = 'all' | '16' | '8' | '4' | '2';

export type MarginPreset = 
  | 'normal' | 'narrow' | 'moderate' | 'wide' | 'mirrored' | 'classic' 
  | 'academicStandard' | 'apa' | 'mla' | 'chicago' | 'thesisTopHeavy' | 'thesisBalanced' 
  | 'corporateClean' | 'executiveLetter' | 'novelBook' | 'magazineLayout' | 'heavyBinding' 
  | 'narrowHeader' | 'wideBottom' | 'symmetricalWide' | 'legalFormat' | 'formDocument' 
  | 'envelope' | 'labelSheet' | 'posterMinimal' | 'posterBalanced' | 'compactReport' 
  | 'extendedReport' | 'letterhead' | 'newsletter' | 'flyer' | 'brochureFold' 
  | 'doubleColumn' | 'photoLayout' | 'postcard' | 'greetingCard' | 'businessProposal' 
  | 'marketingPlan' | 'resumeStandard' | 'resumeCompact' | 'coverLetter' | 'binderFriendly' 
  | 'trainingManual' | 'projectPlan' | 'technicalReport' | 'financialReport' | 'invoice' 
  | 'certificate' | 'invitation' | 'menuLayout' | 'newsletterCompact' | 'magazineWide' 
  | 'annualReport' | 'slideNotes' | 'academicCompact' | 'academicWide' | 'conferencePaper' 
  | 'whitepaper' | 'trainingHandout' | 'instructionManual' | 'labReport' | 'researchPaperNarrow' 
  | 'researchPaperStandard' | 'dissertationTopHeavy' | 'dissertationBalanced' | 'bookManuscript' 
  | 'childrenBook' | 'comicBook' | 'technicalManualWide' | 'artPortfolio' | 'photographyBook' 
  | 'weddingProgram' | 'eventProgram' | 'festivalGuide' | 'realEstateFlyer' | 'propertyBrochure' 
  | 'travelGuide' | 'productCatalog' | 'menuCompact' | 'menuWide' | 'recipeBook' | 'planner' 
  | 'journal' | 'diary' | 'manualCompact' | 'manualWide' | 'technicalSpec' | 'engineeringDrawing' 
  | 'blueprint' 
  | 'custom';

export interface MarginValues {
  top: number;    // inches
  bottom: number; // inches
  left: number;   // inches (or Inside if mirrored)
  right: number;  // inches (or Outside if mirrored)
  gutter: number; // inches
}

export interface PageConfig {
  size: PageSize;
  orientation: PageOrientation;
  margins: MarginValues;      // The explicit numeric values
  marginPreset: MarginPreset; // The active preset name
  background: PageBackground;
  pageColor?: string;
  watermark?: string;
  pageBorder?: PageBorderConfig;
  
  // Advanced Layout - Page Setup Dialog
  headerDistance: number; // inches from edge
  footerDistance: number; // inches from edge
  verticalAlign: VerticalAlignment;
  columns?: number; // Number of text columns (default 1)
  columnGap?: number; // inches (default 0.5)
  customWidth?: number; // For custom size
  customHeight?: number; // For custom size
  gutterPosition?: 'left' | 'top';
  sectionStart?: 'newpage' | 'continuous' | 'even' | 'odd';
  differentOddEven?: boolean;
  differentFirstPage?: boolean;
  multiplePages?: MultiplePagesType; // Standard page layout
  mirrorMargins?: boolean; // Legacy helper, derived from multiplePages usually
  applyTo?: ApplyToType;
  sheetsPerBooklet?: SheetsPerBookletType;
  
  // Paper Source
  paperSourceFirstPage?: string;
  paperSourceOtherPages?: string;

  // Line Numbers & Hyphenation
  lineNumbers?: {
    enabled: boolean;
    startAt?: number;
    restartEachPage?: boolean;
    restartEachSection?: boolean;
    distanceFromText?: number; // inches
    countBy?: number;
  };
  hyphenation?: boolean;
}

export interface CustomStyle {
  id: string;
  name: string;
  styles: React.CSSProperties;
  tagName: string; // e.g., 'SPAN', 'P', 'H1'
}

export interface PaginatorResult {
  pages: string[];
  pageHeight: number;
  pageWidth: number;
}

export type ExportType = 'pdf' | 'docx' | 'doc' | 'rtf' | 'html' | 'txt' | 'md' | 'json';

export interface ExportOptions {
  format: ExportType;
  includeHeaderFooter?: boolean;
  fileName?: string;
  metadata?: Record<string, string>;
  quality?: 'high' | 'medium' | 'low';
  customAdjustments?: Record<string, unknown>;
}

export interface DocumentAdjustments {
  zoomLevel: number;
  layoutMode: ViewMode;
  theme: 'light' | 'dark' | 'system';
  showFormattingMarks: boolean;
  showRuler: boolean;
}

export interface ReadModeConfig {
  theme: 'light' | 'sepia' | 'dark';
  columns: 1 | 2;
  textScale: number; // 1 is default (100%)
}

export interface DocumentFootnote {
  id: string;
  content: string; // HTML content
}

export interface DocumentEndnote {
  id: string;
  content: string; // HTML content
}

export type ActiveElementType = 'text' | 'table' | 'image' | 'equation' | 'smartart' | 'shape' | 'header' | 'footer' | 'none';
export type EditingArea = 'body' | 'header' | 'footer';