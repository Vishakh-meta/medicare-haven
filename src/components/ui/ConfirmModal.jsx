import React from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm action',
  message,
  confirmLabel = 'Confirm',
  danger = true,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="flex gap-3.5 items-start">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            danger ? 'bg-[#fde9e6] text-[#c0392b]' : 'bg-[#e6f5f4] text-[#0e9594]'
          }`}
        >
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-[#35505a] leading-relaxed pt-1">{message}</p>
      </div>
      <div className="flex items-center justify-end gap-2.5 mt-6 pt-4 border-t border-[#ebf2f1]">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-xl text-sm font-semibold text-[#425e68] bg-[#f0f6f6] hover:bg-[#e2ecec] transition-colors cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm?.();
            onClose?.();
          }}
          className={`px-4 py-2 rounded-xl text-sm font-semibold text-white transition-colors cursor-pointer ${
            danger
              ? 'bg-[#c0392b] hover:bg-[#a52f22]'
              : 'bg-[#0e9594] hover:bg-[#0b7877]'
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
