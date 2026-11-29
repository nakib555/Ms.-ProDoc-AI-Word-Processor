export interface AnchoredPopoverOptions {
  align?: 'left' | 'right' | 'end' | 'start';
  preferredSide?: 'top' | 'bottom';
  placementPreference?: 'top' | 'bottom';
  preferredWidth?: number;
  fallbackHeight?: number;
  idealMaxHeight?: number;
  gap?: number;
  offset?: number;
  margin?: number;
  maxWidthPadding?: number;
}

export interface AnchoredPopoverPosition {
  top: number;
  left: number;
  width?: number;
  maxWidth: string;
  maxHeight: string;
  placement: 'bottom' | 'top';
}

export interface VisualViewportBox {
  top: number;
  left: number;
  vw: number;
  vh: number;
}

export function getVisualViewportBox(): VisualViewportBox {
  if (typeof window === 'undefined') {
    return { top: 0, left: 0, vw: 1024, vh: 768 };
  }
  const vv = window.visualViewport;
  const vw = Math.round(vv?.width || window.innerWidth || document.documentElement.clientWidth || 1024);
  const vh = Math.round(vv?.height || window.innerHeight || document.documentElement.clientHeight || 768);
  const top = Math.round(vv?.offsetTop || 0);
  const left = Math.round(vv?.offsetLeft || 0);
  return { top, left, vw, vh };
}

export function getViewportDimensions(): { vw: number; vh: number } {
  const { vw, vh } = getVisualViewportBox();
  return { vw, vh };
}

export function computeAnchoredPopover(
  triggerRect: DOMRect,
  menuEl: HTMLElement | null,
  options: AnchoredPopoverOptions = {}
): AnchoredPopoverPosition {
  const { top: vpTop, left: vpLeft, vw, vh } = getVisualViewportBox();
  const baseMargin = options.margin ?? (vw < 640 ? 8 : 10);
  const padMargin = options.maxWidthPadding ? Math.max(baseMargin, Math.round(options.maxWidthPadding / 2)) : baseMargin;
  const margin = baseMargin;
  const gap = options.gap ?? options.offset ?? 4;
  const maxAllowedWidth = Math.max(120, vw - padMargin * 2);
  const maxAllowedHeight = Math.max(80, vh - margin * 2);

  const measuredRect = menuEl?.getBoundingClientRect();
  const rawWidth = measuredRect?.width || menuEl?.offsetWidth || options.preferredWidth || triggerRect.width || 220;
  const resolvedWidth = Math.min(maxAllowedWidth, rawWidth);
  const measuredHeight =
    measuredRect?.height ||
    menuEl?.offsetHeight ||
    options.fallbackHeight ||
    240;

  const isRightAligned = options.align === 'right' || options.align === 'end';
  let left = isRightAligned ? triggerRect.right - resolvedWidth : triggerRect.left;
  const minLeft = vpLeft + padMargin;
  const maxRight = vpLeft + vw - padMargin;

  if (left + resolvedWidth > maxRight) {
    if (!isRightAligned) {
      left = triggerRect.right - resolvedWidth;
    }
    if (left + resolvedWidth > maxRight) {
      left = maxRight - resolvedWidth;
    }
  }
  if (left < minLeft) {
    left = minLeft;
  }

  const minTop = vpTop + margin;
  const maxBottom = vpTop + vh - margin;
  const spaceBelow = Math.max(0, maxBottom - (triggerRect.bottom + gap));
  const spaceAbove = Math.max(0, triggerRect.top - gap - minTop);
  const capHeight = options.idealMaxHeight ? Math.min(options.idealMaxHeight, maxAllowedHeight) : maxAllowedHeight;

  const preferred = options.preferredSide || options.placementPreference;
  let placement: 'bottom' | 'top' = 'bottom';
  if (preferred === 'top') {
    placement = spaceAbove >= Math.min(measuredHeight, 120) || spaceAbove > spaceBelow ? 'top' : 'bottom';
  } else {
    placement = spaceBelow < measuredHeight && spaceAbove > spaceBelow ? 'top' : 'bottom';
  }

  let top = triggerRect.bottom + gap;
  let availableHeight = Math.min(capHeight, spaceBelow);

  if (placement === 'top') {
    availableHeight = Math.min(capHeight, Math.max(80, spaceAbove));
    const renderedH = Math.min(measuredHeight, availableHeight);
    top = Math.max(minTop, triggerRect.top - gap - renderedH);
  } else {
    const renderedH = Math.min(measuredHeight, Math.max(80, spaceBelow));
    top = Math.max(minTop, Math.min(top, maxBottom - renderedH));
    availableHeight = Math.min(capHeight, Math.max(80, maxBottom - top));
  }

  return {
    top: Math.round(top),
    left: Math.round(left),
    width: options.preferredWidth ? Math.min(maxAllowedWidth, options.preferredWidth) : undefined,
    maxWidth: `${maxAllowedWidth}px`,
    maxHeight: `${Math.max(80, Math.floor(availableHeight))}px`,
    placement,
  };
}

export function clampPointBox(
  anchorX: number,
  anchorY: number,
  menuEl: HTMLElement | null,
  options: { fallbackWidth?: number; fallbackHeight?: number; margin?: number; flipOnOverflow?: boolean } = {}
): { left: number; top: number; maxWidth: number; maxHeight: number } {
  const { top: vpTop, left: vpLeft, vw, vh } = getVisualViewportBox();
  const margin = options.margin ?? (vw < 640 ? 8 : 12);
  const maxWidth = Math.max(120, vw - margin * 2);
  const maxHeight = Math.max(80, vh - margin * 2);

  const rect = menuEl?.getBoundingClientRect();
  const actualW = Math.min(maxWidth, rect?.width || menuEl?.offsetWidth || options.fallbackWidth || 240);
  const actualH = Math.min(maxHeight, rect?.height || menuEl?.offsetHeight || options.fallbackHeight || 280);

  let left = anchorX;
  let top = anchorY;

  if (options.flipOnOverflow !== false) {
    if (left + actualW + margin > vpLeft + vw) {
      left = left - actualW;
    }
    if (top + actualH + margin > vpTop + vh) {
      top = top - actualH;
    }
  }

  left = Math.max(vpLeft + margin, Math.min(left, vpLeft + vw - actualW - margin));
  top = Math.max(vpTop + margin, Math.min(top, vpTop + vh - actualH - margin));

  return {
    left: Math.round(left),
    top: Math.round(top),
    maxWidth,
    maxHeight,
  };
}
