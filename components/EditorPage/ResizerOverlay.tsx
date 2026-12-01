/* eslint-disable react-hooks/immutability */
import React, { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';

interface ResizerOverlayProps {
  target: HTMLElement;
  container: HTMLElement;
  scale: number;
  onUpdate: () => void;
  onClear: () => void;
  onDelete?: () => void;
}

export const ResizerOverlay: React.FC<ResizerOverlayProps> = ({
  target,
  container,
  scale,
  onUpdate,
  onDelete,
}) => {
  const [rect, setRect] = useState(target.getBoundingClientRect());
  const [isResizing, setIsResizing] = useState(false);

  useEffect(() => {
    const updateRect = () => {
      const parentEl = container.parentElement;
      if (!parentEl) return;
      const containerRect = parentEl.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();

      setRect({
        top: (targetRect.top - containerRect.top) / scale,
        left: (targetRect.left - containerRect.left) / scale,
        width: targetRect.width / scale,
        height: targetRect.height / scale,
        bottom: 0,
        right: 0,
        x: 0,
        y: 0,
        toJSON: () => {},
      });
    };
    updateRect();
    window.addEventListener('resize', updateRect);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateRect) : null;
    observer?.observe(target);
    return () => {
      window.removeEventListener('resize', updateRect);
      observer?.disconnect();
    };
  }, [target, container, scale, isResizing]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, direction: string) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    const startX = e.clientX;
    const startY = e.clientY;
    const boxRect = target.getBoundingClientRect();
    const startWidth = target.clientWidth || boxRect.width / scale || 100;
    const startHeight = target.clientHeight || boxRect.height / scale || 100;
    const aspectRatio = Math.max(0.05, startWidth / Math.max(1, startHeight));

    const handlePointerMove = (ev: PointerEvent) => {
      const deltaX = (ev.clientX - startX) / scale;
      const deltaY = (ev.clientY - startY) / scale;

      let newWidth = startWidth;
      let newHeight = startHeight;

      if (direction.includes('e')) newWidth = startWidth + deltaX;
      if (direction.includes('w')) newWidth = startWidth - deltaX;
      if (direction.includes('s')) newHeight = startHeight + deltaY;
      if (direction.includes('n')) newHeight = startHeight - deltaY;

      if (direction.length === 2 && !ev.shiftKey) {
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
          newHeight = newWidth / aspectRatio;
        } else {
          newWidth = newHeight * aspectRatio;
        }
      }

      const maxAllowedWidth = Math.max(80, container.clientWidth || container.parentElement?.clientWidth || 720);
      const finalWidth = Math.min(maxAllowedWidth, Math.max(20, newWidth));
      const finalHeight =
        direction.length === 2 && !ev.shiftKey
          ? Math.max(20, finalWidth / aspectRatio)
          : Math.max(20, newHeight);

      const isSmartArt = target.classList.contains('prodoc-smartart');
      target.style.width = `${Math.round(finalWidth)}px`;
      target.style.height = isSmartArt ? 'auto' : `${Math.round(finalHeight)}px`;
      const computedH = isSmartArt ? (target.getBoundingClientRect().height / scale) || finalHeight : finalHeight;
      setRect((prev) => ({
        ...prev,
        width: finalWidth,
        height: computedH,
      }));
    };

    const handlePointerUp = () => {
      setIsResizing(false);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      onUpdate();
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  return (
    <div
      className="absolute border-2 border-blue-500 z-50 pointer-events-none rounded-[2px]"
      style={{
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      }}
    >
      {onDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDelete();
          }}
          onMouseDown={(e) => e.preventDefault()}
          title="Delete selected item"
          aria-label="Delete selected item"
          className="absolute -top-7 right-0 h-6 px-1.5 rounded bg-slate-900/90 hover:bg-rose-600 text-white text-[10px] font-medium flex items-center gap-1 shadow-sm pointer-events-auto transition-colors"
        >
          <Trash2 className="w-3 h-3" />
          <span>Delete</span>
        </button>
      )}
      {['nw', 'ne', 'sw', 'se'].map((dir) => (
        <div
          key={dir}
          onPointerDown={(e) => handlePointerDown(e, dir)}
          className="absolute w-4 h-4 bg-white border-2 border-blue-600 rounded-full pointer-events-auto shadow-sm"
          style={{
            top: dir.includes('n') ? -8 : 'auto',
            bottom: dir.includes('s') ? -8 : 'auto',
            left: dir.includes('w') ? -8 : 'auto',
            right: dir.includes('e') ? -8 : 'auto',
            cursor: `${dir}-resize`,
            touchAction: 'none',
          }}
        />
      ))}
    </div>
  );
};
