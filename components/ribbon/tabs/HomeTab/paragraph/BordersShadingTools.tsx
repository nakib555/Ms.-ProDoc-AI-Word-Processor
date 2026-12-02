import React, { useState } from 'react';
import { PaintBucket, LayoutGrid, Check } from 'lucide-react';
import { useEditor } from '../../../../../contexts/EditorContext';
import { useHomeTab } from '../HomeTabContext';
import { MenuPortal } from '../../../common/MenuPortal';
import { DropdownToolBtn } from '../common/HomeTools';
import { WordColorPicker } from '../../../../common/WordColorPicker';
import { BorderPreviewSvg, ExtendedBorderPreviewMode } from '../../../../common/WordPreviewIcons';

const PARAGRAPH_BORDER_ITEMS: Array<{
  mode: ExtendedBorderPreviewMode;
  label: string;
  dividerBefore?: boolean;
  action: 'style' | 'hr';
  styles?: Record<string, string>;
}> = [
  { mode: 'bottom', label: 'Bottom Border', action: 'style', styles: { borderBottom: '1px solid #94a3b8' } },
  { mode: 'top', label: 'Top Border', action: 'style', styles: { borderTop: '1px solid #94a3b8' } },
  { mode: 'left', label: 'Left Border', action: 'style', styles: { borderLeft: '3px solid #3b82f6', paddingLeft: '10px' } },
  { mode: 'right', label: 'Right Border', action: 'style', styles: { borderRight: '3px solid #3b82f6', paddingRight: '10px' } },
  { mode: 'none', label: 'No Border', dividerBefore: true, action: 'style', styles: { border: 'none', borderTop: 'none', borderBottom: 'none', borderLeft: 'none', borderRight: 'none' } },
  { mode: 'all', label: 'All Borders', action: 'style', styles: { border: '1px solid #94a3b8', padding: '6px 8px' } },
  { mode: 'outside', label: 'Outside Borders', action: 'style', styles: { border: '1.5px solid #475569', padding: '6px 8px' } },
  { mode: 'topBottom', label: 'Top and Bottom Border', action: 'style', styles: { borderTop: '1px solid #94a3b8', borderBottom: '1px solid #94a3b8', padding: '4px 0' } },
  { mode: 'horizontalLine', label: 'Horizontal Line', dividerBefore: true, action: 'hr' },
];

export const BordersShadingTools: React.FC = () => {
  const { applyBlockStyle, executeCommand } = useEditor();
  const { activeMenu, closeMenu, menuPos, triggerElement } = useHomeTab();
  const [shadingColor, setShadingColor] = useState<string>('transparent');
  const [activeBorder, setActiveBorder] = useState<ExtendedBorderPreviewMode | null>(null);
  const shadingId = 'shading';
  const bordersId = 'borders';

  const handleSelectShading = (color: string) => {
    setShadingColor(color);
    applyBlockStyle({ backgroundColor: color });
    closeMenu();
  };

  const handleBorderSelect = (item: (typeof PARAGRAPH_BORDER_ITEMS)[number]) => {
    setActiveBorder(item.mode);
    if (item.action === 'hr') {
      executeCommand('insertHTML', '<hr /><p><br/></p>');
    } else if (item.styles) {
      applyBlockStyle(item.styles);
    }
    closeMenu();
  };

  return (
    <>
      {/* Shading */}
      <DropdownToolBtn
        id={shadingId}
        icon={PaintBucket}
        title="Shading"
        color={shadingColor !== 'transparent' ? shadingColor : undefined}
      />
      <MenuPortal
        id={shadingId}
        activeMenu={activeMenu}
        triggerElement={triggerElement}
        menuPos={menuPos}
        closeMenu={closeMenu}
        width={258}
        title="Paragraph Shading"
      >
        <WordColorPicker
          variant="shading"
          currentColor={shadingColor}
          onSelectColor={handleSelectShading}
          onClearColor={() => handleSelectShading('transparent')}
        />
      </MenuPortal>

      {/* Borders */}
      <DropdownToolBtn
        id={bordersId}
        icon={LayoutGrid}
        title="Borders"
      />
      <MenuPortal
        id={bordersId}
        activeMenu={activeMenu}
        triggerElement={triggerElement}
        menuPos={menuPos}
        closeMenu={closeMenu}
        width={216}
        title="Borders"
      >
        <div className="p-1.5 space-y-0.5 max-h-[65dvh] overflow-y-auto">
          {PARAGRAPH_BORDER_ITEMS.map((item) => {
            const isSelected = activeBorder === item.mode;
            return (
              <React.Fragment key={item.mode}>
                {item.dividerBefore && (
                  <div className="border-t border-slate-100 dark:border-slate-700 my-1" />
                )}
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleBorderSelect(item)}
                  className={`w-full flex items-center justify-between px-2.5 py-2 md:py-1.5 text-left text-xs rounded-md gap-2.5 transition-colors ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-semibold'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-700/70 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <BorderPreviewSvg mode={item.mode} className="w-[18px] h-[18px] shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {isSelected && <Check size={12} className="shrink-0 text-blue-600 dark:text-blue-400" />}
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </MenuPortal>
    </>
  );
};
