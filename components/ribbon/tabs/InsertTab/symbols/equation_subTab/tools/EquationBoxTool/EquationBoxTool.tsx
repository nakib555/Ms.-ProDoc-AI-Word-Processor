
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Sigma } from 'lucide-react';
import { RibbonButton } from '../../../../../../common/RibbonButton';
import {
  getSavedEquations,
  EquationPreset,
} from '../../../../../../../../utils/equationPresets';
import { EquationGalleryMenu } from '../../common/EquationGalleryMenu';

export const EquationBoxTool: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [triggerEl, setTriggerEl] = useState<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const [savedEquations, setSavedEquations] = useState<EquationPreset[]>(() => getSavedEquations());

  useEffect(() => {
    const sync = () => setSavedEquations(getSavedEquations());
    window.addEventListener('prodoc:saved-equations-updated', sync);
    return () => window.removeEventListener('prodoc:saved-equations-updated', sync);
  }, []);

  const setRef = useCallback((el: HTMLDivElement | null) => {
    triggerRef.current = el;
    setTriggerEl(el);
  }, []);

  const closeMenu = useCallback(() => setIsOpen(false), []);

  return (
    <div ref={setRef} className="relative flex items-center h-full">
      <RibbonButton
        icon={Sigma}
        label="Equation"
        onClick={() => setIsOpen((prev) => !prev)}
        hasArrow
        expanded={isOpen}
        className="min-w-[60px]"
        title="Insert Equation or Built-In Formula (Alt+=)"
      />

      <EquationGalleryMenu
        id="equation-tab-gallery"
        isOpen={isOpen}
        triggerElement={triggerEl}
        closeMenu={closeMenu}
        savedEquations={savedEquations}
      />
    </div>
  );
};
