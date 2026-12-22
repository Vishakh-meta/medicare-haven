import React from 'react';
import { getAvatarColor, getInitials } from '../../utils/helpers';

export default function Avatar({ name, size = 'md', className = '' }) {
  const sizes = {
    xs: 'w-7 h-7 text-[11px]',
    sm: 'w-9 h-9 text-xs',
    md: 'w-11 h-11 text-sm',
    lg: 'w-14 h-14 text-lg',
    xl: 'w-16 h-16 text-xl',
  };
  return (
    <div
      className={`${sizes[size] || sizes.md} rounded-full flex items-center justify-center font-bold text-white shrink-0 select-none shadow-sm ${className}`}
      style={{ backgroundColor: getAvatarColor(name) }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </div>
  );
}
