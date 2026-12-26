import React from 'react';

const DemoNotice: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div
    role="note"
    className={`bg-amber-50 border border-amber-300 rounded-xl p-4 text-amber-900 text-sm leading-relaxed text-center ${className}`}
  >
    {children}
  </div>
);

export default DemoNotice;
