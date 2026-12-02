
import React from 'react';
import { ArrowDown } from 'lucide-react';
import { useDesignTab } from '../DesignTabContext';
import { useEditor } from '../../../../../contexts/EditorContext';
import { DropdownRibbonButton } from '../common/DesignTools';
import { MenuPortal } from '../../../common/MenuPortal';
import { ParagraphSpacingPreviewSvg } from '../../../../common/WordPreviewIcons';

const SPACING_PRESETS: Array<{
  id: 'default' | 'none' | 'compact' | 'tight' | 'open' | 'relaxed' | 'double';
  label: string;
  desc: string;
  marginBottom: string;
  lineHeight: string;
}> = [
  { id: 'default', label: 'Default', desc: '8 pt after • 1.15 line', marginBottom: '8pt', lineHeight: '1.15' },
  { id: 'none', label: 'No Paragraph Space', desc: '0 pt after • Single line', marginBottom: '0pt', lineHeight: '1.0' },
  { id: 'compact', label: 'Compact', desc: '4 pt after • Single line', marginBottom: '4pt', lineHeight: '1.0' },
  { id: 'tight', label: 'Tight', desc: '6 pt after • 1.15 line', marginBottom: '6pt', lineHeight: '1.15' },
  { id: 'open', label: 'Open', desc: '10 pt after • 1.15 line', marginBottom: '10pt', lineHeight: '1.15' },
  { id: 'relaxed', label: 'Relaxed', desc: '12 pt after • 1.5 line', marginBottom: '12pt', lineHeight: '1.5' },
  { id: 'double', label: 'Double', desc: '8 pt after • 2.0 line', marginBottom: '8pt', lineHeight: '2.0' },
];

export const ParagraphSpacingTool: React.FC = () => {
  const { activeMenu, menuPos, triggerElement, closeMenu } = useDesignTab();
  const { applyBlockStyle } = useEditor();
  const menuId = 'para_spacing';

  const applyPreset = (marginBottom: string, lineHeight: string) => {
    applyBlockStyle({ marginTop: '0pt', marginBottom, lineHeight });
    closeMenu();
  };

  return (
    <>
        <DropdownRibbonButton 
            id={menuId} 
            icon={ArrowDown} 
            label="Paragraph Spacing" 
        />
        <MenuPortal id={menuId} activeMenu={activeMenu} triggerElement={triggerElement} menuPos={menuPos} closeMenu={closeMenu} width={228} title="Paragraph Spacing">
             <div className="p-1.5 space-y-0.5">
                 {SPACING_PRESETS.map((preset) => (
                   <button
                     key={preset.id}
                     type="button"
                     onMouseDown={(e) => e.preventDefault()}
                     onClick={() => applyPreset(preset.marginBottom, preset.lineHeight)}
                     className="w-full text-left px-2.5 py-2 md:py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg md:rounded-md text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-2.5 transition-colors"
                   >
                     <ParagraphSpacingPreviewSvg preset={preset.id} className="w-5 h-5 shrink-0" />
                     <div className="min-w-0">
                       <div className="font-semibold truncate">{preset.label}</div>
                       <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{preset.desc}</div>
                     </div>
                   </button>
                 ))}
             </div>
        </MenuPortal>
    </>
  );
};
