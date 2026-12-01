export type SmartArtCategory =
  | 'list'
  | 'process'
  | 'cycle'
  | 'hierarchy'
  | 'relationship'
  | 'matrix'
  | 'pyramid'
  | 'picture';

export type SmartArtLayoutId =
  | 'basic-block-list'
  | 'horizontal-bullet-list'
  | 'vertical-box-list'
  | 'stacked-list'
  | 'basic-process'
  | 'chevron-process'
  | 'arrow-ribbon-process'
  | 'vertical-process'
  | 'step-up-process'
  | 'basic-cycle'
  | 'text-cycle'
  | 'segmented-cycle'
  | 'radial-cycle'
  | 'org-chart'
  | 'horizontal-hierarchy'
  | 'labeled-hierarchy'
  | 'basic-venn'
  | 'converging-radial'
  | 'balance-relationship'
  | 'gear-relationship'
  | 'basic-matrix'
  | 'titled-matrix'
  | 'basic-pyramid'
  | 'inverted-pyramid'
  | 'picture-accent-list'
  | 'timeline-process';

export type SmartArtPaletteId =
  | 'colorful-accent'
  | 'colorful-soft'
  | 'accent-indigo'
  | 'accent-teal'
  | 'accent-amber'
  | 'accent-rose'
  | 'accent-emerald'
  | 'accent-slate'
  | 'gradient-indigo'
  | 'gradient-sunset';

export type SmartArtStyleId =
  | 'flat'
  | 'subtle'
  | 'moderate'
  | 'intense'
  | 'inset-3d'
  | 'outline';

export interface SmartArtNode {
  id: string;
  text: string;
  subtext?: string;
  isAssistant?: boolean;
  children?: SmartArtNode[];
}

export interface SmartArtConfig {
  id: string;
  layoutId: SmartArtLayoutId;
  category: SmartArtCategory;
  paletteId: SmartArtPaletteId;
  styleId: SmartArtStyleId;
  rtl: boolean;
  title?: string;
  widthPx?: number;
  nodes: SmartArtNode[];
}

export interface SmartArtLayoutDef {
  id: SmartArtLayoutId;
  name: string;
  category: SmartArtCategory;
  description: string;
  bestFor: string;
}

export interface SmartArtPaletteDef {
  id: SmartArtPaletteId;
  name: string;
  group: 'Colorful' | 'Monochromatic' | 'Gradient';
  swatches: string[];
  textColor: string;
  borderColor: string;
  connectorColor: string;
}

export interface SmartArtStyleDef {
  id: SmartArtStyleId;
  name: string;
  description: string;
}

export const SMARTART_CATEGORIES: Array<{ id: SmartArtCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'list', label: 'List' },
  { id: 'process', label: 'Process' },
  { id: 'cycle', label: 'Cycle' },
  { id: 'hierarchy', label: 'Hierarchy' },
  { id: 'relationship', label: 'Relationship' },
  { id: 'matrix', label: 'Matrix' },
  { id: 'pyramid', label: 'Pyramid' },
  { id: 'picture', label: 'Timeline & Picture' },
];

export const SMARTART_LAYOUTS: SmartArtLayoutDef[] = [
  // List
  { id: 'basic-block-list', name: 'Basic Block List', category: 'list', description: 'Evenly spaced rounded cards in a clean grid for non-sequential concepts.', bestFor: 'Grouped key points, pillars, and summaries' },
  { id: 'horizontal-bullet-list', name: 'Horizontal Bullet List', category: 'list', description: 'Accent header bars paired with multi-point detail cards.', bestFor: 'Feature comparison and multi-item topics' },
  { id: 'vertical-box-list', name: 'Vertical Box List', category: 'list', description: 'Full-width stacked horizontal banners with side badges.', bestFor: 'Ordered priorities or structured checklists' },
  { id: 'stacked-list', name: 'Stacked Accent List', category: 'list', description: 'Crisp titled strips with nested secondary descriptions.', bestFor: 'Categories with supporting notes' },
  // Process
  { id: 'basic-process', name: 'Basic Process', category: 'process', description: 'Left-to-right directional step blocks connected with crisp arrows.', bestFor: 'Linear workflows and step-by-step SOPs' },
  { id: 'chevron-process', name: 'Continuous Chevron', category: 'process', description: 'Interlocking chevron banners conveying forward momentum.', bestFor: 'Project phases and product lifecycles' },
  { id: 'arrow-ribbon-process', name: 'Accented Arrow Ribbon', category: 'process', description: 'Numbered phase capsules floating on a directional progress ribbon.', bestFor: 'Executive roadmaps and stage gates' },
  { id: 'vertical-process', name: 'Vertical Process', category: 'process', description: 'Top-to-bottom linked stages ideal for narrow columns.', bestFor: 'Detailed procedures and escalation paths' },
  { id: 'step-up-process', name: 'Ascending Steps', category: 'process', description: 'Staircase step progression illustrating maturity or growth.', bestFor: 'Capability tiers and milestone growth' },
  // Cycle
  { id: 'basic-cycle', name: 'Basic Cycle', category: 'cycle', description: 'Circular orbital nodes linked with curved directional arrows.', bestFor: 'Continuous feedback loops and PDCA cycles' },
  { id: 'text-cycle', name: 'Segmented Text Cycle', category: 'cycle', description: 'Compact ringed nodes surrounding a central theme badge.', bestFor: 'Iterative development and recurring flows' },
  { id: 'segmented-cycle', name: 'Segmented Donut Cycle', category: 'cycle', description: 'Precision annular sectors forming a continuous ring.', bestFor: 'Quarterly cycles and proportional loops' },
  { id: 'radial-cycle', name: 'Radial Cycle', category: 'cycle', description: 'Central hub radiating outward to satellite drivers.', bestFor: 'Core strategy and satellite workstreams' },
  // Hierarchy
  { id: 'org-chart', name: 'Organization Chart', category: 'hierarchy', description: 'Classic top-down organizational tree with assistant and sub-team support.', bestFor: 'Reporting lines, teams, and taxonomies' },
  { id: 'horizontal-hierarchy', name: 'Horizontal Hierarchy', category: 'hierarchy', description: 'Left-to-right branching tree for wide decision trees.', bestFor: 'System architecture and breakdown trees' },
  { id: 'labeled-hierarchy', name: 'Table Hierarchy', category: 'hierarchy', description: 'Structured multi-tier columns with clear tier headers.', bestFor: 'Department matrices and role tiers' },
  // Relationship
  { id: 'basic-venn', name: 'Basic Venn', category: 'relationship', description: 'Translucent overlapping circles highlighting shared intersections.', bestFor: 'Overlapping domains and cross-functional fit' },
  { id: 'converging-radial', name: 'Converging Radial', category: 'relationship', description: 'Multiple inputs converging toward one unified outcome node.', bestFor: 'Cause-and-effect and multi-source synthesis' },
  { id: 'balance-relationship', name: 'Balance Scale', category: 'relationship', description: 'Visual comparison beam contrasting two core concepts.', bestFor: 'Trade-offs, pros/cons, and comparisons' },
  { id: 'gear-relationship', name: 'Interlocking Gears', category: 'relationship', description: 'Connected gear nodes representing synchronized mechanisms.', bestFor: 'Interdependent systems and operations' },
  // Matrix
  { id: 'basic-matrix', name: 'Basic Matrix', category: 'matrix', description: 'Four quadrants arranged in a crisp 2x2 grid around a core node.', bestFor: 'SWOT, Eisenhower, and 2x2 strategic grids' },
  { id: 'titled-matrix', name: 'Titled Matrix', category: 'matrix', description: 'Headered 2x2 quadrant matrix with top axis indicator.', bestFor: 'Impact vs Effort and risk matrices' },
  // Pyramid
  { id: 'basic-pyramid', name: 'Basic Pyramid', category: 'pyramid', description: 'Layered proportional triangle showing foundation-to-apex hierarchy.', bestFor: 'Maslow-style tiers, architecture layers' },
  { id: 'inverted-pyramid', name: 'Inverted Funnel Pyramid', category: 'pyramid', description: 'Top-wide narrowing tiers illustrating filtering or conversion.', bestFor: 'Sales funnels and triage pipelines' },
  // Picture & Timeline
  { id: 'picture-accent-list', name: 'Timeline Milestones', category: 'picture', description: 'Chronological axis with alternating callout milestone cards.', bestFor: 'Release timelines, history, and schedules' },
  { id: 'timeline-process', name: 'Circle Accent Timeline', category: 'picture', description: 'Linear milestone spine with circular stage badges.', bestFor: 'Key dates, sprint reviews, and deliverables' },
];

export const SMARTART_PALETTES: SmartArtPaletteDef[] = [
  {
    id: 'colorful-accent',
    name: 'Colorful - Office Spectrum',
    group: 'Colorful',
    swatches: ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'],
    textColor: '#ffffff',
    borderColor: '#312e81',
    connectorColor: '#64748b',
  },
  {
    id: 'colorful-soft',
    name: 'Colorful - Editorial Tints',
    group: 'Colorful',
    swatches: ['#6366f1', '#06b6d4', '#22c55e', '#fb923c', '#f43f5e', '#a855f7'],
    textColor: '#ffffff',
    borderColor: '#475569',
    connectorColor: '#94a3b8',
  },
  {
    id: 'accent-indigo',
    name: 'Indigo Monochrome',
    group: 'Monochromatic',
    swatches: ['#312e81', '#4338ca', '#4f46e5', '#6366f1', '#818cf8', '#a5b4fc'],
    textColor: '#ffffff',
    borderColor: '#1e1b4b',
    connectorColor: '#6366f1',
  },
  {
    id: 'accent-teal',
    name: 'Teal & Cyan',
    group: 'Monochromatic',
    swatches: ['#115e59', '#0f766e', '#0d9488', '#14b8a6', '#2dd4bf', '#5eead4'],
    textColor: '#ffffff',
    borderColor: '#134e4a',
    connectorColor: '#0d9488',
  },
  {
    id: 'accent-amber',
    name: 'Warm Amber & Gold',
    group: 'Monochromatic',
    swatches: ['#92400e', '#b45309', '#d97706', '#f59e0b', '#fbbf24', '#fcd34d'],
    textColor: '#ffffff',
    borderColor: '#78350f',
    connectorColor: '#d97706',
  },
  {
    id: 'accent-rose',
    name: 'Crimson & Rose',
    group: 'Monochromatic',
    swatches: ['#881337', '#be123c', '#e11d48', '#f43f5e', '#fb7185', '#fda4af'],
    textColor: '#ffffff',
    borderColor: '#4c0519',
    connectorColor: '#e11d48',
  },
  {
    id: 'accent-emerald',
    name: 'Forest Emerald',
    group: 'Monochromatic',
    swatches: ['#064e3b', '#047857', '#059669', '#10b981', '#34d399', '#6ee7b7'],
    textColor: '#ffffff',
    borderColor: '#022c22',
    connectorColor: '#059669',
  },
  {
    id: 'accent-slate',
    name: 'Executive Slate',
    group: 'Monochromatic',
    swatches: ['#0f172a', '#1e293b', '#334155', '#475569', '#64748b', '#94a3b8'],
    textColor: '#ffffff',
    borderColor: '#020617',
    connectorColor: '#475569',
  },
  {
    id: 'gradient-indigo',
    name: 'Oceanic Gradient Spectrum',
    group: 'Gradient',
    swatches: ['#1d4ed8', '#2563eb', '#4f46e5', '#7c3aed', '#9333ea', '#0891b2'],
    textColor: '#ffffff',
    borderColor: '#1e3a8a',
    connectorColor: '#3b82f6',
  },
  {
    id: 'gradient-sunset',
    name: 'Coral & Plum Spectrum',
    group: 'Gradient',
    swatches: ['#be185d', '#e11d48', '#ea580c', '#d97706', '#7c3aed', '#db2777'],
    textColor: '#ffffff',
    borderColor: '#831843',
    connectorColor: '#ea580c',
  },
];

export const SMARTART_STYLES: SmartArtStyleDef[] = [
  { id: 'flat', name: 'Clean Flat', description: 'Crisp vector shapes with thin hairlines' },
  { id: 'subtle', name: 'Subtle Effect', description: 'Soft drop shadow and gentle edge highlight' },
  { id: 'moderate', name: 'Moderate Bevel', description: 'Subtle sheen gradient with refined depth' },
  { id: 'intense', name: 'Intense Polished', description: 'Rich satin finish with crisp white inner frame' },
  { id: 'inset-3d', name: '3D Isometric', description: 'Extruded 3D bottom edge and layered elevation' },
  { id: 'outline', name: 'Editorial Wireframe', description: 'Tinted translucent card with crisp accent stroke' },
];

let smartArtUidCounter = 0;
export function nextSmartArtId(prefix = 'sa'): string {
  smartArtUidCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${smartArtUidCounter}`;
}

export function cloneSmartArtConfig(config: SmartArtConfig): SmartArtConfig {
  return JSON.parse(JSON.stringify(config)) as SmartArtConfig;
}

export function getLayoutDef(layoutId: SmartArtLayoutId): SmartArtLayoutDef {
  return SMARTART_LAYOUTS.find((l) => l.id === layoutId) || SMARTART_LAYOUTS[0];
}

export function getPaletteDef(paletteId: SmartArtPaletteId): SmartArtPaletteDef {
  return SMARTART_PALETTES.find((p) => p.id === paletteId) || SMARTART_PALETTES[0];
}

export function createDefaultNodesForLayout(layoutId: SmartArtLayoutId): SmartArtNode[] {
  const cat = getLayoutDef(layoutId).category;

  if (cat === 'hierarchy') {
    return [
      {
        id: nextSmartArtId('n'),
        text: 'Executive Lead',
        subtext: 'Strategy & Vision',
        children: [
          {
            id: nextSmartArtId('n'),
            text: 'Operations',
            subtext: 'Delivery Lead',
            children: [
              { id: nextSmartArtId('n'), text: 'Logistics', subtext: 'Team A' },
              { id: nextSmartArtId('n'), text: 'Quality', subtext: 'Team B' },
            ],
          },
          {
            id: nextSmartArtId('n'),
            text: 'Engineering',
            subtext: 'Platform Lead',
            children: [
              { id: nextSmartArtId('n'), text: 'Systems', subtext: 'Core API' },
              { id: nextSmartArtId('n'), text: 'Frontend', subtext: 'UX UI' },
            ],
          },
          {
            id: nextSmartArtId('n'),
            text: 'Staff Advisor',
            subtext: 'Assistant',
            isAssistant: true,
          },
        ],
      },
    ];
  }

  if (cat === 'matrix') {
    return [
      { id: nextSmartArtId('n'), text: 'Strengths', subtext: 'Internal advantages' },
      { id: nextSmartArtId('n'), text: 'Weaknesses', subtext: 'Internal gaps' },
      { id: nextSmartArtId('n'), text: 'Opportunities', subtext: 'External growth' },
      { id: nextSmartArtId('n'), text: 'Threats', subtext: 'External risks' },
    ];
  }

  if (cat === 'pyramid') {
    return [
      { id: nextSmartArtId('n'), text: 'Vision & Strategy', subtext: 'Executive alignment' },
      { id: nextSmartArtId('n'), text: 'Core Capabilities', subtext: 'Teams & workflows' },
      { id: nextSmartArtId('n'), text: 'Infrastructure & Data', subtext: 'Scalable foundation' },
    ];
  }

  if (layoutId === 'balance-relationship') {
    return [
      { id: nextSmartArtId('n'), text: 'Velocity', subtext: 'Rapid iteration & release' },
      { id: nextSmartArtId('n'), text: 'Reliability', subtext: 'Stability & compliance' },
    ];
  }

  if (cat === 'relationship') {
    return [
      { id: nextSmartArtId('n'), text: 'Design', subtext: 'Human experience' },
      { id: nextSmartArtId('n'), text: 'Technology', subtext: 'Feasibility & scale' },
      { id: nextSmartArtId('n'), text: 'Business', subtext: 'Market viability' },
    ];
  }

  if (cat === 'cycle') {
    return [
      { id: nextSmartArtId('n'), text: 'Plan', subtext: 'Define goals' },
      { id: nextSmartArtId('n'), text: 'Build', subtext: 'Implement' },
      { id: nextSmartArtId('n'), text: 'Measure', subtext: 'Analyze metrics' },
      { id: nextSmartArtId('n'), text: 'Improve', subtext: 'Iterate fast' },
    ];
  }

  if (cat === 'picture') {
    return [
      { id: nextSmartArtId('n'), text: 'Q1 Discovery', subtext: 'Research & scoping' },
      { id: nextSmartArtId('n'), text: 'Q2 Architecture', subtext: 'Core platform build' },
      { id: nextSmartArtId('n'), text: 'Q3 Beta Launch', subtext: 'Field validation' },
      { id: nextSmartArtId('n'), text: 'Q4 General Availability', subtext: 'Global rollout' },
    ];
  }

  if (cat === 'list') {
    return [
      {
        id: nextSmartArtId('n'),
        text: 'Discovery',
        subtext: 'Gather requirements',
        children: [{ id: nextSmartArtId('n'), text: 'Stakeholder interviews' }],
      },
      {
        id: nextSmartArtId('n'),
        text: 'Architecture',
        subtext: 'System blueprint',
        children: [{ id: nextSmartArtId('n'), text: 'Component boundaries' }],
      },
      {
        id: nextSmartArtId('n'),
        text: 'Validation',
        subtext: 'Automated QA gates',
        children: [{ id: nextSmartArtId('n'), text: 'End-to-end checks' }],
      },
    ];
  }

  // Process default
  return [
    { id: nextSmartArtId('n'), text: 'Initiate', subtext: 'Define scope' },
    { id: nextSmartArtId('n'), text: 'Execute', subtext: 'Deliver work' },
    { id: nextSmartArtId('n'), text: 'Verify', subtext: 'Quality gate' },
    { id: nextSmartArtId('n'), text: 'Launch', subtext: 'Production release' },
  ];
}

export function createDefaultSmartArtConfig(
  layoutId: SmartArtLayoutId = 'basic-process',
  category?: SmartArtCategory
): SmartArtConfig {
  const def = getLayoutDef(layoutId);
  return {
    id: nextSmartArtId('smartart'),
    layoutId: def.id,
    category: category || def.category,
    paletteId: 'colorful-accent',
    styleId: 'subtle',
    rtl: false,
    title: def.name,
    nodes: createDefaultNodesForLayout(def.id),
  };
}

// Flatten utility for linear diagrams while preserving sub-bullets if present
export function flattenTopLevelNodes(nodes: SmartArtNode[]): SmartArtNode[] {
  return nodes;
}

export function countAllNodes(nodes: SmartArtNode[]): number {
  let total = 0;
  for (const n of nodes) {
    total += 1;
    if (n.children && n.children.length > 0) {
      total += countAllNodes(n.children);
    }
  }
  return total;
}

interface NodeLocation {
  list: SmartArtNode[];
  index: number;
  parent: SmartArtNode | null;
  node: SmartArtNode;
}

function findNodeLocation(
  list: SmartArtNode[],
  targetId: string,
  parent: SmartArtNode | null = null
): NodeLocation | null {
  for (let i = 0; i < list.length; i++) {
    const node = list[i];
    if (node.id === targetId) {
      return { list, index: i, parent, node };
    }
    if (node.children && node.children.length > 0) {
      const found = findNodeLocation(node.children, targetId, node);
      if (found) return found;
    }
  }
  return null;
}

export function addSmartArtNode(
  config: SmartArtConfig,
  targetNodeId: string | null,
  position: 'after' | 'before' | 'above' | 'below' | 'assistant' = 'after'
): SmartArtConfig {
  const next = cloneSmartArtConfig(config);
  const newNode: SmartArtNode = {
    id: nextSmartArtId('n'),
    text: position === 'assistant' ? 'Assistant' : `Item ${countAllNodes(next.nodes) + 1}`,
    subtext: position === 'assistant' ? 'Support role' : 'Detail note',
    ...(position === 'assistant' ? { isAssistant: true } : {}),
  };

  if (!targetNodeId || next.nodes.length === 0) {
    next.nodes.push(newNode);
    return next;
  }

  const loc = findNodeLocation(next.nodes, targetNodeId);
  if (!loc) {
    next.nodes.push(newNode);
    return next;
  }

  if (position === 'before') {
    loc.list.splice(loc.index, 0, newNode);
  } else if (position === 'after') {
    loc.list.splice(loc.index + 1, 0, newNode);
  } else if (position === 'below' || position === 'assistant') {
    if (!loc.node.children) loc.node.children = [];
    loc.node.children.push(newNode);
  } else if (position === 'above') {
    // Wrap current node as child of new parent node placed in its slot
    const replaced = loc.list[loc.index];
    newNode.children = [replaced];
    loc.list[loc.index] = newNode;
  }

  return next;
}

export function removeSmartArtNode(config: SmartArtConfig, targetNodeId: string): SmartArtConfig {
  const next = cloneSmartArtConfig(config);
  if (countAllNodes(next.nodes) <= 1) return next; // Never leave graphic completely empty
  const loc = findNodeLocation(next.nodes, targetNodeId);
  if (!loc) return next;
  // Don't delete sole root if it's the only top-level item unless it has children to promote
  if (loc.parent === null && next.nodes.length === 1) {
    if (loc.node.children && loc.node.children.length > 0) {
      next.nodes = loc.node.children;
    }
    return next;
  }
  loc.list.splice(loc.index, 1);
  return next;
}

export function updateSmartArtNodeText(
  config: SmartArtConfig,
  targetNodeId: string,
  text: string,
  subtext?: string
): SmartArtConfig {
  const next = cloneSmartArtConfig(config);
  const loc = findNodeLocation(next.nodes, targetNodeId);
  if (!loc) return next;
  loc.node.text = text;
  if (subtext !== undefined) {
    loc.node.subtext = subtext;
  }
  return next;
}

export function promoteSmartArtNode(config: SmartArtConfig, targetNodeId: string): SmartArtConfig {
  const next = cloneSmartArtConfig(config);
  const loc = findNodeLocation(next.nodes, targetNodeId);
  if (!loc || !loc.parent) return next;
  const parentLoc = findNodeLocation(next.nodes, loc.parent.id);
  if (!parentLoc) return next;

  const [removed] = loc.list.splice(loc.index, 1);
  delete removed.isAssistant;
  parentLoc.list.splice(parentLoc.index + 1, 0, removed);
  return next;
}

export function demoteSmartArtNode(config: SmartArtConfig, targetNodeId: string): SmartArtConfig {
  const next = cloneSmartArtConfig(config);
  const loc = findNodeLocation(next.nodes, targetNodeId);
  if (!loc || loc.index === 0) return next;
  const prevSibling = loc.list[loc.index - 1];
  const [removed] = loc.list.splice(loc.index, 1);
  if (!prevSibling.children) prevSibling.children = [];
  prevSibling.children.push(removed);
  return next;
}

export function moveSmartArtNode(
  config: SmartArtConfig,
  targetNodeId: string,
  direction: 'up' | 'down'
): SmartArtConfig {
  const next = cloneSmartArtConfig(config);
  const loc = findNodeLocation(next.nodes, targetNodeId);
  if (!loc) return next;
  const targetIdx = direction === 'up' ? loc.index - 1 : loc.index + 1;
  if (targetIdx < 0 || targetIdx >= loc.list.length) return next;
  const temp = loc.list[loc.index];
  loc.list[loc.index] = loc.list[targetIdx];
  loc.list[targetIdx] = temp;
  return next;
}

export function toggleSmartArtRtl(config: SmartArtConfig): SmartArtConfig {
  const next = cloneSmartArtConfig(config);
  next.rtl = !next.rtl;
  return next;
}

export function resetSmartArtGraphic(config: SmartArtConfig): SmartArtConfig {
  const next = cloneSmartArtConfig(config);
  next.paletteId = 'colorful-accent';
  next.styleId = 'subtle';
  next.rtl = false;
  delete next.widthPx;
  return next;
}

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapLines(text: string, maxChars: number, maxLines = 2): string[] {
  const clean = String(text || '').trim();
  if (!clean) return [''];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (w.length > maxChars) {
        current = `${w.slice(0, Math.max(3, maxChars - 1))}…`;
      } else {
        current = w;
      }
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length + 2) {
    const last = lines[lines.length - 1];
    if (!last.endsWith('…')) {
      lines[lines.length - 1] = `${last.slice(0, Math.max(1, maxChars - 1))}…`;
    }
  }
  return lines;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16) || 0;
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function mixColor(hex: string, targetHex: string, ratio: number): string {
  const a = hexToRgb(hex);
  const b = hexToRgb(targetHex);
  const r = Math.round(a.r + (b.r - a.r) * ratio);
  const g = Math.round(a.g + (b.g - a.g) * ratio);
  const bl = Math.round(a.b + (b.b - a.b) * ratio);
  return `#${[r, g, bl].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('')}`;
}

function renderSvgTextBlock(
  x: number,
  y: number,
  text: string,
  subtext: string | undefined,
  color: string,
  subColor: string,
  maxChars: number,
  fontSize = 13,
  subFontSize = 10.5,
  anchor: 'middle' | 'start' | 'end' = 'middle'
): string {
  const titleLines = wrapLines(text, maxChars, 2);
  const subLines = subtext ? wrapLines(subtext, Math.round(maxChars * 1.25), 2) : [];
  const totalLines = titleLines.length + subLines.length;
  const lineH = fontSize * 1.24;
  const subLineH = subFontSize * 1.25;
  const totalHeight = titleLines.length * lineH + (subLines.length ? 3 + subLines.length * subLineH : 0);
  const startY = y - totalHeight / 2 + fontSize * 0.85;

  let out = '';
  titleLines.forEach((line, idx) => {
    out += `<text x="${x}" y="${(startY + idx * lineH).toFixed(1)}" text-anchor="${anchor}" fill="${color}" font-family="Inter, system-ui, sans-serif" font-size="${fontSize}" font-weight="600">${escapeXml(line)}</text>`;
  });

  if (subLines.length > 0 && totalLines > 0) {
    const subStart = startY + titleLines.length * lineH + 2;
    subLines.forEach((line, idx) => {
      out += `<text x="${x}" y="${(subStart + idx * subLineH).toFixed(1)}" text-anchor="${anchor}" fill="${subColor}" font-family="Inter, system-ui, sans-serif" font-size="${subFontSize}" font-weight="400">${escapeXml(line)}</text>`;
    });
  }

  return out;
}

export function renderSmartArtSVG(config: SmartArtConfig, compact = false): string {
  const palette = getPaletteDef(config.paletteId);
  const styleId = config.styleId || 'subtle';
  const uid = config.id.replace(/[^a-zA-Z0-9_-]/g, '');
  const rtl = !!config.rtl;
  const nodes = config.nodes.length > 0 ? config.nodes : createDefaultNodesForLayout(config.layoutId);

  const colorAt = (idx: number) => palette.swatches[idx % palette.swatches.length];

  const defsParts: string[] = [];
  if (styleId === 'subtle' || styleId === 'moderate' || styleId === 'intense' || styleId === 'inset-3d') {
    defsParts.push(
      `<filter id="${uid}-shadow" x="-12%" y="-12%" width="124%" height="132%"><feDropShadow dx="0" dy="${styleId === 'intense' ? 4 : 2}" stdDeviation="${styleId === 'intense' ? 4 : 2.5}" flood-color="#0f172a" flood-opacity="${styleId === 'subtle' ? '0.14' : '0.22'}" /></filter>`
    );
  }
  defsParts.push(
    `<marker id="${uid}-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="${palette.connectorColor}" /></marker>`
  );

  palette.swatches.forEach((hex, idx) => {
    const top = styleId === 'intense' ? mixColor(hex, '#ffffff', 0.24) : mixColor(hex, '#ffffff', 0.12);
    const bot = styleId === 'intense' ? mixColor(hex, '#000000', 0.22) : mixColor(hex, '#000000', 0.1);
    defsParts.push(
      `<linearGradient id="${uid}-grad-${idx}" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="${top}"/><stop offset="100%" stop-color="${bot}"/></linearGradient>`
    );
  });

  const getFill = (idx: number) => {
    const hex = colorAt(idx);
    if (styleId === 'outline') return mixColor(hex, '#ffffff', 0.88);
    if (styleId === 'moderate' || styleId === 'intense') return `url(#${uid}-grad-${idx % palette.swatches.length})`;
    return hex;
  };
  const getTextColor = (idx: number) => (styleId === 'outline' ? mixColor(colorAt(idx), '#0f172a', 0.35) : palette.textColor);
  const getSubColor = (idx: number) =>
    styleId === 'outline' ? mixColor(colorAt(idx), '#0f172a', 0.2) : 'rgba(255,255,255,0.88)';
  const getStroke = (idx: number) =>
    styleId === 'outline'
      ? colorAt(idx)
      : styleId === 'intense'
      ? '#ffffff'
      : styleId === 'moderate'
      ? mixColor(colorAt(idx), '#000000', 0.16)
      : 'rgba(255,255,255,0.22)';
  const getFilterAttr = () =>
    styleId === 'subtle' || styleId === 'moderate' || styleId === 'intense' || styleId === 'inset-3d'
      ? `filter="url(#${uid}-shadow)"`
      : '';

  const drawShapeBox = (
    x: number,
    y: number,
    w: number,
    h: number,
    rx: number,
    idx: number,
    extra = ''
  ) => {
    const baseHex = colorAt(idx);
    let out = '';
    if (styleId === 'inset-3d') {
      out += `<rect x="${x}" y="${y + 5}" width="${w}" height="${h}" rx="${rx}" fill="${mixColor(baseHex, '#000000', 0.35)}" />`;
    }
    out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${getFill(idx)}" stroke="${getStroke(idx)}" stroke-width="${styleId === 'outline' ? 2 : styleId === 'intense' ? 2 : 1}" ${getFilterAttr()} ${extra}/>`;
    if (styleId === 'intense') {
      out += `<rect x="${x + 2}" y="${y + 2}" width="${Math.max(4, w - 4)}" height="${Math.max(4, h * 0.42)}" rx="${Math.max(2, rx - 2)}" fill="rgba(255,255,255,0.16)" pointer-events="none"/>`;
    }
    return out;
  };

  let W = 680;
  let H = 260;
  let body = '';

  const displayNodes = rtl && config.category !== 'hierarchy' ? [...nodes].reverse() : nodes;

  switch (config.layoutId) {
    // ================= LISTS =================
    case 'basic-block-list': {
      const count = displayNodes.length;
      const cols = count <= 3 ? count : count === 4 ? 2 : 3;
      const rows = Math.ceil(count / cols);
      W = 680;
      H = Math.max(170, rows * 96 + 32);
      const padX = 20;
      const padY = 18;
      const gap = 14;
      const cellW = (W - padX * 2 - gap * (cols - 1)) / cols;
      const cellH = (H - padY * 2 - gap * (rows - 1)) / rows;
      displayNodes.forEach((n, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = padX + col * (cellW + gap);
        const y = padY + row * (cellH + gap);
        body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(n.id)}">`;
        body += drawShapeBox(x, y, cellW, cellH, 12, idx);
        body += renderSvgTextBlock(
          x + cellW / 2,
          y + cellH / 2,
          n.text,
          n.subtext,
          getTextColor(idx),
          getSubColor(idx),
          Math.max(12, Math.floor(cellW / 8.5)),
          compact ? 12 : 14,
          11
        );
        body += `</g>`;
      });
      break;
    }

    case 'horizontal-bullet-list': {
      const count = Math.max(1, displayNodes.length);
      W = 680;
      H = 230;
      const pad = 16;
      const gap = 12;
      const cardW = (W - pad * 2 - gap * (count - 1)) / count;
      const cardH = H - pad * 2;
      displayNodes.forEach((n, idx) => {
        const x = pad + idx * (cardW + gap);
        const y = pad;
        const hex = colorAt(idx);
        body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(n.id)}">`;
        body += `<rect x="${x}" y="${y}" width="${cardW}" height="${cardH}" rx="12" fill="${mixColor(hex, '#ffffff', 0.91)}" stroke="${mixColor(hex, '#cbd5e1', 0.45)}" stroke-width="1.2" ${getFilterAttr()}/>`;
        body += drawShapeBox(x, y, cardW, 46, 12, idx);
        body += `<rect x="${x}" y="${y + 34}" width="${cardW}" height="12" fill="${getFill(idx)}" />`;
        body += renderSvgTextBlock(
          x + cardW / 2,
          y + 23,
          n.text,
          undefined,
          getTextColor(idx),
          getSubColor(idx),
          Math.max(10, Math.floor(cardW / 9)),
          13,
          10
        );
        const bullets = [
          ...(n.subtext ? [n.subtext] : []),
          ...(n.children ? n.children.map((c) => c.text) : []),
        ].slice(0, 4);
        bullets.forEach((b, bIdx) => {
          const by = y + 72 + bIdx * 30;
          body += `<circle cx="${x + 16}" cy="${by - 3}" r="3" fill="${hex}" />`;
          body += `<text x="${x + 25}" y="${by}" fill="#1e293b" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="500">${escapeXml(wrapLines(b, Math.max(11, Math.floor(cardW / 8.5)), 1)[0])}</text>`;
        });
        body += `</g>`;
      });
      break;
    }

    case 'vertical-box-list':
    case 'stacked-list': {
      const count = displayNodes.length;
      W = 680;
      H = Math.max(190, count * 64 + 28);
      const padX = 22;
      const rowH = 52;
      const gap = 12;
      displayNodes.forEach((n, idx) => {
        const y = 16 + idx * (rowH + gap);
        const hex = colorAt(idx);
        const isRibbon = config.layoutId === 'stacked-list';
        const leftW = isRibbon ? 185 : 54;
        const cardX = rtl ? padX : padX + leftW + 10;
        const cardW = W - padX * 2 - leftW - 10;
        const badgeX = rtl ? W - padX - leftW : padX;

        body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(n.id)}">`;
        body += drawShapeBox(badgeX, y, leftW, rowH, 10, idx);
        if (isRibbon) {
          body += renderSvgTextBlock(
            badgeX + leftW / 2,
            y + rowH / 2,
            n.text,
            undefined,
            getTextColor(idx),
            getSubColor(idx),
            20,
            13
          );
        } else {
          body += `<text x="${badgeX + leftW / 2}" y="${y + rowH / 2 + 5}" text-anchor="middle" fill="${getTextColor(idx)}" font-family="Inter, system-ui, sans-serif" font-size="16" font-weight="700">${idx + 1}</text>`;
        }

        body += `<rect x="${cardX}" y="${y}" width="${cardW}" height="${rowH}" rx="10" fill="${mixColor(hex, '#ffffff', 0.9)}" stroke="${mixColor(hex, '#94a3b8', 0.4)}" stroke-width="1.2"/>`;
        body += renderSvgTextBlock(
          cardX + cardW / 2,
          y + rowH / 2,
          isRibbon ? n.subtext || n.text : n.text,
          isRibbon ? n.children?.[0]?.text : n.subtext,
          '#0f172a',
          '#475569',
          46,
          13,
          11
        );
        body += `</g>`;
      });
      break;
    }

    // ================= PROCESS =================
    case 'basic-process': {
      const count = displayNodes.length;
      W = 680;
      H = 190;
      const padX = 18;
      const arrowGap = 28;
      const boxW = Math.max(70, (W - padX * 2 - arrowGap * (count - 1)) / count);
      const boxH = 104;
      const boxY = (H - boxH) / 2;
      displayNodes.forEach((n, idx) => {
        const x = padX + idx * (boxW + arrowGap);
        body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(n.id)}">`;
        body += drawShapeBox(x, boxY, boxW, boxH, 12, idx);
        body += renderSvgTextBlock(
          x + boxW / 2,
          boxY + boxH / 2,
          n.text,
          n.subtext,
          getTextColor(idx),
          getSubColor(idx),
          Math.max(9, Math.floor(boxW / 8.5)),
          13,
          10.5
        );
        body += `</g>`;
        if (idx < count - 1) {
          const ax1 = rtl ? x + boxW + arrowGap - 4 : x + boxW + 4;
          const ax2 = rtl ? x + boxW + 4 : x + boxW + arrowGap - 4;
          body += `<line x1="${ax1}" y1="${H / 2}" x2="${ax2}" y2="${H / 2}" stroke="${palette.connectorColor}" stroke-width="2.5" marker-end="url(#${uid}-arrow)" />`;
        }
      });
      break;
    }

    case 'chevron-process': {
      const count = displayNodes.length;
      W = 680;
      H = 180;
      const padX = 14;
      const gap = 6;
      const segW = (W - padX * 2 - gap * (count - 1)) / count;
      const segH = 106;
      const y = (H - segH) / 2;
      const notch = Math.min(20, segW * 0.18);
      displayNodes.forEach((n, idx) => {
        const x = padX + idx * (segW + gap);
        const pts = rtl
          ? `${x + notch},${y} ${x + segW},${y} ${x + segW - notch},${y + segH / 2} ${x + segW},${y + segH} ${x + notch},${y + segH} ${x},${y + segH / 2}`
          : `${x},${y} ${x + segW - notch},${y} ${x + segW},${y + segH / 2} ${x + segW - notch},${y + segH} ${x},${y + segH} ${idx === 0 ? x : x + notch},${y + segH / 2}`;
        body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(n.id)}">`;
        if (styleId === 'inset-3d') {
          const ptsShadow = pts
            .split(' ')
            .map((p) => {
              const [px, py] = p.split(',').map(Number);
              return `${px},${py + 5}`;
            })
            .join(' ');
          body += `<polygon points="${ptsShadow}" fill="${mixColor(colorAt(idx), '#000000', 0.35)}" />`;
        }
        body += `<polygon points="${pts}" fill="${getFill(idx)}" stroke="${getStroke(idx)}" stroke-width="${styleId === 'outline' ? 2 : 1.2}" stroke-linejoin="round" ${getFilterAttr()} />`;
        body += renderSvgTextBlock(
          x + segW / 2 + (idx === 0 ? 0 : rtl ? -2 : 4),
          y + segH / 2,
          n.text,
          n.subtext,
          getTextColor(idx),
          getSubColor(idx),
          Math.max(8, Math.floor((segW - notch) / 8.5)),
          13,
          10.5
        );
        body += `</g>`;
      });
      break;
    }

    case 'arrow-ribbon-process': {
      const count = displayNodes.length;
      W = 680;
      H = 200;
      const yLine = H / 2 - 12;
      body += `<line x1="${rtl ? 645 : 35}" y1="${yLine}" x2="${rtl ? 35 : 645}" y2="${yLine}" stroke="${palette.connectorColor}" stroke-width="4" stroke-linecap="round" marker-end="url(#${uid}-arrow)" />`;
      const step = (W - 96) / Math.max(1, count);
      displayNodes.forEach((n, idx) => {
        const cx = 48 + step * idx + step / 2;
        const hex = colorAt(idx);
        body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(n.id)}">`;
        body += `<circle cx="${cx}" cy="${yLine}" r="24" fill="${getFill(idx)}" stroke="#ffffff" stroke-width="3" ${getFilterAttr()}/>`;
        body += `<text x="${cx}" y="${yLine + 6}" text-anchor="middle" fill="${getTextColor(idx)}" font-family="Inter, system-ui, sans-serif" font-size="15" font-weight="700">${idx + 1}</text>`;
        body += `<rect x="${cx - Math.min(72, step / 2 - 4)}" y="${yLine + 34}" width="${Math.min(144, step - 8)}" height="54" rx="8" fill="${mixColor(hex, '#ffffff', 0.9)}" stroke="${mixColor(hex, '#94a3b8', 0.45)}" />`;
        body += renderSvgTextBlock(cx, yLine + 61, n.text, n.subtext, '#0f172a', '#475569', 14, 12, 10);
        body += `</g>`;
      });
      break;
    }

    case 'vertical-process': {
      const count = displayNodes.length;
      W = 680;
      H = Math.max(220, count * 72 + 24);
      const boxW = 460;
      const boxX = (W - boxW) / 2;
      const boxH = 48;
      const gap = 22;
      displayNodes.forEach((n, idx) => {
        const y = 16 + idx * (boxH + gap);
        body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(n.id)}">`;
        body += drawShapeBox(boxX, y, boxW, boxH, 10, idx);
        body += renderSvgTextBlock(boxX + boxW / 2, y + boxH / 2, n.text, n.subtext, getTextColor(idx), getSubColor(idx), 44, 13, 11);
        body += `</g>`;
        if (idx < count - 1) {
          body += `<line x1="${W / 2}" y1="${y + boxH + 2}" x2="${W / 2}" y2="${y + boxH + gap - 3}" stroke="${palette.connectorColor}" stroke-width="2.2" marker-end="url(#${uid}-arrow)" />`;
        }
      });
      break;
    }

    case 'step-up-process': {
      const count = displayNodes.length;
      W = 680;
      H = 240;
      const padX = 24;
      const stepW = (W - padX * 2 - (count - 1) * 12) / count;
      const stepH = 54;
      displayNodes.forEach((n, idx) => {
        const x = padX + idx * (stepW + 12);
        const yFactor = rtl ? idx : count - 1 - idx;
        const y = 26 + (yFactor / Math.max(1, count - 1)) * (H - stepH - 52);
        body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(n.id)}">`;
        body += drawShapeBox(x, y, stepW, stepH, 10, idx);
        body += renderSvgTextBlock(x + stepW / 2, y + stepH / 2, n.text, n.subtext, getTextColor(idx), getSubColor(idx), Math.max(9, Math.floor(stepW / 8.5)), 12.5, 10);
        body += `</g>`;
      });
      break;
    }

    // ================= CYCLE =================
    case 'basic-cycle':
    case 'text-cycle': {
      const count = displayNodes.length;
      W = 680;
      H = 310;
      const cx = W / 2;
      const cy = H / 2;
      const rx = 185;
      const ry = 104;
      body += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${palette.connectorColor}" stroke-width="2.2" stroke-dasharray="6 5" opacity="0.7" />`;
      if (config.layoutId === 'text-cycle') {
        body += `<circle cx="${cx}" cy="${cy}" r="48" fill="${mixColor(colorAt(0), '#ffffff', 0.88)}" stroke="${colorAt(0)}" stroke-width="2" />`;
        body += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#0f172a" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="700">${escapeXml(config.title || 'Core Cycle')}</text>`;
      }
      displayNodes.forEach((n, idx) => {
        const angle = ((rtl ? -1 : 1) * (idx * 2 * Math.PI)) / count - Math.PI / 2;
        const nx = cx + Math.cos(angle) * rx;
        const ny = cy + Math.sin(angle) * ry;
        const bw = 132;
        const bh = 54;
        body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(n.id)}">`;
        body += drawShapeBox(nx - bw / 2, ny - bh / 2, bw, bh, 27, idx);
        body += renderSvgTextBlock(nx, ny, n.text, n.subtext, getTextColor(idx), getSubColor(idx), 15, 12.5, 10);
        body += `</g>`;
      });
      break;
    }

    case 'segmented-cycle': {
      const count = Math.max(2, displayNodes.length);
      W = 680;
      H = 300;
      const cx = W / 2;
      const cy = H / 2;
      const outerR = 122;
      const innerR = 54;
      const gapAngle = 0.06;
      displayNodes.forEach((n, idx) => {
        const slice = (Math.PI * 2) / count;
        const start = idx * slice - Math.PI / 2 + gapAngle / 2;
        const end = (idx + 1) * slice - Math.PI / 2 - gapAngle / 2;
        const x1o = cx + Math.cos(start) * outerR;
        const y1o = cy + Math.sin(start) * outerR;
        const x2o = cx + Math.cos(end) * outerR;
        const y2o = cy + Math.sin(end) * outerR;
        const x1i = cx + Math.cos(end) * innerR;
        const y1i = cy + Math.sin(end) * innerR;
        const x2i = cx + Math.cos(start) * innerR;
        const y2i = cy + Math.sin(start) * innerR;
        const largeArc = end - start > Math.PI ? 1 : 0;
        const d = `M ${x1o.toFixed(1)} ${y1o.toFixed(1)} A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2o.toFixed(1)} ${y2o.toFixed(1)} L ${x1i.toFixed(1)} ${y1i.toFixed(1)} A ${innerR} ${innerR} 0 ${largeArc} 0 ${x2i.toFixed(1)} ${y2i.toFixed(1)} Z`;
        body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(n.id)}">`;
        body += `<path d="${d}" fill="${getFill(idx)}" stroke="${getStroke(idx)}" stroke-width="1.5" ${getFilterAttr()} />`;
        const mid = (start + end) / 2;
        const lr = (outerR + innerR) / 2;
        const tx = cx + Math.cos(mid) * (outerR + 58);
        const ty = cy + Math.sin(mid) * (outerR + 22);
        const lx = cx + Math.cos(mid) * lr;
        const ly = cy + Math.sin(mid) * lr;
        body += `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="12" fill="rgba(255,255,255,0.22)" />`;
        body += `<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" fill="${getTextColor(idx)}" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700">${idx + 1}</text>`;
        const anchor = Math.cos(mid) > 0.2 ? 'start' : Math.cos(mid) < -0.2 ? 'end' : 'middle';
        body += renderSvgTextBlock(tx, ty, n.text, n.subtext, '#0f172a', '#475569', 16, 12, 10, anchor);
        body += `</g>`;
      });
      body += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#334155" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="700">${escapeXml(wrapLines(config.title || 'Cycle', 12, 1)[0])}</text>`;
      break;
    }

    case 'radial-cycle':
    case 'converging-radial': {
      const centerNode = displayNodes[0];
      const satNodes = displayNodes.length > 1 ? displayNodes.slice(1) : displayNodes;
      W = 680;
      H = 300;
      const cx = W / 2;
      const cy = H / 2;
      const rx = 205;
      const ry = 105;
      satNodes.forEach((n, idx) => {
        const angle = (idx * Math.PI * 2) / satNodes.length - Math.PI / 2;
        const sx = cx + Math.cos(angle) * rx;
        const sy = cy + Math.sin(angle) * ry;
        const isConverging = config.layoutId === 'converging-radial';
        body += `<line x1="${isConverging ? sx : cx}" y1="${isConverging ? sy : cy}" x2="${isConverging ? cx : sx}" y2="${isConverging ? cy : sy}" stroke="${palette.connectorColor}" stroke-width="2" marker-end="url(#${uid}-arrow)" />`;
        body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(n.id)}">`;
        body += drawShapeBox(sx - 68, sy - 26, 136, 52, 26, idx + 1);
        body += renderSvgTextBlock(sx, sy, n.text, n.subtext, getTextColor(idx + 1), getSubColor(idx + 1), 15, 12, 10);
        body += `</g>`;
      });
      body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(centerNode.id)}">`;
      body += `<circle cx="${cx}" cy="${cy}" r="54" fill="${getFill(0)}" stroke="#ffffff" stroke-width="3" ${getFilterAttr()} />`;
      body += renderSvgTextBlock(cx, cy, centerNode.text, centerNode.subtext, getTextColor(0), getSubColor(0), 12, 13, 10);
      body += `</g>`;
      break;
    }

    // ================= HIERARCHY =================
    case 'org-chart':
    case 'horizontal-hierarchy':
    case 'labeled-hierarchy': {
      const root = nodes[0];
      const children = root.children || [];
      const assistants = children.filter((c) => c.isAssistant);
      const regularSubs = children.filter((c) => !c.isAssistant);
      const colItems = regularSubs.length > 0 ? regularSubs : [];

      if (config.layoutId === 'horizontal-hierarchy') {
        const totalLeaves = Math.max(1, colItems.reduce((acc, c) => acc + Math.max(1, c.children?.length || 0), 0));
        W = 680;
        H = Math.max(240, totalLeaves * 58 + 30);
        const rootW = 148;
        const rootH = 56;
        const rootX = rtl ? W - 20 - rootW : 20;
        const rootY = H / 2 - rootH / 2;
        body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(root.id)}">`;
        body += drawShapeBox(rootX, rootY, rootW, rootH, 10, 0);
        body += renderSvgTextBlock(rootX + rootW / 2, rootY + rootH / 2, root.text, root.subtext, getTextColor(0), getSubColor(0), 15, 13, 10);
        body += `</g>`;

        let cursorLeaf = 0;
        const lvl2X = rtl ? W - 210 - 150 : 210;
        const lvl3X = rtl ? 24 : 410;
        colItems.forEach((child, cIdx) => {
          const subKids = child.children || [];
          const span = Math.max(1, subKids.length);
          const midLeaf = cursorLeaf + (span - 1) / 2;
          const cy = 22 + (midLeaf / Math.max(1, totalLeaves - 1 || 1)) * (H - 94) + 22;
          body += `<path d="M ${rtl ? rootX : rootX + rootW} ${H / 2} C ${W * 0.35} ${H / 2}, ${W * 0.3} ${cy}, ${rtl ? lvl2X + 150 : lvl2X} ${cy}" fill="none" stroke="${palette.connectorColor}" stroke-width="1.8" />`;
          body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(child.id)}">`;
          body += drawShapeBox(lvl2X, cy - 22, 150, 44, 9, cIdx + 1);
          body += renderSvgTextBlock(lvl2X + 75, cy, child.text, child.subtext, getTextColor(cIdx + 1), getSubColor(cIdx + 1), 16, 12, 9.5);
          body += `</g>`;

          subKids.forEach((gk, gIdx) => {
            const gy = 22 + ((cursorLeaf + gIdx) / Math.max(1, totalLeaves - 1 || 1)) * (H - 94) + 22;
            body += `<path d="M ${rtl ? lvl2X : lvl2X + 150} ${cy} C ${W * 0.65} ${cy}, ${W * 0.6} ${gy}, ${rtl ? lvl3X + 210 : lvl3X} ${gy}" fill="none" stroke="${palette.connectorColor}" stroke-width="1.5" opacity="0.85" />`;
            body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(gk.id)}">`;
            body += drawShapeBox(lvl3X, gy - 20, 210, 40, 8, cIdx + 1);
            body += renderSvgTextBlock(lvl3X + 105, gy, gk.text, gk.subtext, getTextColor(cIdx + 1), getSubColor(cIdx + 1), 22, 11.5, 9.5);
            body += `</g>`;
          });
          cursorLeaf += span;
        });
      } else {
        // Top-down Org Chart or Table Hierarchy
        const maxGrand = Math.max(0, ...colItems.map((c) => c.children?.length || 0));
        W = 680;
        const lvl2Y = 104 + (assistants.length > 0 ? 48 : 0);
        H = Math.max(240, lvl2Y + 80 + maxGrand * 56);
        const rootW = 196;
        const rootH = 52;
        const rootX = W / 2 - rootW / 2;
        const rootY = 18;

        body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(root.id)}">`;
        body += drawShapeBox(rootX, rootY, rootW, rootH, 10, 0);
        body += renderSvgTextBlock(W / 2, rootY + rootH / 2, root.text, root.subtext, getTextColor(0), getSubColor(0), 21, 13.5, 10.5);
        body += `</g>`;

        if (assistants.length > 0) {
          const asstY = rootY + rootH + 14;
          const asstW = 152;
          const asstX = W / 2 + 44;
          body += `<polyline points="${W / 2},${rootY + rootH} ${W / 2},${asstY + 20} ${asstX},${asstY + 20}" fill="none" stroke="${palette.connectorColor}" stroke-width="1.8" stroke-dasharray="4 3" />`;
          body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(assistants[0].id)}">`;
          body += drawShapeBox(asstX, asstY, asstW, 40, 8, 5);
          body += renderSvgTextBlock(asstX + asstW / 2, asstY + 20, assistants[0].text, assistants[0].subtext, getTextColor(5), getSubColor(5), 16, 11.5, 9.5);
          body += `</g>`;
        }

        if (colItems.length > 0) {
          const orderedCols = rtl ? [...colItems].reverse() : colItems;
          const padX = 24;
          const gap = 16;
          const colW = Math.min(200, (W - padX * 2 - gap * (orderedCols.length - 1)) / orderedCols.length);
          const totalRowW = orderedCols.length * colW + (orderedCols.length - 1) * gap;
          const startX = (W - totalRowW) / 2;
          const busY = lvl2Y - 18;

          body += `<line x1="${W / 2}" y1="${rootY + rootH}" x2="${W / 2}" y2="${busY}" stroke="${palette.connectorColor}" stroke-width="2" />`;
          if (orderedCols.length > 1) {
            body += `<line x1="${startX + colW / 2}" y1="${busY}" x2="${startX + totalRowW - colW / 2}" y2="${busY}" stroke="${palette.connectorColor}" stroke-width="2" />`;
          }

          orderedCols.forEach((child, idx) => {
            const cx = startX + idx * (colW + gap) + colW / 2;
            const cColorIdx = idx + 1;
            body += `<line x1="${cx}" y1="${busY}" x2="${cx}" y2="${lvl2Y}" stroke="${palette.connectorColor}" stroke-width="2" />`;
            body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(child.id)}">`;
            body += drawShapeBox(cx - colW / 2, lvl2Y, colW, 48, 9, cColorIdx);
            body += renderSvgTextBlock(cx, lvl2Y + 24, child.text, child.subtext, getTextColor(cColorIdx), getSubColor(cColorIdx), Math.max(12, Math.floor(colW / 8.5)), 12.5, 10);
            body += `</g>`;

            const subKids = child.children || [];
            subKids.forEach((gk, gIdx) => {
              const gy = lvl2Y + 66 + gIdx * 52;
              const lineStartY = gIdx === 0 ? lvl2Y + 48 : gy - 12;
              body += `<line x1="${cx}" y1="${lineStartY}" x2="${cx}" y2="${gy}" stroke="${palette.connectorColor}" stroke-width="1.6" />`;
              body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(gk.id)}">`;
              body += drawShapeBox(cx - colW / 2 + 8, gy, colW - 16, 42, 8, cColorIdx);
              body += renderSvgTextBlock(cx, gy + 21, gk.text, gk.subtext, getTextColor(cColorIdx), getSubColor(cColorIdx), Math.max(10, Math.floor((colW - 16) / 8.5)), 11.5, 9.5);
              body += `</g>`;
            });
          });
        }
      }
      break;
    }

    // ================= RELATIONSHIP =================
    case 'basic-venn': {
      const count = Math.min(4, Math.max(2, displayNodes.length));
      W = 680;
      H = 290;
      const cx = W / 2;
      const cy = H / 2 + 8;
      const r = count === 2 ? 96 : 86;
      const spread = count === 2 ? 62 : 58;
      displayNodes.slice(0, 4).forEach((n, idx) => {
        const angle = (idx * Math.PI * 2) / count - Math.PI / 2;
        const nx = cx + Math.cos(angle) * spread;
        const ny = cy + Math.sin(angle) * spread;
        const hex = colorAt(idx);
        body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(n.id)}">`;
        body += `<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="${r}" fill="${hex}" fill-opacity="0.46" stroke="${mixColor(hex, '#0f172a', 0.25)}" stroke-width="2" />`;
        const labelX = cx + Math.cos(angle) * (spread + 26);
        const labelY = cy + Math.sin(angle) * (spread + 20);
        body += renderSvgTextBlock(labelX, labelY, n.text, n.subtext, '#0f172a', '#1e293b', 14, 13, 10.5);
        body += `</g>`;
      });
      break;
    }

    case 'balance-relationship': {
      const leftN = displayNodes[0] || { id: '', text: 'Option A', subtext: '' };
      const rightN = displayNodes[1] || displayNodes[0];
      W = 680;
      H = 240;
      body += `<polygon points="${W / 2 - 28},${H - 22} ${W / 2 + 28},${H - 22} ${W / 2},${H - 96}" fill="${palette.connectorColor}" />`;
      body += `<line x1="120" y1="126" x2="${W - 120}" y2="126" stroke="${palette.connectorColor}" stroke-width="6" stroke-linecap="round" />`;
      body += leftN.id ? `<g class="prodoc-smartart-node" data-node-id="${escapeXml(leftN.id)}">` : '<g>';
      body += drawShapeBox(64, 46, 210, 72, 12, 0);
      body += renderSvgTextBlock(169, 82, leftN.text, leftN.subtext, getTextColor(0), getSubColor(0), 22, 14, 11);
      body += `</g>`;
      body += rightN?.id ? `<g class="prodoc-smartart-node" data-node-id="${escapeXml(rightN.id)}">` : '<g>';
      body += drawShapeBox(W - 274, 46, 210, 72, 12, 1);
      body += renderSvgTextBlock(W - 169, 82, rightN.text, rightN.subtext, getTextColor(1), getSubColor(1), 22, 14, 11);
      body += `</g>`;
      break;
    }

    case 'gear-relationship': {
      const count = Math.min(4, displayNodes.length);
      W = 680;
      H = 230;
      const startX = W / 2 - ((count - 1) * 145) / 2;
      displayNodes.slice(0, 4).forEach((n, idx) => {
        const gx = startX + idx * 145;
        const gy = idx % 2 === 0 ? 105 : 132;
        const r = 56;
        let teeth = '';
        for (let t = 0; t < 10; t++) {
          const ang = (t * 36);
          teeth += `<rect x="${gx - 7}" y="${gy - r - 9}" width="14" height="14" rx="2" fill="${colorAt(idx)}" transform="rotate(${ang} ${gx} ${gy})" />`;
        }
        body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(n.id)}">`;
        body += teeth;
        body += `<circle cx="${gx}" cy="${gy}" r="${r}" fill="${getFill(idx)}" stroke="#ffffff" stroke-width="2.5" ${getFilterAttr()} />`;
        body += renderSvgTextBlock(gx, gy, n.text, n.subtext, getTextColor(idx), getSubColor(idx), 12, 12, 9.5);
        body += `</g>`;
      });
      break;
    }

    // ================= MATRIX =================
    case 'basic-matrix':
    case 'titled-matrix': {
      const quads = displayNodes.slice(0, 4);
      while (quads.length < 4) {
        quads.push({ id: `pad-${quads.length}`, text: `Quadrant ${quads.length + 1}` });
      }
      W = 680;
      H = 290;
      const topPad = config.layoutId === 'titled-matrix' ? 48 : 20;
      if (config.layoutId === 'titled-matrix') {
        body += `<rect x="70" y="14" width="540" height="26" rx="8" fill="${mixColor(colorAt(0), '#ffffff', 0.85)}" stroke="${colorAt(0)}" stroke-width="1" />`;
        body += `<text x="340" y="31" text-anchor="middle" fill="#0f172a" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="700">${escapeXml(config.title || 'Strategic Matrix')}</text>`;
      }
      const gap = 12;
      const qW = 258;
      const qH = (H - topPad - 20 - gap) / 2;
      const leftX = W / 2 - qW - gap / 2;
      const rightX = W / 2 + gap / 2;
      const coords = [
        [leftX, topPad],
        [rightX, topPad],
        [leftX, topPad + qH + gap],
        [rightX, topPad + qH + gap],
      ];
      quads.forEach((q, idx) => {
        const [qx, qy] = coords[idx];
        const isRealNode = !q.id.startsWith('pad-');
        body += isRealNode ? `<g class="prodoc-smartart-node" data-node-id="${escapeXml(q.id)}">` : '<g>';
        body += drawShapeBox(qx, qy, qW, qH, 12, idx);
        body += renderSvgTextBlock(qx + qW / 2, qy + qH / 2, q.text, q.subtext, getTextColor(idx), getSubColor(idx), 25, 13.5, 11);
        body += `</g>`;
      });
      // Center badge
      const centerY = topPad + qH + gap / 2;
      body += `<circle cx="${W / 2}" cy="${centerY}" r="28" fill="#ffffff" stroke="${palette.connectorColor}" stroke-width="2.5" />`;
      body += `<text x="${W / 2}" y="${centerY + 4}" text-anchor="middle" fill="#0f172a" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">CORE</text>`;
      break;
    }

    // ================= PYRAMID =================
    case 'basic-pyramid':
    case 'inverted-pyramid': {
      const tiers = displayNodes.slice(0, 6);
      const count = Math.max(1, tiers.length);
      W = 680;
      H = Math.max(230, count * 56 + 32);
      const inverted = config.layoutId === 'inverted-pyramid';
      const topY = 18;
      const totalH = H - 36;
      const gap = 5;
      const tierH = (totalH - gap * (count - 1)) / count;
      const maxHalf = 225;
      const minHalf = 54;

      tiers.forEach((n, idx) => {
        const y0 = topY + idx * (tierH + gap);
        const y1 = y0 + tierH;
        const fracTop = idx / count;
        const fracBot = (idx + 1) / count;
        const halfTop = inverted
          ? maxHalf - fracTop * (maxHalf - minHalf)
          : minHalf + fracTop * (maxHalf - minHalf);
        const halfBot = inverted
          ? maxHalf - fracBot * (maxHalf - minHalf)
          : minHalf + fracBot * (maxHalf - minHalf);
        const pts = `${(W / 2 - halfTop).toFixed(1)},${y0.toFixed(1)} ${(W / 2 + halfTop).toFixed(1)},${y0.toFixed(1)} ${(W / 2 + halfBot).toFixed(1)},${y1.toFixed(1)} ${(W / 2 - halfBot).toFixed(1)},${y1.toFixed(1)}`;
        body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(n.id)}">`;
        body += `<polygon points="${pts}" fill="${getFill(idx)}" stroke="${getStroke(idx)}" stroke-width="1.5" stroke-linejoin="round" ${getFilterAttr()} />`;
        body += renderSvgTextBlock(
          W / 2,
          (y0 + y1) / 2,
          n.text,
          n.subtext,
          getTextColor(idx),
          getSubColor(idx),
          Math.max(12, Math.floor((halfTop + halfBot) / 9)),
          13,
          10.5
        );
        body += `</g>`;
      });
      break;
    }

    // ================= TIMELINE & PICTURE =================
    case 'picture-accent-list':
    case 'timeline-process': {
      const count = displayNodes.length;
      W = 680;
      H = 240;
      const yAxis = H / 2;
      body += `<line x1="28" y1="${yAxis}" x2="${W - 28}" y2="${yAxis}" stroke="${palette.connectorColor}" stroke-width="3.5" stroke-linecap="round" />`;
      const step = (W - 76) / Math.max(1, count);
      displayNodes.forEach((n, idx) => {
        const cx = 38 + idx * step + step / 2;
        const isAbove = config.layoutId === 'picture-accent-list' ? idx % 2 === 0 : true;
        const cardW = Math.min(148, step - 8);
        const cardH = 62;
        const cardY = isAbove ? yAxis - cardH - 22 : yAxis + 22;
        body += `<g class="prodoc-smartart-node" data-node-id="${escapeXml(n.id)}">`;
        body += `<line x1="${cx}" y1="${yAxis}" x2="${cx}" y2="${isAbove ? cardY + cardH : cardY}" stroke="${colorAt(idx)}" stroke-width="2" />`;
        body += `<circle cx="${cx}" cy="${yAxis}" r="11" fill="${getFill(idx)}" stroke="#ffffff" stroke-width="2.5" />`;
        body += `<text x="${cx}" y="${yAxis + 4}" text-anchor="middle" fill="${getTextColor(idx)}" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">${idx + 1}</text>`;
        body += drawShapeBox(cx - cardW / 2, cardY, cardW, cardH, 10, idx);
        body += renderSvgTextBlock(cx, cardY + cardH / 2, n.text, n.subtext, getTextColor(idx), getSubColor(idx), Math.max(10, Math.floor(cardW / 8.5)), 12, 10);
        body += `</g>`;
      });
      break;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" style="display:block;width:100%;height:auto;max-width:100%;font-family:Inter,system-ui,sans-serif;" role="img" aria-label="${escapeXml(config.title || getLayoutDef(config.layoutId).name)}"><defs>${defsParts.join('')}</defs>${body}</svg>`;
}

export function renderSmartArtPreviewSVG(layoutId: SmartArtLayoutId, paletteId: SmartArtPaletteId = 'colorful-accent'): string {
  const previewConfig: SmartArtConfig = {
    id: `preview-${layoutId}`,
    layoutId,
    category: getLayoutDef(layoutId).category,
    paletteId,
    styleId: 'subtle',
    rtl: false,
    title: getLayoutDef(layoutId).name,
    nodes: createDefaultNodesForLayout(layoutId),
  };
  return renderSmartArtSVG(previewConfig, true);
}

export function createSmartArtHTML(config: SmartArtConfig): string {
  const encoded = encodeURIComponent(JSON.stringify(config));
  const svg = renderSmartArtSVG(config);
  const widthStyle = config.widthPx ? `width:${Math.max(220, config.widthPx)}px;max-width:100%;` : 'width:100%;max-width:100%;';
  return `<div class="prodoc-smartart" contenteditable="false" data-smartart="true" data-smartart-id="${escapeXml(config.id)}" data-smartart-config="${encoded}" style="${widthStyle}">${svg}<span class="prodoc-smartart-edit-hint no-print">SmartArt · Click to Edit</span></div><p><br></p>`;
}

export function parseSmartArtFromElement(el: HTMLElement | null): SmartArtConfig | null {
  if (!el) return null;
  const host = el.closest?.('.prodoc-smartart') as HTMLElement | null;
  if (!host) return null;
  const raw = host.getAttribute('data-smartart-config');
  if (!raw) return null;
  try {
    return JSON.parse(decodeURIComponent(raw)) as SmartArtConfig;
  } catch {
    return null;
  }
}

export function updateSmartArtElement(host: HTMLElement, config: SmartArtConfig): void {
  const encoded = encodeURIComponent(JSON.stringify(config));
  host.setAttribute('data-smartart-config', encoded);
  host.setAttribute('data-smartart-id', config.id);
  host.style.width = config.widthPx ? `${Math.max(220, Math.round(config.widthPx))}px` : '100%';
  host.style.maxWidth = '100%';
  const svg = renderSmartArtSVG(config);
  host.innerHTML = `${svg}<span class="prodoc-smartart-edit-hint no-print">SmartArt · Click to Edit</span>`;
}

export function convertSmartArtToTextHTML(config: SmartArtConfig): string {
  const renderList = (nodes: SmartArtNode[]): string => {
    if (!nodes || nodes.length === 0) return '';
    return `<ul>${nodes
      .map((n) => {
        const sub = n.subtext ? ` — <span style="color:#64748b">${escapeXml(n.subtext)}</span>` : '';
        const kids = n.children && n.children.length > 0 ? renderList(n.children) : '';
        return `<li><strong>${escapeXml(n.text)}</strong>${sub}${kids}</li>`;
      })
      .join('')}</ul>`;
  };
  return renderList(config.nodes);
}

export function convertSmartArtToShapesHTML(config: SmartArtConfig): string {
  const svg = renderSmartArtSVG(config);
  return `<div class="prodoc-shape" style="margin:0.75rem 0;max-width:100%;">${svg}</div><p><br></p>`;
}
