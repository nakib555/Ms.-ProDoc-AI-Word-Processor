
import React from 'react';
import { Stamp } from 'lucide-react';
import { useEditor } from '../../../../../contexts/EditorContext';
import { useDesignTab } from '../DesignTabContext';
import { DropdownRibbonButton } from '../common/DesignTools';
import { MenuPortal } from '../../../common/MenuPortal';
import { WatermarkPreviewSvg } from '../../../../common/WordPreviewIcons';

export const WatermarkTool: React.FC = () => {
  const { pageConfig, setPageConfig } = useEditor();
  const { activeMenu, menuPos, triggerElement, closeMenu } = useDesignTab();
  const menuId = 'watermark';

  const setWatermark = (text: string | undefined) => {
      setPageConfig(prev => ({ ...prev, watermark: text }));
      closeMenu();
  };

  return (
    <>
        <DropdownRibbonButton 
            id={menuId} 
            icon={Stamp} 
            label="Watermark"
            active={Boolean(pageConfig.watermark)}
        />
        <MenuPortal id={menuId} activeMenu={activeMenu} triggerElement={triggerElement} menuPos={menuPos} closeMenu={closeMenu} width={236} title="Watermark">
             <div className="p-2.5">
                 <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Confidential</div>
                 <div className="grid grid-cols-2 gap-2 mb-2.5">
                     <button
                       type="button"
                       onMouseDown={(e) => e.preventDefault()}
                       onClick={() => setWatermark('CONFIDENTIAL')}
                       className={`border p-1.5 bg-slate-50 dark:bg-slate-800/80 flex flex-col items-center justify-center rounded-lg transition-all ${pageConfig.watermark === 'CONFIDENTIAL' ? 'border-blue-500 ring-1 ring-blue-400' : 'border-slate-200 dark:border-slate-700 hover:border-blue-400'}`}
                     >
                         <WatermarkPreviewSvg text="CONFIDENTIAL" className="w-full h-14" />
                     </button>
                     <button
                       type="button"
                       onMouseDown={(e) => e.preventDefault()}
                       onClick={() => setWatermark('DO NOT COPY')}
                       className={`border p-1.5 bg-slate-50 dark:bg-slate-800/80 flex flex-col items-center justify-center rounded-lg transition-all ${pageConfig.watermark === 'DO NOT COPY' ? 'border-blue-500 ring-1 ring-blue-400' : 'border-slate-200 dark:border-slate-700 hover:border-blue-400'}`}
                     >
                         <WatermarkPreviewSvg text="DO NOT COPY" className="w-full h-14" />
                     </button>
                 </div>
                 <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Disclaimers</div>
                 <div className="grid grid-cols-2 gap-2 mb-2.5">
                     <button
                       type="button"
                       onMouseDown={(e) => e.preventDefault()}
                       onClick={() => setWatermark('DRAFT')}
                       className={`border p-1.5 bg-slate-50 dark:bg-slate-800/80 flex flex-col items-center justify-center rounded-lg transition-all ${pageConfig.watermark === 'DRAFT' ? 'border-blue-500 ring-1 ring-blue-400' : 'border-slate-200 dark:border-slate-700 hover:border-blue-400'}`}
                     >
                         <WatermarkPreviewSvg text="DRAFT" className="w-full h-14" />
                     </button>
                     <button
                       type="button"
                       onMouseDown={(e) => e.preventDefault()}
                       onClick={() => setWatermark('URGENT')}
                       className={`border p-1.5 bg-slate-50 dark:bg-slate-800/80 flex flex-col items-center justify-center rounded-lg transition-all ${pageConfig.watermark === 'URGENT' ? 'border-blue-500 ring-1 ring-blue-400' : 'border-slate-200 dark:border-slate-700 hover:border-blue-400'}`}
                     >
                         <WatermarkPreviewSvg text="URGENT" className="w-full h-14" />
                     </button>
                 </div>
                 <button
                   type="button"
                   onMouseDown={(e) => e.preventDefault()}
                   onClick={() => setWatermark(undefined)}
                   className="w-full text-left px-2.5 py-2 md:py-1.5 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg md:rounded text-xs font-medium text-red-600 dark:text-red-400 mt-1 transition-colors"
                 >
                   Remove Watermark
                 </button>
             </div>
        </MenuPortal>
    </>
  );
};
