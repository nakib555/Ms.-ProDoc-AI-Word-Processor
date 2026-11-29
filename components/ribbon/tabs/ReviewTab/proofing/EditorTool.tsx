import React, { useState } from 'react';
import { FileSearch } from 'lucide-react';
import { RibbonButton } from '../../../common/RibbonButton';
import { ProofingDialog } from './ProofingDialog';

export const EditorTool: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <RibbonButton
        icon={FileSearch}
        label="Editor"
        onClick={() => setIsOpen(true)}
        title="Open Editor Score & Proofing Audit"
      />
      <ProofingDialog isOpen={isOpen} title="Document Editor Audit" onClose={() => setIsOpen(false)} />
    </>
  );
};
