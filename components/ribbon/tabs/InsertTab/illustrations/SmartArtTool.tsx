import React from 'react';
import { Workflow } from 'lucide-react';
import { SmallRibbonButton } from '../common/InsertTools';
import { useEditor } from '../../../../../contexts/EditorContext';

export const SmartArtTool: React.FC = () => {
  const { openSmartArtDialog } = useEditor();
  return (
    <SmallRibbonButton
      icon={Workflow}
      label="SmartArt"
      onClick={() => openSmartArtDialog('create')}
      iconClassName="text-emerald-500 dark:text-emerald-400"
    />
  );
};
