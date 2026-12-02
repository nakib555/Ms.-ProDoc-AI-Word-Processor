import React from 'react';
import { PaintBucket } from 'lucide-react';
import { useEditor } from '../../../../../contexts/EditorContext';
import { useDesignTab } from '../DesignTabContext';
import { DropdownRibbonButton } from '../common/DesignTools';
import { MenuPortal } from '../../../common/MenuPortal';
import { WordColorPicker } from '../../../../common/WordColorPicker';

export const PageColorTool: React.FC = () => {
  const { pageConfig, setPageConfig } = useEditor();
  const { activeMenu, menuPos, triggerElement, closeMenu } = useDesignTab();
  const menuId = 'page_color';

  const setPageColor = (color: string | undefined) => {
    setPageConfig((prev) => ({
      ...prev,
      pageColor: color === 'transparent' ? undefined : color,
    }));
    closeMenu();
  };

  return (
    <>
      <DropdownRibbonButton
        id={menuId}
        icon={PaintBucket}
        label="Page Color"
        active={Boolean(pageConfig.pageColor)}
      />
      <MenuPortal
        id={menuId}
        activeMenu={activeMenu}
        triggerElement={triggerElement}
        menuPos={menuPos}
        closeMenu={closeMenu}
        width={280}
        title="Page Color"
      >
        <WordColorPicker
          variant="page"
          currentColor={pageConfig.pageColor || 'transparent'}
          onSelectColor={(c) => setPageColor(c)}
          onClearColor={() => setPageColor(undefined)}
        />
      </MenuPortal>
    </>
  );
};
