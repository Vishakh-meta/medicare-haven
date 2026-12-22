import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import { getRelativeDate } from '../../data/seedData';

export default function SundownObsModal({ isOpen, onClose, residents, defaultResidentId, onSave }) {
  const [form, setForm] = useState({
    residentId: '',
    date: getRelativeDate(0),
    time: '19:30',
    confusion: 'Increased',
    agitation: '2',
    pacing: 'No',
    verbal: '',
    activity: 'Familiar music / radio songs',
    response: 'Settled',
    appetite: 'Ate dinner normally',
    notes: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setForm({
        residentId: String(defaultResidentId || residents[0]?.id || ''),
        date: getRelativeDate(0),
        time: '19:30',
        confusion: 'Increased',
        agitation: '2',
        pacing: 'No',
        verbal: '',
        activity: 'Familiar music / radio songs',
        response: 'Settled',
        appetite: 'Ate dinner normally',
        notes: '',
      });
      setError('');
    }
  }, [isOpen, defaultResidentId, residents]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.residentId) {
      setError('Please select a resident.');
      return;
    }
    const ok = onSave({
      ...form,
      residentId: Number(form.residentId),
      agitation: Number(form.agitation),
      verbal: form.verbal.trim() || 'Calm, no repeated requests',
      notes: form.notes.trim() || 'Checked pain, toilet, thirst and lighting before activity.',
    });
    if (ok !== false) onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record Sundown Observation"
      subtitle="Evening observation window: 16:00 – 20:00"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && (
          <p className="text-xs font-semibold text-[#b42f22] bg-[#fde9e6] px-3 py-2 rounded-lg">
            {error}
          </p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="sd-res" className="block text-xs font-semibold text-[#17323b] mb-1">
              Resident *
            </label>
            <select
              id="sd-res"
              value={form.residentId}
              onChange={(e) => setForm({ ...form, residentId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm bg-white focus:border-[#0e9594] outline-none"
            >
              {residents.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} (Room {r.room})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sd-time" className="block text-xs font-semibold text-[#17323b] mb-1">
              Observation Time
            </label>
            <input
              id="sd-time"
              type="time"
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
          </div>

          <div>
            <label htmlFor="sd-conf" className="block text-xs font-semibold text-[#17323b] mb-1">
              Confusion vs Morning
            </label>
            <select
              id="sd-conf"
              value={form.confusion}
              onChange={(e) => setForm({ ...form, confusion: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm bg-white focus:border-[#0e9594] outline-none"
            >
              <option>About usual</option>
              <option>Slightly increased</option>
              <option>Increased</option>
              <option>Markedly increased</option>
            </select>
          </div>

          <div>
            <label htmlFor="sd-agit" className="block text-xs font-semibold text-[#17323b] mb-1">
              Agitation Level (0–3)
            </label>
            <select
              id="sd-agit"
              value={form.agitation}
              onChange={(e) => setForm({ ...form, agitation: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm bg-white focus:border-[#0e9594] outline-none"
            >
              <option value="0">0 — Calm</option>
              <option value="1">1 — Mildly restless</option>
              <option value="2">2 — Agitated</option>
              <option value="3">3 — Very agitated / trying to leave</option>
            </select>
          </div>

          <div>
            <label htmlFor="sd-pace" className="block text-xs font-semibold text-[#17323b] mb-1">
              Pacing / Wandering
            </label>
            <select
              id="sd-pace"
              value={form.pacing}
              onChange={(e) => setForm({ ...form, pacing: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm bg-white focus:border-[#0e9594] outline-none"
            >
              <option>No</option>
              <option>Yes — restless in room</option>
              <option>Yes — walked corridor with support</option>
              <option>Yes — tried main door</option>
            </select>
          </div>

          <div>
            <label htmlFor="sd-app" className="block text-xs font-semibold text-[#17323b] mb-1">
              Appetite at Dinner
            </label>
            <select
              id="sd-app"
              value={form.appetite}
              onChange={(e) => setForm({ ...form, appetite: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm bg-white focus:border-[#0e9594] outline-none"
            >
              <option>Ate dinner normally</option>
              <option>Ate less than usual</option>
              <option>Refused dinner</option>
              <option>Not yet served</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="sd-verbal" className="block text-xs font-semibold text-[#17323b] mb-1">
            Verbal Behaviour
          </label>
          <input
            id="sd-verbal"
            value={form.verbal}
            onChange={(e) => setForm({ ...form, verbal: e.target.value })}
            placeholder="e.g. Repeatedly asked to go home or called for family"
            className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="sd-act" className="block text-xs font-semibold text-[#17323b] mb-1">
              Calming Activity Offered
            </label>
            <select
              id="sd-act"
              value={form.activity}
              onChange={(e) => setForm({ ...form, activity: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm bg-white focus:border-[#0e9594] outline-none"
            >
              <option>Familiar music / radio songs</option>
              <option>Short supported corridor walk</option>
              <option>Family photo album and warm drink</option>
              <option>Evening tea in lounge with staff</option>
              <option>Phone/video call with family</option>
              <option>Quiet room, lights on, curtains closed</option>
            </select>
          </div>
          <div>
            <label htmlFor="sd-resp" className="block text-xs font-semibold text-[#17323b] mb-1">
              Response to Activity
            </label>
            <select
              id="sd-resp"
              value={form.response}
              onChange={(e) => setForm({ ...form, response: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm bg-white focus:border-[#0e9594] outline-none"
            >
              <option>Settled</option>
              <option>Settled in about 20 minutes</option>
              <option>Partly settled — still restless</option>
              <option>Not settled — escalate to nurse</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="sd-notes" className="block text-xs font-semibold text-[#17323b] mb-1">
            Handover Notes
          </label>
          <textarea
            id="sd-notes"
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Basic needs checked, what worked best, what to monitor…"
            className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none resize-none"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-4 border-t border-[#ebf2f1]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-[#425e68] bg-[#f0f6f6] hover:bg-[#e2ecec] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#0e9594] hover:bg-[#0b7877] cursor-pointer"
          >
            Save Observation
          </button>
        </div>
      </form>
    </Modal>
  );
}
