import React from 'react';

interface RibbonSectionProps {
  title: string;
  children: React.ReactNode;
}

export const RibbonSection: React.FC<RibbonSectionProps> = ({ title, children }) => (
  <div
    className="prodoc-ribbon-section flex items-center h-full py-1 relative flex-shrink-0"
    style={{
      minHeight: 'var(--ds-ribbon-section-min-height, 92px)',
      paddingLeft: 'var(--ds-ribbon-section-px, 12px)',
      paddingRight: 'var(--ds-ribbon-section-px, 12px)',
    }}
    title={title}
    aria-label={title}
  >
    <div
      className="flex items-center h-full min-h-0 flex-nowrap"
      style={{ gap: 'var(--ds-ribbon-section-gap, 8px)' }}
    >
      {children}
    </div>
  </div>
);
