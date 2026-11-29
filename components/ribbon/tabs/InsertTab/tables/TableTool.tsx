
import React, { useState } from 'react';
import { Table, TableProperties, PenLine } from 'lucide-react';
import { useEditor } from '../../../../../contexts/EditorContext';
import { useInsertTab } from '../InsertTabContext';
import { DropdownButton } from '../common/InsertTools';
import { MenuPortal } from '../../../common/MenuPortal';
import { TableGridPicker } from './TableGridPicker';
import { InsertTableDialog } from './InsertTableDialog';
import { createWordTableHTML, focusInsertedTableFirstCell } from '../../../../../utils/tableUtils';
import { RibbonTab } from '../../../../../types';

export const TableTool: React.FC = () => {
  const { executeCommand, showToast } = useEditor();
  const { activeMenu, closeMenu, getTriggerElement } = useInsertTab();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleTableInsert = (rows: number, cols: number, autoFit?: 'fixed' | 'contents' | 'window') => {
    if (rows > 0 && cols > 0) {
      closeMenu();
      setTimeout(() => {
        const html = createWordTableHTML(rows, cols, { themeKey: 'grid' });
        executeCommand('insertHTML', html);
        setTimeout(() => {
          const sel = window.getSelection();
          const anchor = sel?.anchorNode;
          const el = anchor instanceof Element ? anchor : anchor?.parentElement;
          const editorEl = el?.closest('.prodoc-editor') || document.querySelector('.prodoc-editor');
          focusInsertedTableFirstCell(editorEl);
          if (autoFit === 'contents') {
            const tbl = document.getSelection()?.anchorNode?.parentElement?.closest('table') as HTMLTableElement | null;
            if (tbl) {
              tbl.style.width = 'auto';
              tbl.style.tableLayout = 'auto';
            }
          }
          window.dispatchEvent(new CustomEvent('prodoc:switchTab', { detail: RibbonTab.TABLE_DESIGN }));
        }, 40);
      }, 10);
    } else {
      closeMenu();
    }
  };

  const handleDrawTable = () => {
    closeMenu();
    window.dispatchEvent(new CustomEvent('prodoc:table-draw-mode', { detail: { mode: 'draw' } }));
    showToast('Draw Table mode enabled: click a paragraph or cell to draw/split (Esc to exit).', 'info');
  };

  return (
    <>
         <DropdownButton 
             id="table_menu" 
             icon={Table} 
             label="Table" 
             iconClassName="text-blue-600"
         />
         <MenuPortal id="table_menu" activeMenu={activeMenu} triggerElement={getTriggerElement("table_menu")} closeMenu={closeMenu} width="auto">
             <TableGridPicker onInsert={handleTableInsert} />
             <div className="border-t border-slate-100 dark:border-slate-700 mt-1 pt-1">
                 <button type="button" className="w-full text-left px-3 py-3 sm:py-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm sm:text-xs text-slate-700 dark:text-slate-300 flex items-center gap-2 group" onClick={() => { setIsDialogOpen(true); closeMenu(); }}>
                    <TableProperties className="w-4 h-4 sm:w-[14px] sm:h-[14px] text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400"/> Insert Table...
                 </button>
                 <button type="button" className="w-full text-left px-3 py-3 sm:py-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm sm:text-xs text-slate-700 dark:text-slate-300 flex items-center gap-2 group" onClick={handleDrawTable}>
                    <PenLine className="w-4 h-4 sm:w-[14px] sm:h-[14px] text-slate-500 dark:text-slate-400 group-hover:text-orange-600 dark:group-hover:text-orange-400"/> Draw Table
                 </button>
             </div>
         </MenuPortal>
         <InsertTableDialog 
             isOpen={isDialogOpen} 
             onClose={() => setIsDialogOpen(false)} 
             onInsert={(r, c, autoFit) => {
               setIsDialogOpen(false);
               handleTableInsert(r, c, autoFit);
             }} 
         />
    </>
  );
};

