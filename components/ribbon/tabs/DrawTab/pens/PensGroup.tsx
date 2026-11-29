import React from 'react';
import { RibbonSection } from '../../../common/RibbonSection';
import { PenTool } from './PenTool';
import { AddPenTool } from './AddPenTool';
import { useDrawTab } from '../DrawTabContext';

export const PensGroup: React.FC = () => {
  const { pens } = useDrawTab();
  return (
    <RibbonSection title="Pens">
      <div className="flex h-full items-center gap-1 px-1">
        {pens.map((pen) => (
          <PenTool key={pen.id} config={pen} />
        ))}
        <AddPenTool />
      </div>
    </RibbonSection>
  );
};