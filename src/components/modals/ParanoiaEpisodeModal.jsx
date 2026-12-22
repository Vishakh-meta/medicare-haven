import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import { getRelativeDate } from '../../data/seedData';
import { formatTimeNow } from '../../utils/helpers';

export default function ParanoiaEpisodeModal({ isOpen, onClose, residents, onSave }) {
  const [form, setForm] = useState({
    residentId: '',
    date: getRelativeDate(0),
    time: formatTimeNow(),
    duration: '20 min',
    severity: 'Moderate',
    doctorNotified: 'Nurse informed',
    antecedent: '',
    behaviour: '',
    consequence: '',
    intervention: '',
    outcome: '',
    followUp: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setForm({
        residentId: String(residents[0]?.id || ''),
        date: getRelativeDate(0),
        time: formatTimeNow(),
        duration: '20 min',
        severity: 'Moderate',
        doctorNotified: 'Nurse informed',
        antecedent: '',
        behaviour: '',
        consequence: '',
        intervention: '',
        outcome: '',
        followUp: '',
      });
      setErrors({});
    }
  }, [isOpen, residents]);

  const validate = () => {
    const errs = {};
    if (!form.residentId) errs.residentId = 'Select a resident.';
    if (!form.antecedent.trim()) errs.antecedent = 'Describe what happened just before (trigger).';
    if (!form.behaviour.trim()) errs.behaviour = 'Describe the behaviour observed.';
    if (!form.consequence.trim()) errs.consequence = 'Describe the staff response / consequence.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const ok = onSave({
      ...form,
      residentId: Number(form.residentId),
      antecedent: form.antecedent.trim(),
      behaviour: form.behaviour.trim(),
      consequence: form.consequence.trim(),
      intervention: form.intervention.trim() || 'Calm reassurance and redirection',
      outcome: form.outcome.trim() || 'Settled safely',
      followUp: form.followUp.trim(),
    });
    if (ok !== false) onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Log Paranoia Episode (ABC Format)"
      subtitle="Antecedent → Behaviour → Consequence · Always notify doctor for sudden new episodes."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="ep-res" className="block text-xs font-semibold text-[#17323b] mb-1">
              Resident *
            </label>
            <select
              id="ep-res"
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
            {errors.residentId && <p className="text-xs text-[#c0392b] mt-1">{errors.residentId}</p>}
          </div>

          <div>
            <label htmlFor="ep-sev" className="block text-xs font-semibold text-[#17323b] mb-1">
              Severity
            </label>
            <select
              id="ep-sev"
              value={form.severity}
              onChange={(e) => setForm({ ...form, severity: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm bg-white focus:border-[#0e9594] outline-none"
            >
              <option>Low</option>
              <option>Moderate</option>
              <option>High</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="ep-date" className="block text-xs font-semibold text-[#17323b] mb-1">
                Date
              </label>
              <input
                id="ep-date"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-2.5 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
              />
            </div>
            <div>
              <label htmlFor="ep-time" className="block text-xs font-semibold text-[#17323b] mb-1">
                Time
              </label>
              <input
                id="ep-time"
                type="time"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="w-full px-2.5 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="ep-dur" className="block text-xs font-semibold text-[#17323b] mb-1">
                Duration
              </label>
              <input
                id="ep-dur"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="20 min"
                className="w-full px-2.5 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
              />
            </div>
            <div>
              <label htmlFor="ep-doc" className="block text-xs font-semibold text-[#17323b] mb-1">
                Notified
              </label>
              <select
                id="ep-doc"
                value={form.doctorNotified}
                onChange={(e) => setForm({ ...form, doctorNotified: e.target.value })}
                className="w-full px-2 py-2 rounded-xl border border-[#cfdfdf] text-xs bg-white focus:border-[#0e9594] outline-none"
              >
                <option>Nurse informed</option>
                <option>Yes — Dr. Meera Kulkarni</option>
                <option>Yes — Dr. Arvind Shetty</option>
                <option>Not yet</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="ep-a" className="block text-xs font-semibold text-[#17323b] mb-1">
            A — Antecedent (Possible trigger before episode) *
          </label>
          <textarea
            id="ep-a"
            rows={2}
            value={form.antecedent}
            onChange={(e) => setForm({ ...form, antecedent: e.target.value })}
            placeholder="e.g. Routine change, misplaced belonging, pain, unfamiliar staff…"
            className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none resize-none"
          />
          {errors.antecedent && <p className="text-xs text-[#c0392b] mt-1">{errors.antecedent}</p>}
        </div>

        <div>
          <label htmlFor="ep-b" className="block text-xs font-semibold text-[#17323b] mb-1">
            B — Behaviour (What the resident said or did) *
          </label>
          <textarea
            id="ep-b"
            rows={2}
            value={form.behaviour}
            onChange={(e) => setForm({ ...form, behaviour: e.target.value })}
            placeholder="e.g. Insisted her purse was taken and refused to eat dinner…"
            className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none resize-none"
          />
          {errors.behaviour && <p className="text-xs text-[#c0392b] mt-1">{errors.behaviour}</p>}
        </div>

        <div>
          <label htmlFor="ep-c" className="block text-xs font-semibold text-[#17323b] mb-1">
            C — Consequence (How staff responded & immediate effect) *
          </label>
          <textarea
            id="ep-c"
            rows={2}
            value={form.consequence}
            onChange={(e) => setForm({ ...form, consequence: e.target.value })}
            placeholder="e.g. Acknowledged feelings calmly, did not argue, checked room together…"
            className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none resize-none"
          />
          {errors.consequence && <p className="text-xs text-[#c0392b] mt-1">{errors.consequence}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="ep-int" className="block text-xs font-semibold text-[#17323b] mb-1">
              Intervention
            </label>
            <input
              id="ep-int"
              value={form.intervention}
              onChange={(e) => setForm({ ...form, intervention: e.target.value })}
              placeholder="e.g. Warm water, family phone call, music"
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
          </div>
          <div>
            <label htmlFor="ep-out" className="block text-xs font-semibold text-[#17323b] mb-1">
              Outcome
            </label>
            <input
              id="ep-out"
              value={form.outcome}
              onChange={(e) => setForm({ ...form, outcome: e.target.value })}
              placeholder="e.g. Settled in 20 minutes, ate meal"
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="ep-follow" className="block text-xs font-semibold text-[#17323b] mb-1">
            Follow-up Needed (optional — leave blank if resolved)
          </label>
          <input
            id="ep-follow"
            value={form.followUp}
            onChange={(e) => setForm({ ...form, followUp: e.target.value })}
            placeholder="e.g. Doctor review to rule out infection or dehydration"
            className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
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
            Save Episode
          </button>
        </div>
      </form>
    </Modal>
  );
}
