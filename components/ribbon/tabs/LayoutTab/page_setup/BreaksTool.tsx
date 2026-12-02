
import React from 'react';
import { Scissors } from 'lucide-react';
import { useEditor } from '../../../../../contexts/EditorContext';
import { useLayoutTab } from '../LayoutTabContext';
import { DropdownButton } from '../common/LayoutTools';
import { MenuPortal } from '../../../common/MenuPortal';
import { BreakPreviewSvg } from '../../../../common/WordPreviewIcons';

export const BreaksTool: React.FC = () => {
  const { executeCommand, pageConfig } = useEditor();
  const { activeMenu, menuPos, triggerElement, closeMenu } = useLayoutTab();
  const menuId = 'breaks';

  const insertSectionBreak = (type: 'nextPage' | 'continuous', newConfig?: any) => {
      const nextConfig = { ...pageConfig, ...newConfig };
      const configStr = encodeURIComponent(JSON.stringify(nextConfig));
      
      const html = `<div class="prodoc-section-break" data-type="${type}" data-config="${configStr}" style="border-top: 2px dashed #94a3b8; margin: 1em 0; color: #64748b; font-size: 10px; text-align: center; user-select: none;" contenteditable="false">::: Section Break (${type === 'nextPage' ? 'Next Page' : 'Continuous'}) :::</div><p><br/></p>`;
      
      executeCommand('insertHTML', html);
      closeMenu();
  };

  return (
    <>
         <DropdownButton 
             id={menuId} 
             icon={Scissors} 
             label="Breaks" 
             iconClassName="text-blue-600 dark:text-blue-400"
         />
         <MenuPortal id={menuId} activeMenu={activeMenu} triggerElement={triggerElement} menuPos={menuPos} closeMenu={closeMenu} width={254} title="Breaks">
             <div className="p-2 space-y-1">
                 <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-1 mb-1">Page Breaks</div>
                 <button type="button" onClick={() => { executeCommand('pageBreak'); closeMenu(); }} className="w-full text-left px-2.5 py-2 md:py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-xs text-slate-700 dark:text-slate-200 flex items-center gap-2.5 group">
                     <BreakPreviewSvg kind="page" className="w-6 h-6 shrink-0" />
                     <div>
                       <div className="font-semibold">Page</div>
                       <div className="text-[10px] text-slate-400">Start the next page here</div>
                     </div>
                 </button>
                 <button type="button" onClick={() => { executeCommand('columnBreak'); closeMenu(); }} className="w-full text-left px-2.5 py-2 md:py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-xs text-slate-700 dark:text-slate-200 flex items-center gap-2.5 group">
                     <BreakPreviewSvg kind="column" className="w-6 h-6 shrink-0" />
                     <div>
                       <div className="font-semibold">Column</div>
                       <div className="text-[10px] text-slate-400">Continue in the next column</div>
                     </div>
                 </button>
                 <button type="button" onClick={() => { executeCommand('textWrappingBreak'); closeMenu(); }} className="w-full text-left px-2.5 py-2 md:py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-xs text-slate-700 dark:text-slate-200 flex items-center gap-2.5 group">
                     <BreakPreviewSvg kind="wrap" className="w-6 h-6 shrink-0" />
                     <div>
                       <div className="font-semibold">Text Wrapping</div>
                       <div className="text-[10px] text-slate-400">Separate text around objects</div>
                     </div>
                 </button>
                 
                 <div className="border-t border-slate-100 dark:border-slate-700 my-1.5"></div>
                 
                 <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-1 mb-1">Section Breaks</div>
                 <button type="button" onClick={() => insertSectionBreak('nextPage')} className="w-full text-left px-2.5 py-2 md:py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-xs text-slate-700 dark:text-slate-200 flex items-center gap-2.5 group">
                     <BreakPreviewSvg kind="nextPage" className="w-6 h-6 shrink-0" />
                     <div>
                       <div className="font-semibold">Next Page</div>
                       <div className="text-[10px] text-slate-400">New section on next page</div>
                     </div>
                 </button>
                 <button type="button" onClick={() => insertSectionBreak('continuous')} className="w-full text-left px-2.5 py-2 md:py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-xs text-slate-700 dark:text-slate-200 flex items-center gap-2.5 group">
                     <BreakPreviewSvg kind="continuous" className="w-6 h-6 shrink-0" />
                     <div>
                       <div className="font-semibold">Continuous</div>
                       <div className="text-[10px] text-slate-400">New section on same page</div>
                     </div>
                 </button>
                 <button type="button" onClick={() => insertSectionBreak('nextPage', { orientation: pageConfig.orientation === 'portrait' ? 'landscape' : 'portrait' })} className="w-full text-left px-2.5 py-2 md:py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-xs text-slate-700 dark:text-slate-200 flex items-center gap-2.5 group">
                     <BreakPreviewSvg kind="flipOrientation" className="w-6 h-6 shrink-0" />
                     <div>
                       <div className="font-semibold">Next Page (Flip Orientation)</div>
                       <div className="text-[10px] text-slate-400">Switch portrait / landscape</div>
                     </div>
                 </button>
             </div>
         </MenuPortal>
    </>
  );
};
