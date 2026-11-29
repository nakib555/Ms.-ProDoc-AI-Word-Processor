import React, { useState, useMemo } from 'react';
import { Smile, Search } from 'lucide-react';
import { DropdownButton } from '../common/InsertTools';
import { useInsertTab } from '../InsertTabContext';
import { useEditor } from '../../../../../contexts/EditorContext';
import { MenuPortal } from '../../../common/MenuPortal';

interface VectorIconDef {
  id: string;
  name: string;
  category: 'Business' | 'Arrows' | 'Status' | 'Devices' | 'Science';
  paths: string;
}

const VECTOR_ICONS: VectorIconDef[] = [
  { id: 'briefcase', name: 'Briefcase', category: 'Business', paths: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>' },
  { id: 'trending-up', name: 'Growth', category: 'Business', paths: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>' },
  { id: 'target', name: 'Target', category: 'Business', paths: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>' },
  { id: 'calendar', name: 'Calendar', category: 'Business', paths: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>' },
  { id: 'award', name: 'Award', category: 'Business', paths: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>' },
  { id: 'pie', name: 'Metrics', category: 'Business', paths: '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>' },

  { id: 'arrow-right', name: 'Arrow Right', category: 'Arrows', paths: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>' },
  { id: 'arrow-left', name: 'Arrow Left', category: 'Arrows', paths: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>' },
  { id: 'arrow-up', name: 'Arrow Up', category: 'Arrows', paths: '<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>' },
  { id: 'refresh', name: 'Cycle', category: 'Arrows', paths: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>' },
  { id: 'external', name: 'External', category: 'Arrows', paths: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>' },

  { id: 'check-circle', name: 'Approved', category: 'Status', paths: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>' },
  { id: 'alert-tri', name: 'Warning', category: 'Status', paths: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>' },
  { id: 'info', name: 'Info', category: 'Status', paths: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>' },
  { id: 'star', name: 'Star', category: 'Status', paths: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>' },
  { id: 'shield', name: 'Shield', category: 'Status', paths: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>' },
  { id: 'bell', name: 'Alert', category: 'Status', paths: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>' },

  { id: 'laptop', name: 'Laptop', category: 'Devices', paths: '<path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/>' },
  { id: 'smartphone', name: 'Phone', category: 'Devices', paths: '<rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>' },
  { id: 'globe', name: 'Globe', category: 'Devices', paths: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>' },
  { id: 'mail', name: 'Mail', category: 'Devices', paths: '<rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22 7 12 13 2 7"/>' },
  { id: 'folder', name: 'Folder', category: 'Devices', paths: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/>' },

  { id: 'book', name: 'Book', category: 'Science', paths: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>' },
  { id: 'compass', name: 'Compass', category: 'Science', paths: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>' },
  { id: 'cpu', name: 'Processor', category: 'Science', paths: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/>' },
  { id: 'lightbulb', name: 'Idea', category: 'Science', paths: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>' },
];

const ICON_COLORS = ['#0f172a', '#2563eb', '#059669', '#d97706', '#dc2626', '#7c3aed'];
const ICON_SIZES = [20, 28, 36, 48];

export const IconsTool: React.FC = () => {
  const { executeCommand } = useEditor();
  const { activeMenu, menuPos, triggerElement, closeMenu } = useInsertTab();
  const menuId = 'insert_icons_menu';
  const [query, setQuery] = useState('');
  const [color, setColor] = useState('#2563eb');
  const [size, setSize] = useState(28);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return VECTOR_ICONS;
    return VECTOR_ICONS.filter(
      (i) => i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q)
    );
  }, [query]);

  const insertIcon = (icon: VectorIconDef) => {
    const html = `<span class="prodoc-inline-icon inline-flex items-center align-middle mx-1" contenteditable="false" style="vertical-align: middle;"><svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="max-width: 100%; height: auto; display: inline-block;">${icon.paths}</svg></span>&nbsp;`;
    executeCommand('insertHTML', html);
    closeMenu();
  };

  return (
    <>
      <DropdownButton
        id={menuId}
        icon={Smile}
        label="Icons"
        variant="small"
        iconClassName="text-amber-500"
      />
      <MenuPortal
        id={menuId}
        activeMenu={activeMenu}
        triggerElement={triggerElement}
        menuPos={menuPos}
        closeMenu={closeMenu}
        width={320}
        title="Vector Icons"
      >
        <div className="p-2.5 space-y-2.5">
          <div className="relative">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search icons..."
              className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {ICON_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setColor(hex)}
                  aria-label={`Color ${hex}`}
                  className={`w-4 h-4 rounded-full border ${
                    color === hex ? 'ring-2 ring-indigo-500 ring-offset-1 border-white' : 'border-slate-300'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <div className="flex items-center gap-1">
              {ICON_SIZES.map((s) => (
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

          <div className="grid grid-cols-6 gap-1 max-h-56 overflow-y-auto pr-0.5" onScroll={(e) => e.stopPropagation()}>
            {filtered.map((icon) => (
              <button
                key={icon.id}
                type="button"
                title={`${icon.name} (${icon.category})`}
                onClick={() => insertIcon(icon)}
                onMouseDown={(e) => e.preventDefault()}
                className="h-10 flex items-center justify-center rounded-md border border-transparent hover:border-indigo-300 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/40 transition-colors"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={color}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  dangerouslySetInnerHTML={{ __html: icon.paths }}
                />
              </button>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-6 py-4 text-center text-xs text-slate-400">No matching icons</div>
            )}
          </div>
        </div>
      </MenuPortal>
    </>
  );
};
