
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Sigma } from 'lucide-react';
import { RibbonButton } from '../../../common/RibbonButton';
import {
  getSavedEquations,
  EquationPreset,
} from '../../../../../utils/equationPresets';
import { EquationGalleryMenu } from './equation_subTab/common/EquationGalleryMenu';

export const EquationTool: React.FC = () => {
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
        title="Insert Equation or Built-in Formula (Alt+=)"
      />

      <EquationGalleryMenu
        id="insert-equation-gallery"
        isOpen={isOpen}
        triggerElement={triggerEl}
        closeMenu={closeMenu}
        savedEquations={savedEquations}
        showScratchpadButton
      />
    </div>
  );
};
