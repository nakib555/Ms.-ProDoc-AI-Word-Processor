import React, { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { Camera, Monitor, Clipboard, Upload, X, Check } from 'lucide-react';
import { SmallRibbonButton } from '../common/InsertTools';
import { useEditor } from '../../../../../contexts/EditorContext';
import { getVisualViewportBox } from '../../../../../utils/viewportPosition';

export const ScreenshotTool: React.FC = () => {
  const { executeCommand, showToast } = useEditor();
  const [isOpen, setIsOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [vpBox, setVpBox] = useState(() => getVisualViewportBox());
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const sync = () => setVpBox(getVisualViewportBox());
    sync();
    window.visualViewport?.addEventListener('resize', sync);
    window.visualViewport?.addEventListener('scroll', sync);
    window.addEventListener('resize', sync);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    const onPaste = (e: ClipboardEvent) => {
      const items = Array.from(e.clipboardData?.items || []);
      const imgItem = items.find((it) => it.type.startsWith('image/'));
      if (!imgItem) return;
      const file = imgItem.getAsFile();
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('paste', onPaste);
    return () => {
      window.visualViewport?.removeEventListener('resize', sync);
      window.visualViewport?.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('paste', onPaste);
    };
  }, [isOpen]);

  const handleScreenCapture = async () => {
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getDisplayMedia !== 'function') {
      showToast('Screen capture is unavailable in this browser context — paste from clipboard or upload an image.', 'info');
      return;
    }
    setBusy(true);
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
      const video = document.createElement('video');
      video.srcObject = stream;
      video.muted = true;
      await video.play();
      await new Promise((r) => setTimeout(r, 120));
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 1280;
      canvas.height = video.videoHeight || 720;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
      stream.getTracks().forEach((t) => t.stop());
      setPreviewUrl(canvas.toDataURL('image/png'));
    } catch {
      showToast('Screen capture cancelled or blocked by permissions.', 'info');
    } finally {
      setBusy(false);
    }
  };

  const handleClipboardRead = async () => {
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.read !== 'function') {
        showToast('Press Ctrl+V / Cmd+V anywhere inside this dialog to paste a screenshot.', 'info');
        return;
      }
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const imageType = item.types.find((t) => t.startsWith('image/'));
        if (imageType) {
          const blob = await item.getType(imageType);
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') setPreviewUrl(reader.result);
          };
          reader.readAsDataURL(blob);
          return;
        }
      }
      showToast('No image found on the clipboard. Copy an image or press Ctrl+V.', 'info');
    } catch {
      showToast('Clipboard read blocked by browser. Press Ctrl+V / Cmd+V in this dialog to paste.', 'info');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const insertScreenshot = () => {
    if (!previewUrl) return;
    executeCommand('insertImage', previewUrl);
    setPreviewUrl(null);
    setIsOpen(false);
  };

  return (
    <>
      <SmallRibbonButton
        icon={Camera}
        label="Screenshot"
        onClick={() => setIsOpen(true)}
        iconClassName="text-purple-500 dark:text-purple-400"
      />
      {isOpen &&
        ReactDOM.createPortal(
          <div
            data-prodoc-modal="true"
            role="dialog"
            aria-modal="true"
            aria-label="Insert Screenshot"
            style={{
              top: `${vpBox.top}px`,
              left: `${vpBox.left}px`,
              width: `${vpBox.vw}px`,
              height: `${vpBox.vh}px`,
            }}
            className="fixed z-[110] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsOpen(false);
            }}
          >
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl w-full max-w-lg max-h-full flex flex-col overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Insert Screenshot</h2>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="p-4 space-y-3 overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleScreenCapture}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/40 text-xs font-medium text-slate-700 dark:text-slate-200"
                  >
                    <Monitor size={18} className="text-indigo-600 dark:text-indigo-400" />
                    <span>{busy ? 'Capturing...' : 'Capture Screen'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClipboardRead}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/40 text-xs font-medium text-slate-700 dark:text-slate-200"
                  >
                    <Clipboard size={18} className="text-purple-600 dark:text-purple-400" />
                    <span>Paste Clipboard</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/40 text-xs font-medium text-slate-700 dark:text-slate-200"
                  >
                    <Upload size={18} className="text-emerald-600 dark:text-emerald-400" />
                    <span>Choose File</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </div>

                {previewUrl ? (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 bg-slate-50 dark:bg-slate-800/50">
                    <img src={previewUrl} alt="Screenshot preview" className="max-h-56 w-auto mx-auto rounded" />
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    Capture a window, choose an image, or press <span className="font-mono font-semibold">Ctrl+V</span> to preview before inserting.
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!previewUrl}
                  onClick={insertScreenshot}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40"
                >
                  <Check size={14} /> Insert Screenshot
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
