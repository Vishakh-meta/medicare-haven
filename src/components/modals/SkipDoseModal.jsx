import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';

const COMMON_REASONS = [
  'Resident sleeping peacefully',
  'Doctor instructed to hold dose',
  'Away with family',
  'Mild nausea / stomach upset',
  'Fasting for lab test',
];

export default function SkipDoseModal({ isOpen, onClose, doseLabel, onConfirm }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setReason('');
    setError('');
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('Please enter or select a reason for skipping this dose.');
      return;
    }
    onConfirm(reason.trim());
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Skip Dose — Reason Required"
      subtitle={doseLabel}
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <span className="block text-xs font-semibold text-[#526c76] mb-2">Quick reasons</span>
          <div className="flex flex-wrap gap-1.5">
            {COMMON_REASONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setReason(r);
                  setError('');
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                  reason === r
                    ? 'bg-[#e6f5f4] border-[#0e9594] text-[#0b7877]'
                    : 'bg-[#f4f8f8] border-[#dce8e7] text-[#425e68] hover:bg-[#e8f2f2]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="skip-reason" className="block text-xs font-semibold text-[#17323b] mb-1">
            Reason for skipping *
          </label>
          <textarea
            id="skip-reason"
            rows={3}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError('');
            }}
            placeholder="Describe why this dose was skipped…"
            className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none resize-none"
          />
          {error && <p className="text-xs text-[#c0392b] mt-1">{error}</p>}
        </div>

        <div className="flex justify-end gap-2.5 pt-3 border-t border-[#ebf2f1]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-[#425e68] bg-[#f0f6f6] hover:bg-[#e2ecec] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#526c76] hover:bg-[#3f555d] cursor-pointer"
          >
            Confirm Skip
          </button>
        </div>
      </form>
    </Modal>
  );
}
