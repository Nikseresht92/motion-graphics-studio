import React from 'react';

export interface LtrSpanProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
}

/**
 * Isolates English brand names (`Anker R50i NC`, `Soundcore`) and numeric
 * readouts (`0.000015 s`) cleanly inside RTL Persian text flows.
 */
export const LtrSpan: React.FC<LtrSpanProps> = ({ children, style }) => (
  <span
    dir="ltr"
    style={{
      unicodeBidi: 'isolate',
      display: 'inline-block',
      ...style,
    }}
  >
    {children}
  </span>
);
