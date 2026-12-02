import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { BubbleMenu } from '@tiptap/react';
import { 
  Bold, Italic, Underline, Strikethrough, Highlighter, Baseline, ChevronDown,
  AlignLeft, AlignCenter, AlignRight, MessageSquarePlus, Check, X
} from 'lucide-react';
import { useEditor } from '../contexts/EditorContext';
import { WordColorPicker, normalizeHex } from './common/WordColorPicker';
import { computeAnchoredPopover } from '../utils/viewportPosition';

export const MiniToolbar: React.FC = () => {
  const { editor, addComment, setShowComments, executeCommand } = useEditor();
  const [isComposingComment, setIsComposingComment] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [openColorMenu, setOpenColorMenu] = useState<'font' | 'highlight' | null>(null);
  const [fontColor, setFontColor] = useState('#dc2626');
  const [highlightColor, setHighlightColor] = useState('#ffff00');
  const fontTriggerRef = useRef<HTMLButtonElement>(null);
  const highlightTriggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [popoverCoords, setPopoverCoords] = useState<{ top: number; left: number; maxHeight: string } | null>(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const updatePopoverCoords = useCallback(() => {
    if (!openColorMenu || isMobile) return;
    const trigger = openColorMenu === 'font' ? fontTriggerRef.current : highlightTriggerRef.current;
    if (!trigger) return;
    const computed = computeAnchoredPopover(trigger.getBoundingClientRect(), popoverRef.current, {
      preferredWidth: 256,
      fallbackHeight: 340,
      idealMaxHeight: 420,
      margin: 8,
      gap: 6,
    });
    setPopoverCoords({ top: computed.top, left: computed.left, maxHeight: computed.maxHeight });
  }, [openColorMenu, isMobile]);

  useLayoutEffect(() => {
    if (!openColorMenu) {
      setPopoverCoords(null);
      return;
    }
    updatePopoverCoords();
    window.addEventListener('resize', updatePopoverCoords);
    return () => window.removeEventListener('resize', updatePopoverCoords);
  }, [openColorMenu, updatePopoverCoords]);

  useEffect(() => {
    if (!openColorMenu) return;
    const handleOutside = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest?.('[data-color-modal-portal="true"]')) return;
      if (
        popoverRef.current?.contains(target) ||
        fontTriggerRef.current?.contains(target) ||
        highlightTriggerRef.current?.contains(target)
      ) {
        return;
      }
      setOpenColorMenu(null);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.querySelector('[data-color-modal-portal="true"]')) return;
        setOpenColorMenu(null);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [openColorMenu]);

  if (!editor) {
    return null;
  }

  const currentTextHex = normalizeHex(editor.getAttributes('textStyle')?.color) || fontColor;
  const currentHighlightHex = normalizeHex(editor.getAttributes('highlight')?.color) || (editor.isActive('highlight') ? highlightColor : 'transparent');

  const btnClass = (isActive: boolean) => `
    p-1 sm:p-1.5 rounded transition-all duration-150 select-none shrink-0
    ${isActive 
      ? 'bg-indigo-600 text-white shadow-sm' 
      : 'text-slate-300 hover:text-white hover:bg-slate-800'
    }
  `;

  const submitComment = () => {
    if (commentText.trim()) {
      addComment(commentText.trim());
      setShowComments(true);
    }
    setCommentText('');
    setIsComposingComment(false);
  };

  return (
    <>
      <BubbleMenu 
        editor={editor} 
        tippyOptions={{
          duration: 150,
          placement: 'top',
          animation: 'shift-away',
          maxWidth: 'calc(100vw - 16px)',
          popperOptions: {
            modifiers: [
              { name: 'preventOverflow', options: { boundary: 'viewport', padding: 8, altAxis: true } },
              { name: 'flip', options: { padding: 8 } },
            ],
          },
          onHide: () => {
            setIsComposingComment(false);
            setCommentText('');
            setOpenColorMenu(null);
          }
        }}
        className="flex items-center gap-0.5 sm:gap-1 p-1 sm:p-1.5 max-w-[calc(100vw-16px)] overflow-x-auto no-scrollbar bg-slate-950/95 text-slate-100 rounded-lg shadow-2xl border border-slate-800 backdrop-blur-md animate-in zoom-in-95 duration-150 z-50 select-none"
      >
        {isComposingComment ? (
          <div className="flex items-center gap-1 px-1">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  submitComment();
                } else if (e.key === 'Escape') {
                  setIsComposingComment(false);
                  setCommentText('');
                }
              }}
              placeholder="Write a comment..."
              autoFocus
              className="w-36 sm:w-44 max-w-[55vw] bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white placeholder-slate-400 outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              onClick={submitComment}
              className="p-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white"
              title="Post comment"
            >
              <Check size={13} />
            </button>
            <button
              type="button"
              onClick={() => { setIsComposingComment(false); setCommentText(''); }}
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800"
              title="Cancel"
            >
              <X size={13} />
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-0.5">
                <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className={btnClass(editor.isActive('bold'))} title="Bold (Ctrl+B)">
                    <Bold size={14} strokeWidth={2.25} />
                </button>
                <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className={btnClass(editor.isActive('italic'))} title="Italic (Ctrl+I)">
                    <Italic size={14} strokeWidth={2.25} />
                </button>
                <button type="button" onClick={() => editor.chain().focus().toggleUnderline().run()} className={btnClass(editor.isActive('underline'))} title="Underline (Ctrl+U)">
                    <Underline size={14} strokeWidth={2.25} />
                </button>
                <button type="button" onClick={() => editor.chain().focus().toggleStrike().run()} className={btnClass(editor.isActive('strike'))} title="Strikethrough">
                    <Strikethrough size={14} strokeWidth={2.25} />
                </button>
                <div className="flex items-center shrink-0">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      const next = currentHighlightHex !== 'transparent' ? 'transparent' : highlightColor;
                      executeCommand('hiliteColor', next);
                    }}
                    className={`${btnClass(editor.isActive('highlight'))} flex flex-col items-center`}
                    title="Text Highlight Color"
                  >
                    <Highlighter size={13} strokeWidth={2.25} />
                    <span
                      className="w-3 h-[2.5px] rounded-full mt-[1px]"
                      style={{ backgroundColor: highlightColor }}
                    />
                  </button>
                  <button
                    ref={highlightTriggerRef}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenColorMenu((prev) => (prev === 'highlight' ? null : 'highlight'));
                    }}
                    className="p-0.5 rounded text-slate-400 hover:text-white hover:bg-slate-800"
                    title="More Highlight Colors"
                    aria-label="More Highlight Colors"
                  >
                    <ChevronDown size={11} />
                  </button>
                </div>

                <div className="flex items-center shrink-0">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => executeCommand('foreColor', fontColor)}
                    className={`${btnClass(false)} flex flex-col items-center`}
                    title="Font Color"
                  >
                    <Baseline size={13} strokeWidth={2.25} />
                    <span
                      className="w-3 h-[2.5px] rounded-full mt-[1px]"
                      style={{ backgroundColor: fontColor }}
                    />
                  </button>
                  <button
                    ref={fontTriggerRef}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenColorMenu((prev) => (prev === 'font' ? null : 'font'));
                    }}
                    className="p-0.5 rounded text-slate-400 hover:text-white hover:bg-slate-800"
                    title="More Font Colors"
                    aria-label="More Font Colors"
                  >
                    <ChevronDown size={11} />
                  </button>
                </div>
            </div>
            
            <div className="w-[1px] h-4 bg-slate-800 mx-1" aria-hidden="true" />
            
            <div className="flex items-center gap-0.5">
                <button type="button" onClick={() => editor.chain().focus().setTextAlign('left').run()} className={btnClass(editor.isActive({ textAlign: 'left' }))} title="Align Left">
                    <AlignLeft size={14} strokeWidth={2} />
                </button>
                <button type="button" onClick={() => editor.chain().focus().setTextAlign('center').run()} className={btnClass(editor.isActive({ textAlign: 'center' }))} title="Align Center">
                    <AlignCenter size={14} strokeWidth={2} />
                </button>
                <button type="button" onClick={() => editor.chain().focus().setTextAlign('right').run()} className={btnClass(editor.isActive({ textAlign: 'right' }))} title="Align Right">
                    <AlignRight size={14} strokeWidth={2} />
                </button>
            </div>

            <div className="w-[1px] h-4 bg-slate-800 mx-1" aria-hidden="true" />

            <button 
              type="button" 
              onClick={() => setIsComposingComment(true)} 
              className="p-1.5 rounded text-indigo-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Add Comment to selection"
            >
              <MessageSquarePlus size={14} strokeWidth={2} />
            </button>
          </>
        )}
      </BubbleMenu>

      {openColorMenu && createPortal(
        isMobile ? (
          <div
            className="fixed inset-0 z-[9999] bg-slate-950/45 backdrop-blur-[2px] flex items-end justify-center animate-in fade-in duration-150"
            onClick={() => setOpenColorMenu(null)}
          >
            <div
              ref={popoverRef}
              role="dialog"
              aria-modal="true"
              aria-label={openColorMenu === 'font' ? 'Font Color' : 'Text Highlight Color'}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 rounded-t-3xl shadow-2xl max-h-[82dvh] flex flex-col overflow-hidden pb-[calc(10px+env(safe-area-inset-bottom))]"
            >
              <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 mx-auto mt-2.5 mb-1 shrink-0" />
              <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {openColorMenu === 'font' ? 'Font Color' : 'Text Highlight Color'}
                </span>
                <button
                  type="button"
                  onClick={() => setOpenColorMenu(null)}
                  aria-label="Close"
                  className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="overflow-y-auto overscroll-contain p-1">
                {openColorMenu === 'font' ? (
                  <WordColorPicker
                    variant="font"
                    compact
                    currentColor={currentTextHex}
                    onSelectColor={(hex) => {
                      setFontColor(hex);
                      executeCommand('foreColor', hex);
                    }}
                    onClearColor={() => {
                      setFontColor('#000000');
                      executeCommand('foreColor', '#000000');
                    }}
                    onClose={() => setOpenColorMenu(null)}
                  />
                ) : (
                  <WordColorPicker
                    variant="highlight"
                    compact
                    currentColor={currentHighlightHex}
                    onSelectColor={(hex) => {
                      setHighlightColor(hex);
                      executeCommand('hiliteColor', hex);
                    }}
                    onClearColor={() => {
                      executeCommand('hiliteColor', 'transparent');
                    }}
                    onClose={() => setOpenColorMenu(null)}
                  />
                )}
              </div>
            </div>
          </div>
        ) : (
          <div
            ref={popoverRef}
            role="menu"
            style={{
              position: 'fixed',
              top: popoverCoords?.top ?? -9999,
              left: popoverCoords?.left ?? -9999,
              maxHeight: popoverCoords?.maxHeight ?? '75dvh',
              visibility: popoverCoords ? 'visible' : 'hidden',
              zIndex: 9999,
            }}
            className="overflow-y-auto rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl"
          >
            {openColorMenu === 'font' ? (
              <WordColorPicker
                variant="font"
                compact
                title="Font Color"
                currentColor={currentTextHex}
                onSelectColor={(hex) => {
                  setFontColor(hex);
                  executeCommand('foreColor', hex);
                }}
                onClearColor={() => {
                  setFontColor('#000000');
                  executeCommand('foreColor', '#000000');
                }}
                onClose={() => setOpenColorMenu(null)}
              />
            ) : (
              <WordColorPicker
                variant="highlight"
                compact
                title="Text Highlight Color"
                currentColor={currentHighlightHex}
                onSelectColor={(hex) => {
                  setHighlightColor(hex);
                  executeCommand('hiliteColor', hex);
                }}
                onClearColor={() => {
                  executeCommand('hiliteColor', 'transparent');
                }}
                onClose={() => setOpenColorMenu(null)}
              />
            )}
          </div>
        ),
        document.body
      )}
    </>
  );
};
