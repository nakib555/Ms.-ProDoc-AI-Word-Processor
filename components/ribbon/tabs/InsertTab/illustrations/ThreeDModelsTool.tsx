import React, { useState } from 'react';
import { Box } from 'lucide-react';
import { DropdownButton } from '../common/InsertTools';
import { useInsertTab } from '../InsertTabContext';
import { useEditor } from '../../../../../contexts/EditorContext';
import { MenuPortal } from '../../../common/MenuPortal';

interface Model3DDef {
  id: string;
  name: string;
  renderSvg: (c1: string, c2: string, c3: string, size: number) => string;
}

const MODELS_3D: Model3DDef[] = [
  {
    id: 'iso-cube',
    name: 'Isometric Cube',
    renderSvg: (c1, c2, c3, size) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto;display:block;">
        <polygon points="60,12 104,36 60,60 16,36" fill="${c1}" />
        <polygon points="16,36 60,60 60,108 16,84" fill="${c2}" />
        <polygon points="104,36 60,60 60,108 104,84" fill="${c3}" />
        <polyline points="60,12 104,36 104,84 60,108 16,84 16,36 60,12" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.5"/>
      </svg>`,
  },
  {
    id: 'iso-stack',
    name: 'Layer Stack',
    renderSvg: (c1, c2, c3, size) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto;display:block;">
        <g transform="translate(0,32)"><polygon points="60,20 104,40 60,60 16,40" fill="${c3}" opacity="0.9"/><polygon points="16,40 60,60 60,72 16,52" fill="${c2}"/><polygon points="104,40 60,60 60,72 104,52" fill="${c3}"/></g>
        <g transform="translate(0,14)"><polygon points="60,20 104,40 60,60 16,40" fill="${c2}"/><polygon points="16,40 60,60 60,72 16,52" fill="${c2}"/><polygon points="104,40 60,60 60,72 104,52" fill="${c3}"/></g>
        <g transform="translate(0,-4)"><polygon points="60,20 104,40 60,60 16,40" fill="${c1}"/><polygon points="16,40 60,60 60,72 16,52" fill="${c2}"/><polygon points="104,40 60,60 60,72 104,52" fill="${c3}"/></g>
      </svg>`,
  },
  {
    id: 'iso-pyramid',
    name: '3D Pyramid',
    renderSvg: (c1, c2, c3, size) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto;display:block;">
        <polygon points="60,12 18,92 64,106" fill="${c1}" />
        <polygon points="60,12 64,106 106,86" fill="${c3}" />
        <line x1="60" y1="12" x2="64" y2="106" stroke="rgba(255,255,255,0.5)" stroke-width="1.5"/>
        <ellipse cx="62" cy="108" rx="40" ry="5" fill="${c2}" opacity="0.18" />
      </svg>`,
  },
  {
    id: 'iso-cylinder',
    name: 'Database Drum',
    renderSvg: (c1, c2, c3, size) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto;display:block;">
        <path d="M24,34 L24,88 A36,14 0 0,0 96,88 L96,34 Z" fill="${c2}" />
        <path d="M60,48 L60,102 A36,14 0 0,0 96,88 L96,34 Z" fill="${c3}" opacity="0.7" />
        <ellipse cx="60" cy="34" rx="36" ry="14" fill="${c1}" stroke="rgba(255,255,255,0.5)" stroke-width="1.5"/>
      </svg>`,
  },
  {
    id: 'iso-sphere',
    name: 'Shaded Sphere',
    renderSvg: (c1, c2, c3, size) => {
      const gid = `sp-${c1.replace('#', '')}-${size}`;
      return `<svg width="${size}" height="${size}" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto;display:block;">
        <defs><radialGradient id="${gid}" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.9"/><stop offset="40%" stop-color="${c1}"/><stop offset="100%" stop-color="${c3}"/></radialGradient></defs>
        <ellipse cx="60" cy="106" rx="32" ry="6" fill="${c2}" opacity="0.2" />
        <circle cx="60" cy="58" r="42" fill="url(#${gid})" />
      </svg>`;
    },
  },
  {
    id: 'iso-prism',
    name: 'Crystal Prism',
    renderSvg: (c1, c2, c3, size) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto;display:block;">
        <polygon points="60,10 98,48 60,108" fill="${c3}" />
        <polygon points="60,10 22,48 60,108" fill="${c1}" />
        <polygon points="60,10 42,48 78,48" fill="${c2}" opacity="0.55" />
      </svg>`,
  },
];

const MODEL_THEMES = [
  { id: 'cobalt', name: 'Cobalt', c1: '#60a5fa', c2: '#2563eb', c3: '#1e3a8a' },
  { id: 'emerald', name: 'Emerald', c1: '#34d399', c2: '#059669', c3: '#064e3b' },
  { id: 'violet', name: 'Violet', c1: '#c084fc', c2: '#7c3aed', c3: '#4c1d95' },
  { id: 'amber', name: 'Amber', c1: '#fbbf24', c2: '#d97706', c3: '#78350f' },
];

export const ThreeDModelsTool: React.FC = () => {
  const { executeCommand } = useEditor();
  const { activeMenu, menuPos, triggerElement, closeMenu } = useInsertTab();
  const menuId = 'insert_3d_models_menu';
  const [themeId, setThemeId] = useState('cobalt');
  const [size, setSize] = useState(140);

  const activeTheme = MODEL_THEMES.find((t) => t.id === themeId) || MODEL_THEMES[0];

  const handleInsert = (model: Model3DDef) => {
    const svg = model.renderSvg(activeTheme.c1, activeTheme.c2, activeTheme.c3, size);
    const scalableSvg = svg.replace(`width="${size}" height="${size}"`, 'width="100%" height="100%"');
    const html = `<span class="prodoc-shape prodoc-3d-model" contenteditable="false" style="display: inline-block; width: ${size}px; height: ${size}px; max-width: 100%; vertical-align: middle; margin: 6px;">${scalableSvg}</span>&nbsp;`;
    executeCommand('insertHTML', html);
    closeMenu();
  };

  return (
    <>
      <DropdownButton
        id={menuId}
        icon={Box}
        label="3D Models"
        variant="small"
        iconClassName="text-orange-500 dark:text-orange-400"
      />
      <MenuPortal
        id={menuId}
        activeMenu={activeMenu}
        triggerElement={triggerElement}
        menuPos={menuPos}
        closeMenu={closeMenu}
        width={300}
        title="Isometric 3D Models"
      >
        <div className="p-2.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {MODEL_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  title={t.name}
                  onClick={() => setThemeId(t.id)}
                  className={`w-5 h-5 rounded-full border ${
                    themeId === t.id ? 'ring-2 ring-indigo-500 ring-offset-1 border-white' : 'border-slate-300'
                  }`}
                  style={{ background: `linear-gradient(135deg, ${t.c1}, ${t.c3})` }}
                />
              ))}
            </div>
            <div className="flex items-center gap-1">
              {[100, 140, 200].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={`px-1.5 py-0.5 text-[10px] rounded border tabular-nums ${
                    size === s
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {s}px
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {MODELS_3D.map((model) => (
              <button
                key={model.id}
                type="button"
                onClick={() => handleInsert(model)}
                onMouseDown={(e) => e.preventDefault()}
                className="flex flex-col items-center p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/40 transition-colors"
              >
                <div
                  className="w-14 h-14 flex items-center justify-center"
                  dangerouslySetInnerHTML={{
                    __html: model.renderSvg(activeTheme.c1, activeTheme.c2, activeTheme.c3, 52),
                  }}
                />
                <span className="text-[10px] text-slate-700 dark:text-slate-300 font-medium mt-1 truncate w-full text-center">
                  {model.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </MenuPortal>
    </>
  );
};
