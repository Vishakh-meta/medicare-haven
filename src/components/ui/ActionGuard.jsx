import React from 'react';

/**
 * Wraps an interactive control with a tooltip explaining why it is disabled
 * when the current user role lacks permission.
 */
export default function ActionGuard({ allowed, reason, children, className = '' }) {
  if (allowed) return children;
  return (
    <span
      title={reason}
      className={`inline-flex group relative cursor-not-allowed ${className}`}
      aria-disabled="true"
    >
      <span className="pointer-events-none opacity-50">{children}</span>
      <span
        role="tooltip"
        className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2.5 py-1.5 rounded-lg bg-[#17323b] text-white text-[11px] font-medium whitespace-nowrap shadow-lg z-30"
      >
        {reason}
      </span>
    </span>
  );
}
