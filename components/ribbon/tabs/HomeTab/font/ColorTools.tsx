import React, { useState, useEffect } from 'react';
import { Highlighter, ChevronDown } from 'lucide-react';
import { useEditor } from '../../../../../contexts/EditorContext';
import { useHomeTab } from '../HomeTabContext';
import { MenuPortal } from '../../../common/MenuPortal';
import { WordColorPicker, normalizeHex } from '../../../../common/WordColorPicker';

export const ColorTools: React.FC = () => {
  const { executeCommand, editorRef, pageConfig } = useEditor();
  const { activeMenu, toggleMenu, closeMenu, menuPos, triggerElement, registerTrigger } = useHomeTab();

  const [fontColor, setFontColor] = useState('#000000');
  const [highlightColor, setHighlightColor] = useState('#ffff00');
  const [detectedHighlight, setDetectedHighlight] = useState('transparent');

  // Auto-Detection of Colors from Selection
  useEffect(() => {
    const detectColors = () => {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;

      let node = selection.anchorNode;
      if (node && node.nodeType === Node.TEXT_NODE) {
        node = node.parentElement;
      }

      if (editorRef.current && node && editorRef.current.contains(node) && node instanceof HTMLElement) {
        const computed = window.getComputedStyle(node);
        const currentFg = computed.color;
        if (currentFg) {
          setFontColor(normalizeHex(currentFg) || '#000000');
        }

        const currentBg = computed.backgroundColor;
        if (currentBg && currentBg !== 'rgba(0, 0, 0, 0)' && currentBg !== 'transparent') {
          setDetectedHighlight(normalizeHex(currentBg) || 'transparent');
        } else {
          setDetectedHighlight('transparent');
        }
      }
    };

    document.addEventListener('selectionchange', detectColors);
    document.addEventListener('mouseup', detectColors);
    document.addEventListener('keyup', detectColors);

    return () => {
      document.removeEventListener('selectionchange', detectColors);
      document.removeEventListener('mouseup', detectColors);
      document.removeEventListener('keyup', detectColors);
    };
  }, [editorRef]);

  const handleFontColor = (color: string) => {
    const next = color === 'transparent' ? '#000000' : color;
    setFontColor(next);
    executeCommand('foreColor', next);
    closeMenu();
  };

  const handleHighlight = (color: string) => {
    if (color === 'transparent') {
      setDetectedHighlight('transparent');
      executeCommand('hiliteColor', 'transparent');
    } else {
      setHighlightColor(color);
      setDetectedHighlight(color);
      executeCommand('hiliteColor', color);
    }
    closeMenu();
  };

  const applyCurrentHighlight = () => {
    setDetectedHighlight(highlightColor);
    executeCommand('hiliteColor', highlightColor);
  };

  return (
    <>
      {/* Text Highlight Color Split Button */}
      <div className="flex items-center gap-0.5 group relative">
        <div
          ref={(el) => registerTrigger('highlight_menu', el)}
          className={`flex items-center rounded-md p-0.5 transition-colors ${
            activeMenu === 'highlight_menu'
              ? 'bg-blue-50 dark:bg-blue-900/40 ring-1 ring-blue-300 dark:ring-blue-700'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <button
            type="button"
            className="p-1 rounded-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex flex-col items-center justify-center h-6 w-7"
            onMouseDown={(e) => e.preventDefault()}
            onClick={applyCurrentHighlight}
            title="Text Highlight Color"
          >
            <Highlighter className="w-4 h-4 text-slate-700 dark:text-slate-300" strokeWidth={2} />
            <div
              className="h-1 w-full mt-0.5 border border-slate-200 dark:border-slate-600 rounded-[1px]"
              style={{ backgroundColor: highlightColor }}
            />
          </button>
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={activeMenu === 'highlight_menu'}
            aria-label="Highlight Color Options"
            className="h-6 w-3.5 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 rounded-sm"
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.stopPropagation();
              toggleMenu('highlight_menu');
            }}
          >
            <ChevronDown
              size={10}
              className={`transition-transform duration-150 ${
                activeMenu === 'highlight_menu'
                  ? 'rotate-180 text-blue-600 dark:text-blue-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            />
          </button>
        </div>
      </div>

      <MenuPortal
        id="highlight_menu"
        activeMenu={activeMenu}
        triggerElement={triggerElement}
        menuPos={menuPos}
        closeMenu={closeMenu}
        width={256}
        title="Text Highlight Color"
      >
        <WordColorPicker
          variant="highlight"
          currentColor={detectedHighlight}
          title="Highlight Colors"
          onSelectColor={handleHighlight}
          onClearColor={() => handleHighlight('transparent')}
        />
      </MenuPortal>

      {/* Font Color Split Button */}
      <div className="flex items-center gap-0.5 group relative">
        <div
          ref={(el) => registerTrigger('font_color_menu', el)}
          className={`flex items-center rounded-md p-0.5 transition-colors ${
            activeMenu === 'font_color_menu'
              ? 'bg-blue-50 dark:bg-blue-900/40 ring-1 ring-blue-300 dark:ring-blue-700'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <button
            type="button"
            className="p-1 rounded-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex flex-col items-center justify-center h-6 w-7"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => executeCommand('foreColor', fontColor)}
            title="Font Color"
          >
            <span className="font-serif font-bold text-lg leading-none -mt-1 text-slate-800 dark:text-slate-200">
              A
            </span>
            <div
              className="h-1 w-full mt-auto border border-slate-200 dark:border-slate-600 rounded-[1px]"
              style={{ backgroundColor: fontColor }}
            />
          </button>
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={activeMenu === 'font_color_menu'}
            aria-label="Font Color Options"
            className="h-6 w-3.5 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 rounded-sm"
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.stopPropagation();
              toggleMenu('font_color_menu');
            }}
          >
            <ChevronDown
              size={10}
              className={`transition-transform duration-150 ${
                activeMenu === 'font_color_menu'
                  ? 'rotate-180 text-blue-600 dark:text-blue-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            />
          </button>
        </div>
      </div>

      <MenuPortal
        id="font_color_menu"
        activeMenu={activeMenu}
        triggerElement={triggerElement}
        menuPos={menuPos}
        closeMenu={closeMenu}
        width={280}
        title="Font Color"
      >
        <WordColorPicker
          variant="font"
          currentColor={fontColor}
          backgroundContextColor={pageConfig.pageColor}
          onSelectColor={handleFontColor}
          onClearColor={() => handleFontColor('#000000')}
        />
      </MenuPortal>
    </>
  );
};
