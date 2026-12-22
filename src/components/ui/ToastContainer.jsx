import React from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const STYLES = {
  success: { border: 'border-l-[#2e9e62]', icon: CheckCircle2, color: 'text-[#2e9e62]' },
  error: { border: 'border-l-[#c0392b]', icon: AlertCircle, color: 'text-[#c0392b]' },
  warning: { border: 'border-l-[#d98c14]', icon: AlertTriangle, color: 'text-[#d98c14]' },
  info: { border: 'border-l-[#1d6fb8]', icon: Info, color: 'text-[#1d6fb8]' },
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (!toasts.length) return null;

  return (
    <div
      id="toast-container"
      className="fixed top-4 right-4 left-4 sm:left-auto z-[80] flex flex-col gap-2.5 sm:w-full sm:max-w-sm pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const s = STYLES[t.type] || STYLES.success;
        const Icon = s.icon;
        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-2.5 bg-white border border-[#dce8e7] border-l-4 ${s.border} rounded-xl px-3.5 py-3 shadow-lg animate-slide-up`}
          >
            <Icon className={`w-4.5 h-4.5 shrink-0 mt-0.5 ${s.color}`} />
            <p className="text-sm font-medium text-[#17323b] flex-1 leading-snug">{t.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="text-[#789098] hover:text-[#17323b] p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
