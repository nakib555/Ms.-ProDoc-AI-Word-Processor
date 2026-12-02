
import React from 'react';
import { WrapText } from 'lucide-react';
import { DropdownButton } from '../common/LayoutTools';
import { useLayoutTab } from '../LayoutTabContext';
import { MenuPortal } from '../../../common/MenuPortal';
import { useEditor } from '../../../../../contexts/EditorContext';
import { WrapTextPreviewSvg } from '../../../../common/WordPreviewIcons';

type WrapMode = 'inline' | 'square' | 'tight' | 'topBottom' | 'behind' | 'inFront';

const WRAP_MODES: Array<{ mode: WrapMode; label: string; desc: string }> = [
  { mode: 'inline', label: 'In Line with Text', desc: 'Flows inline as text' },
  { mode: 'square', label: 'Square', desc: 'Text wraps neatly around box' },
  { mode: 'tight', label: 'Tight', desc: 'Text hugs object contour' },
  { mode: 'topBottom', label: 'Top and Bottom', desc: 'No text on left or right' },
  { mode: 'behind', label: 'Behind Text', desc: 'Float behind document text' },
  { mode: 'inFront', label: 'In Front of Text', desc: 'Float above document text' },
];

export const WrapTextTool: React.FC = () => {
  const { activeMenu, menuPos, triggerElement, closeMenu } = useLayoutTab();
  const { updateActiveShape, showToast } = useEditor();
  const menuId = 'wrap';

  const applyWrap = (mode: WrapMode) => {
    const selectedShape = document.querySelector<HTMLElement>('.prodoc-shape[data-selected="true"]');
    const selectedImg = document.querySelector<HTMLImageElement>(
      '.prodoc-editor img.ProseMirror-selectednode, .prodoc-editor img[data-selected="true"]'
    );

    const target = selectedShape || selectedImg;
    if (!target) {
      showToast('Select an image or shape to change text wrapping.', 'info');
      closeMenu();
      return;
    }

    if (selectedShape) {
      if (mode === 'inline') updateActiveShape({ align: 'inline' });
      else if (mode === 'topBottom') updateActiveShape({ align: 'center' });
      else if (mode === 'square' || mode === 'tight') updateActiveShape({ align: 'left' });
    }

    if (mode === 'behind') {
      target.style.position = 'relative';
      target.style.zIndex = '0';
      target.style.opacity = '0.88';
    } else if (mode === 'inFront') {
      target.style.position = 'relative';
      target.style.zIndex = '20';
      target.style.opacity = '1';
    } else if (mode === 'topBottom') {
      target.style.display = 'block';
      target.style.cssFloat = 'none';
      target.style.margin = '12px auto';
      target.style.opacity = '1';
    } else if (mode === 'square' || mode === 'tight') {
      target.style.display = 'inline-block';
      target.style.cssFloat = 'left';
      target.style.margin = mode === 'tight' ? '4px 10px 4px 0' : '8px 16px 8px 0';
      target.style.opacity = '1';
    } else {
      target.style.display = 'inline-block';
      target.style.cssFloat = 'none';
      target.style.margin = '4px 6px';
      target.style.opacity = '1';
    }

    const editorHost = target.closest('.prodoc-editor') as HTMLElement | null;
    if (editorHost) {
      editorHost.dataset.commitImmediate = 'true';
      editorHost.dispatchEvent(new Event('input', { bubbles: true }));
    }
    closeMenu();
  };

  return (
    <>
      <DropdownButton
        id={menuId}
        icon={WrapText}
        label="Wrap Text"
        iconClassName="text-sky-600 dark:text-sky-400"
      />
      <MenuPortal id={menuId} activeMenu={activeMenu} triggerElement={triggerElement} menuPos={menuPos} closeMenu={closeMenu} width={238} title="Wrap Text">
        <div className="p-1.5 space-y-0.5">
          {WRAP_MODES.map((item) => (
            <button
              key={item.mode}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => applyWrap(item.mode)}
              className="w-full text-left px-2.5 py-2 md:py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-xs text-slate-700 dark:text-slate-200 flex items-center gap-2.5 transition-colors"
            >
              <WrapTextPreviewSvg mode={item.mode} className="w-6 h-6 shrink-0" />
              <div className="min-w-0">
                <div className="font-semibold truncate">{item.label}</div>
                <div className="text-[10px] text-slate-400 truncate">{item.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </MenuPortal>
    </>
  );
};
