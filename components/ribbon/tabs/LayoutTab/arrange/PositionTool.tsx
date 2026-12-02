
import React from 'react';
import { Move } from 'lucide-react';
import { DropdownButton } from '../common/LayoutTools';
import { useLayoutTab } from '../LayoutTabContext';
import { MenuPortal } from '../../../common/MenuPortal';
import { useEditor } from '../../../../../contexts/EditorContext';
import { PositionPreviewSvg } from '../../../../common/WordPreviewIcons';

const POSITION_GRID: Array<{
  h: 'left' | 'center' | 'right';
  v: 'top' | 'middle' | 'bottom';
  label: string;
}> = [
  { h: 'left', v: 'top', label: 'Top Left' },
  { h: 'center', v: 'top', label: 'Top Center' },
  { h: 'right', v: 'top', label: 'Top Right' },
  { h: 'left', v: 'middle', label: 'Middle Left' },
  { h: 'center', v: 'middle', label: 'Middle Center' },
  { h: 'right', v: 'middle', label: 'Middle Right' },
  { h: 'left', v: 'bottom', label: 'Bottom Left' },
  { h: 'center', v: 'bottom', label: 'Bottom Center' },
  { h: 'right', v: 'bottom', label: 'Bottom Right' },
];

export const PositionTool: React.FC = () => {
  const { activeMenu, menuPos, triggerElement, closeMenu } = useLayoutTab();
  const { updateActiveShape, showToast } = useEditor();
  const menuId = 'position';

  const applyPosition = (h: 'left' | 'center' | 'right') => {
    const selectedShape = document.querySelector<HTMLElement>('.prodoc-shape[data-selected="true"]');
    const selectedImg = document.querySelector<HTMLImageElement>(
      '.prodoc-editor img.ProseMirror-selectednode, .prodoc-editor img[data-selected="true"]'
    );

    const target = selectedShape || selectedImg;
    if (!target) {
      showToast('Select an image or shape to position on the page.', 'info');
      closeMenu();
      return;
    }

    if (selectedShape) {
      updateActiveShape({ align: h });
    } else {
      if (h === 'center') {
        target.style.display = 'block';
        target.style.cssFloat = 'none';
        target.style.margin = '12px auto';
      } else if (h === 'left') {
        target.style.display = 'inline-block';
        target.style.cssFloat = 'left';
        target.style.margin = '8px 16px 8px 0';
      } else {
        target.style.display = 'inline-block';
        target.style.cssFloat = 'right';
        target.style.margin = '8px 0 8px 16px';
      }
      const editorHost = target.closest('.prodoc-editor') as HTMLElement | null;
      if (editorHost) {
        editorHost.dataset.commitImmediate = 'true';
        editorHost.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
    closeMenu();
  };

  return (
    <>
      <DropdownButton
        id={menuId}
        icon={Move}
        label="Position"
        iconClassName="text-sky-600 dark:text-sky-400"
      />
      <MenuPortal id={menuId} activeMenu={activeMenu} triggerElement={triggerElement} menuPos={menuPos} closeMenu={closeMenu} width={224} title="Position">
        <div className="p-2 space-y-2">
          <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-0.5">
            With Text Wrapping
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {POSITION_GRID.map((pos) => (
              <button
                key={`${pos.v}-${pos.h}`}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => applyPosition(pos.h)}
                title={pos.label}
                aria-label={pos.label}
                className="flex flex-col items-center justify-center p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:bg-blue-50/70 dark:hover:bg-blue-950/40 transition-all"
              >
                <PositionPreviewSvg horizontal={pos.h} vertical={pos.v} className="w-7 h-8" />
              </button>
            ))}
          </div>
        </div>
      </MenuPortal>
    </>
  );
};
