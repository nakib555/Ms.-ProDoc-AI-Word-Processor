import React, { useState } from 'react';
import { SpellCheck } from 'lucide-react';
import { SmallRibbonButton } from '../common/ReviewTools';
import { ProofingDialog } from './ProofingDialog';

export const SpellingGrammarTool: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <SmallRibbonButton
        icon={SpellCheck}
        label="Spelling & Grammar"
        onClick={() => setIsOpen(true)}
        className="text-slate-700"
        iconClassName="text-red-600 dark:text-red-400"
      />
      <ProofingDialog isOpen={isOpen} title="Spelling & Grammar Check" onClose={() => setIsOpen(false)} />
    </>
  );
};
