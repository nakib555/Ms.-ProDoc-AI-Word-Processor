const SMART_MENU_OPEN_EVENT = 'prodoc:smart-menu-open';

export interface SmartMenuOpenDetail {
  id: string;
  keepOpenIds?: string[];
}

/**
 * Collects any enclosing smart menu IDs so nested dropdowns (e.g. a SmartSelect
 * inside a MenuPortal) do not close their parent container when opened.
 */
export function collectAncestorMenuIds(el: Element | null | undefined): string[] {
  const ids: string[] = [];
  let cur: Element | null | undefined = el;
  while (cur) {
    const menuId = cur.getAttribute('data-smart-menu-id');
    if (menuId) ids.push(menuId);
    cur = cur.parentElement;
  }
  return ids;
}

export function announceSmartMenuOpen(id: string, triggerEl?: Element | null): void {
  if (typeof window === 'undefined') return;
  const keepOpenIds = collectAncestorMenuIds(triggerEl);
  window.dispatchEvent(
    new CustomEvent<SmartMenuOpenDetail>(SMART_MENU_OPEN_EVENT, {
      detail: { id, keepOpenIds },
    })
  );
}

export function subscribeSmartMenuOpen(
  myId: string,
  onShouldClose: () => void,
  enabled = true
): () => void {
  if (!enabled || typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const detail = (e as CustomEvent<SmartMenuOpenDetail>).detail;
    if (!detail) return;
    if (detail.id === myId) return;
    if (detail.keepOpenIds && detail.keepOpenIds.includes(myId)) return;
    onShouldClose();
  };
  window.addEventListener(SMART_MENU_OPEN_EVENT, handler);
  return () => window.removeEventListener(SMART_MENU_OPEN_EVENT, handler);
}
