import React from 'react';

const VARIANTS = {
  green: 'bg-[#e3f4ea] text-[#1f7a4a] border-[#bfe5cf]',
  amber: 'bg-[#fef3dc] text-[#9f620a] border-[#f6dfa8]',
  red: 'bg-[#fde9e6] text-[#b42f22] border-[#f7c8c0]',
  slate: 'bg-[#edf2f3] text-[#4b646e] border-[#d3dfe2]',
  teal: 'bg-[#e6f5f4] text-[#0b7877] border-[#bee3e1]',
  blue: 'bg-[#e6f0fa] text-[#155894] border-[#c4daf2]',
};

const DOTS = {
  green: 'bg-[#2e9e62]',
  amber: 'bg-[#d98c14]',
  red: 'bg-[#c0392b]',
  slate: 'bg-[#6b828c]',
  teal: 'bg-[#0e9594]',
  blue: 'bg-[#1d6fb8]',
};

export default function Badge({ children, variant = 'slate', dot = false, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${
        VARIANTS[variant] || VARIANTS.slate
      } ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${DOTS[variant] || DOTS.slate}`} />}
      {children}
    </span>
  );
}

export function DoseStatusBadge({ status }) {
  if (status === 'given') return <Badge variant="green" dot>Given</Badge>;
  if (status === 'pending') return <Badge variant="amber" dot>Pending</Badge>;
  if (status === 'missed') return <Badge variant="red" dot>Missed</Badge>;
  if (status === 'skipped') return <Badge variant="slate" dot>Skipped</Badge>;
  return <Badge>{status}</Badge>;
}
