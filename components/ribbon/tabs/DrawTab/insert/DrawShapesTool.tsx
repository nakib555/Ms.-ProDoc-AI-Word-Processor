import React, { useCallback } from 'react';
import { Shapes } from 'lucide-react';
import { useEditor } from '@/contexts/EditorContext';
import { useDrawTab } from '../DrawTabContext';
import { DropdownRibbonButton } from '../common/DrawTools';
import { MenuPortal } from '@/components/ribbon/common/MenuPortal';
import { ShapesMenu, getShapeHtml, ShapeDef, ShapeStyleOptions } from '@/components/ribbon/tabs/InsertTab/illustrations/ShapesTool';

export const DrawShapesTool: React.FC = () => {
  const { executeCommand } = useEditor();
  const { activeMenu, menuPos, triggerElement, closeMenu } = useDrawTab();
  const menuId = 'draw_shapes_menu';

  const insertShape = useCallback((shape: ShapeDef, options?: ShapeStyleOptions) => {
      const html = getShapeHtml(shape, options);
      executeCommand('insertHTML', html);
      closeMenu();
  }, [executeCommand, closeMenu]);

  return (
    <>
        <DropdownRibbonButton 
            id={menuId} 
            icon={Shapes} 
            label="Shapes" 
        />
        <MenuPortal id={menuId} activeMenu={activeMenu} triggerElement={triggerElement} menuPos={menuPos} closeMenu={closeMenu} width={340} title="Draw Shapes">
            <ShapesMenu onInsert={insertShape} />
        </MenuPortal>
    </>
  );
};
