
import React, { useState, useEffect } from 'react';
import { Keyboard } from 'lucide-react';
import { RibbonSection } from '../../../../../common/RibbonSection';
import { RibbonButton } from '../../../../../common/RibbonButton';
import { EquationBoxTool } from './EquationBoxTool/EquationBoxTool';
import { InkEquationTool } from './InkEquationTool/InkEquationTool';
import {
  getMathKeyboardMode,
  toggleMathKeyboardMode,
  MathKeyboardMode,
} from '../common/mathUtils';

export const ToolsGroup: React.FC = () => {
  const [kbdMode, setKbdMode] = useState<MathKeyboardMode>(() => getMathKeyboardMode());

  useEffect(() => {
    const onMode = (e: Event) => {
      const detail = (e as CustomEvent)?.detail;
      if (detail?.mode === 'os' || detail?.mode === 'math') {
        setKbdMode(detail.mode);
      } else {
        setKbdMode(getMathKeyboardMode());
      }
    };
    window.addEventListener('prodoc:math-keyboard-mode', onMode);
    return () => window.removeEventListener('prodoc:math-keyboard-mode', onMode);
  }, []);

  return (
    <RibbonSection title="Tools">
        <div className="flex gap-1 h-full">
            <EquationBoxTool />
            <InkEquationTool />
            <RibbonButton
              icon={Keyboard}
              label={kbdMode === 'os' ? 'OS Keybd' : 'Math Keybd'}
              active={kbdMode === 'os'}
              onClick={() => setKbdMode(toggleMathKeyboardMode())}
              title={
                kbdMode === 'os'
                  ? 'Phone/OS Keyboard enabled inside equations (click to switch to Math Keyboard)'
                  : 'Math Virtual Keyboard enabled inside equations (click to use Phone/OS Keyboard)'
              }
              iconClassName={kbdMode === 'os' ? 'text-blue-600 dark:text-blue-400' : 'text-indigo-600 dark:text-indigo-400'}
            />
        </div>
    </RibbonSection>
  );
};
