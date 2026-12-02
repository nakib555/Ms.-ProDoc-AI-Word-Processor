
import React from 'react';
import { Palette } from 'lucide-react';
import { useDesignTab } from '../DesignTabContext';
import { useEditor } from '../../../../../contexts/EditorContext';
import { DropdownRibbonButton } from '../common/DesignTools';
import { MenuPortal } from '../../../common/MenuPortal';
import { ThemePaletteStripSvg } from '../../../../common/WordPreviewIcons';

const PALETTES = [
  { name: 'Office', colors: ['#4472c4', '#ed7d31', '#a5a5a5', '#ffc000', '#5b9bd5', '#70ad47'], accent: '#4472c4' },
  { name: 'Grayscale', colors: ['#000000', '#444444', '#666666', '#999999', '#bbbbbb', '#dddddd'], accent: '#334155' },
  { name: 'Blue Warm', colors: ['#4a66ac', '#629dd1', '#297fd5', '#7f8fa9', '#5aa2ae', '#9d90a0'], accent: '#297fd5' },
  { name: 'Blue Green', colors: ['#3494ba', '#58b6c0', '#75bda7', '#7a8c8e', '#84acb6', '#2683c6'], accent: '#0d9488' },
  { name: 'Violet II', colors: ['#9b57d3', '#755dd9', '#665eb8', '#45a5ed', '#5982db', '#c567eb'], accent: '#7c3aed' },
  { name: 'Red Orange', colors: ['#d34817', '#9b2d1f', '#a28e6a', '#956251', '#918485', '#855d5d'], accent: '#d34817' },
];

export const ColorsTool: React.FC = () => {
  const { activeMenu, menuPos, triggerElement, closeMenu } = useDesignTab();
  const { applyAdvancedStyle, showToast } = useEditor();
  const menuId = 'theme_colors';

  return (
    <>
        <DropdownRibbonButton 
            id={menuId} 
            icon={Palette} 
            label="Colors" 
        />
        <MenuPortal id={menuId} activeMenu={activeMenu} triggerElement={triggerElement} menuPos={menuPos} closeMenu={closeMenu} width={220} title="Theme Colors">
             <div className="p-1.5 space-y-0.5">
                 {PALETTES.map((c) => (
                     <button
                       key={c.name}
                       type="button"
                       onMouseDown={(e) => e.preventDefault()}
                       onClick={() => {
                         applyAdvancedStyle({ color: c.accent });
                         showToast(`Applied "${c.name}" accent palette.`, 'success');
                         closeMenu();
                       }}
                       className="w-full text-left px-2.5 py-2 md:py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg md:rounded-md text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2 transition-colors"
                     >
                        <span className="truncate">{c.name}</span>
                        <ThemePaletteStripSvg colors={c.colors} className="w-16 h-4 shrink-0" />
                     </button>
                 ))}
             </div>
        </MenuPortal>
    </>
  );
};
