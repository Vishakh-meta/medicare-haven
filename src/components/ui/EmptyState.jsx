import React from 'react';
import { SearchX } from 'lucide-react';

export default function EmptyState({ icon: Icon = SearchX, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4">
      <div className="w-12 h-12 rounded-2xl bg-[#e6f5f4] text-[#0e9594] flex items-center justify-center mb-3">
        <Icon className="w-6 h-6" />
      </div>
      <h4 className="font-display font-semibold text-[#17323b] text-base">{title}</h4>
      {description && <p className="text-sm text-[#526c76] mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
