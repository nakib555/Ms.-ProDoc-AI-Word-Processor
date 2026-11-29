import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import { subscribeSmartMenuOpen } from '../../../../utils/smartMenuCoordinator';
import type { PenConfig } from './pens/PenTool';

export const DEFAULT_PEN_CONFIGS: PenConfig[] = [
  { id: 'pen_black', type: 'pen', label: 'Black Pen', colors: { body: '#0f172a', accent: '#334155', tip: '#0f172a' } },
  { id: 'pen_red', type: 'pen', label: 'Red Pen', colors: { body: '#dc2626', accent: '#991b1b', tip: '#dc2626' } },
  { id: 'pencil', type: 'pencil', label: 'Pencil', colors: { body: '#e2e8f0', accent: '#94a3b8', tip: '#64748b' } },
  { id: 'highlighter', type: 'highlighter', label: 'Highlighter', colors: { body: '#facc15', accent: '#eab308', tip: '#facc15' } },
  { id: 'pen_blue', type: 'pen', label: 'Blue Pen', colors: { body: '#2563eb', accent: '#1d4ed8', tip: '#2563eb' } },
  { id: 'pen_galaxy', type: 'galaxy', label: 'Galaxy Pen', colors: { body: 'linear-gradient(135deg, #6366f1, #d946ef)', accent: '#4338ca', tip: '#6366f1' } },
];

interface DrawTabContextType {
  activeMenu: string | null;
  menuPos: { top: number; left: number };
  triggerElement: HTMLElement | null;
  toggleMenu: (id: string) => void;
  closeMenu: () => void;
  registerTrigger: (id: string, el: HTMLElement | null) => void;
  activeTool: string;
  setActiveTool: (toolId: string) => void;
  pens: PenConfig[];
  addCustomPen: (pen: Omit<PenConfig, 'id'>) => void;
  inkToShape: boolean;
  toggleInkToShape: () => void;
}

const DrawTabContext = createContext<DrawTabContextType | undefined>(undefined);

export const DrawTabProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const [triggerElement, setTriggerElement] = useState<HTMLElement | null>(null);
  const [activeTool, setActiveTool] = useState<string>('select');
  const [pens, setPens] = useState<PenConfig[]>(DEFAULT_PEN_CONFIGS);
  const [inkToShape, setInkToShape] = useState<boolean>(false);
  const triggerRefs = useRef<{ [key: string]: HTMLElement | null }>({});

  const registerTrigger = useCallback((id: string, el: HTMLElement | null) => {
    triggerRefs.current[id] = el;
  }, []);

  const toggleMenu = useCallback((menuId: string) => {
    setActiveMenu((prev) => {
      if (prev === menuId) {
        setTriggerElement(null);
        return null;
      }

      const trigger = triggerRefs.current[menuId];
      if (trigger) {
        const rect = trigger.getBoundingClientRect();
        setMenuPos({ top: rect.bottom, left: rect.left });
        setTriggerElement(trigger);
      }
      return menuId;
    });
  }, []);

  const closeMenu = useCallback(() => {
    setActiveMenu(null);
    setTriggerElement(null);
  }, []);

  const addCustomPen = useCallback((pen: Omit<PenConfig, 'id'>) => {
    const id = `pen_custom_${Date.now().toString(36)}`;
    setPens((prev) => [...prev, { ...pen, id }]);
    setActiveTool(id);
  }, []);

  const toggleInkToShape = useCallback(() => {
    setInkToShape((prev) => {
      const next = !prev;
      window.dispatchEvent(new CustomEvent('prodoc:ink-to-shape-change', { detail: { enabled: next } }));
      return next;
    });
  }, []);

  useEffect(() => {
    if (!activeMenu) return;
    return subscribeSmartMenuOpen(activeMenu, closeMenu, true);
  }, [activeMenu, closeMenu]);

  useEffect(() => {
    let lastWidth = window.innerWidth;
    const handleResize = () => {
      const nextWidth = window.innerWidth;
      if (Math.abs(nextWidth - lastWidth) >= 2) {
        lastWidth = nextWidth;
        setActiveMenu(null);
        setTriggerElement(null);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <DrawTabContext.Provider
      value={{
        activeMenu,
        menuPos,
        triggerElement,
        toggleMenu,
        closeMenu,
        registerTrigger,
        activeTool,
        setActiveTool,
        pens,
        addCustomPen,
        inkToShape,
        toggleInkToShape,
      }}
    >
      {children}
    </DrawTabContext.Provider>
  );
};

export const useDrawTab = () => {
  const context = useContext(DrawTabContext);
  if (!context) {
    throw new Error('useDrawTab must be used within a DrawTabProvider');
  }
  return context;
};