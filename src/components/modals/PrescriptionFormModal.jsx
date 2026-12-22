import React, { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Modal from '../ui/Modal';
import { getRelativeDate } from '../../data/seedData';

export default function PrescriptionFormModal({
  isOpen,
  onClose,
  prescription,
  residents,
  medicines,
  onSave,
}) {
  const [form, setForm] = useState({
    residentId: '',
    medicineId: '',
    dosage: '1 tablet',
    frequency: 'Once daily',
    times: ['08:00'],
    start: getRelativeDate(0),
    end: getRelativeDate(60),
    by: 'Dr. Meera Kulkarni',
    note: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (prescription) {
      setForm({
        residentId: String(prescription.residentId),
        medicineId: String(prescription.medicineId),
        dosage: prescription.dosage || '1 tablet',
        frequency: prescription.frequency || 'Once daily',
        times: prescription.times?.length ? [...prescription.times] : ['08:00'],
        start: prescription.start || getRelativeDate(0),
        end: prescription.end || getRelativeDate(60),
        by: prescription.by || 'Dr. Meera Kulkarni',
        note: prescription.note || '',
      });
    } else {
      setForm({
        residentId: String(residents[0]?.id || ''),
        medicineId: String(medicines[0]?.id || ''),
        dosage: '1 tablet',
        frequency: 'Once daily',
        times: ['08:00'],
        start: getRelativeDate(0),
        end: getRelativeDate(60),
        by: 'Dr. Meera Kulkarni',
        note: '',
      });
    }
    setErrors({});
  }, [prescription, residents, medicines, isOpen]);

  const handleFrequencyChange = (freq) => {
    let defaultTimes = form.times;
    if (freq === 'Once daily') defaultTimes = [form.times[0] || '08:00'];
    if (freq === 'Twice daily') defaultTimes = ['08:00', '20:00'];
    if (freq === 'Thrice daily') defaultTimes = ['07:30', '13:30', '20:30'];
    if (freq === 'Four times daily') defaultTimes = ['07:00', '12:00', '17:00', '21:30'];
    setForm({ ...form, frequency: freq, times: defaultTimes });
  };

  const updateTime = (idx, value) => {
    const updated = [...form.times];
    updated[idx] = value;
    setForm({ ...form, times: updated });
  };

  const addTimeSlot = () => {
    setForm({ ...form, times: [...form.times, '18:00'] });
  };

  const removeTimeSlot = (idx) => {
    if (form.times.length <= 1) return;
    setForm({ ...form, times: form.times.filter((_, i) => i !== idx) });
  };

  const validate = () => {
    const errs = {};
    if (!form.residentId) errs.residentId = 'Select a resident.';
    if (!form.medicineId) errs.medicineId = 'Select a medicine.';
    if (!form.dosage.trim()) errs.dosage = 'Dosage is required.';
    if (!form.times.length || form.times.some((t) => !t)) errs.times = 'All dose times must be valid.';
    if (!form.start) errs.start = 'Start date is required.';
    if (!form.end) errs.end = 'End date is required.';
    if (form.start && form.end && form.end < form.start)
      errs.end = 'End date cannot be before start date.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const uniqueTimes = [...new Set(form.times)].sort();
    const ok = onSave({
      residentId: Number(form.residentId),
      medicineId: Number(form.medicineId),
      dosage: form.dosage.trim(),
      frequency: form.frequency,
      times: uniqueTimes,
      start: form.start,
      end: form.end,
      by: form.by.trim() || 'Dr. Meera Kulkarni',
      note: form.note.trim(),
    });
    if (ok !== false) onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={prescription ? 'Edit Prescription' : 'Add Prescription'}
      subtitle="Saving automatically regenerates today’s pending doses (already recorded doses are preserved)."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="rx-res" className="block text-xs font-semibold text-[#17323b] mb-1">
              Resident *
            </label>
            <select
              id="rx-res"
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
            <label htmlFor="rx-med" className="block text-xs font-semibold text-[#17323b] mb-1">
              Medicine *
            </label>
            <select
              id="rx-med"
              value={form.medicineId}
              onChange={(e) => setForm({ ...form, medicineId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm bg-white focus:border-[#0e9594] outline-none"
            >
              {medicines.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} {m.strength} ({m.form})
                </option>
              ))}
            </select>
            {errors.medicineId && <p className="text-xs text-[#c0392b] mt-1">{errors.medicineId}</p>}
          </div>

          <div>
            <label htmlFor="rx-dosage" className="block text-xs font-semibold text-[#17323b] mb-1">
              Dosage *
            </label>
            <input
              id="rx-dosage"
              value={form.dosage}
              onChange={(e) => setForm({ ...form, dosage: e.target.value })}
              placeholder="e.g. 1 tablet / 10 ml"
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
            {errors.dosage && <p className="text-xs text-[#c0392b] mt-1">{errors.dosage}</p>}
          </div>

          <div>
            <label htmlFor="rx-freq" className="block text-xs font-semibold text-[#17323b] mb-1">
              Frequency
            </label>
            <select
              id="rx-freq"
              value={form.frequency}
              onChange={(e) => handleFrequencyChange(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm bg-white focus:border-[#0e9594] outline-none"
            >
              <option>Once daily</option>
              <option>Twice daily</option>
              <option>Thrice daily</option>
              <option>Four times daily</option>
            </select>
          </div>
        </div>

        {/* Dose Times */}
        <div className="p-3.5 rounded-xl bg-[#f4f9f9] border border-[#dce8e7]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#17323b]">
              Scheduled Times per Day *
            </span>
            <button
              type="button"
              onClick={addTimeSlot}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0e9594] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add time
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.times.map((time, idx) => (
              <div key={idx} className="flex items-center gap-1.5 bg-white px-2.5 py-1.5 rounded-xl border border-[#cfdfdf]">
                <input
                  type="time"
                  value={time}
                  onChange={(e) => updateTime(idx, e.target.value)}
                  aria-label={`Dose time ${idx + 1}`}
                  className="text-sm text-[#17323b] outline-none"
                />
                {form.times.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeTimeSlot(idx)}
                    aria-label="Remove dose time"
                    className="text-[#c0392b] hover:bg-[#fde9e6] p-1 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
          {errors.times && <p className="text-xs text-[#c0392b] mt-1">{errors.times}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="rx-start" className="block text-xs font-semibold text-[#17323b] mb-1">
              Start Date *
            </label>
            <input
              id="rx-start"
              type="date"
              value={form.start}
              onChange={(e) => setForm({ ...form, start: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
            {errors.start && <p className="text-xs text-[#c0392b] mt-1">{errors.start}</p>}
          </div>

          <div>
            <label htmlFor="rx-end" className="block text-xs font-semibold text-[#17323b] mb-1">
              End Date *
            </label>
            <input
              id="rx-end"
              type="date"
              value={form.end}
              onChange={(e) => setForm({ ...form, end: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
            {errors.end && <p className="text-xs text-[#c0392b] mt-1">{errors.end}</p>}
          </div>

          <div>
            <label htmlFor="rx-by" className="block text-xs font-semibold text-[#17323b] mb-1">
              Prescribed By
            </label>
            <input
              id="rx-by"
              value={form.by}
              onChange={(e) => setForm({ ...form, by: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="rx-note" className="block text-xs font-semibold text-[#17323b] mb-1">
            Instructions / Notes
          </label>
          <input
            id="rx-note"
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            placeholder="e.g. Give after food with warm water"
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
            {prescription ? 'Update Prescription' : 'Create Prescription'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
