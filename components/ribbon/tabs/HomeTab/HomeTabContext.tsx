import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import { subscribeSmartMenuOpen } from '../../../../utils/smartMenuCoordinator';

interface HomeTabContextType {
  activeMenu: string | null;
  menuPos: { top: number; left: number };
  triggerElement: HTMLElement | null;
  toggleMenu: (id: string) => void;
  closeMenu: () => void;
  registerTrigger: (id: string, el: HTMLElement | null) => void;
}

const HomeTabContext = createContext<HomeTabContextType | undefined>(undefined);

export const HomeTabProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const [triggerElement, setTriggerElement] = useState<HTMLElement | null>(null);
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
        return menuId;
      }
      return prev;
    });
  }, []);

  const closeMenu = useCallback(() => {
    setActiveMenu(null);
    setTriggerElement(null);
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
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <HomeTabContext.Provider value={{ activeMenu, menuPos, triggerElement, toggleMenu, closeMenu, registerTrigger }}>
      {children}
    </HomeTabContext.Provider>
  );
};

export const useHomeTab = () => {
  const context = useContext(HomeTabContext);
  if (!context) {
    throw new Error('useHomeTab must be used within a HomeTabProvider');
  }
  return context;
};