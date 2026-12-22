import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';

export default function StaffFormModal({ isOpen, onClose, onSave }) {
  const [form, setForm] = useState({
    name: '',
    role: 'Caregiver',
    shift: 'Morning · 6 AM – 2 PM',
    phone: '',
    email: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setForm({
        name: '',
        role: 'Caregiver',
        shift: 'Morning · 6 AM – 2 PM',
        phone: '',
        email: '',
      });
      setErrors({});
    }
  }, [isOpen]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2) errs.name = 'Full name is required.';
    if (!form.phone.trim()) errs.phone = 'Phone number is required.';
    if (!form.email.trim() || !form.email.includes('@')) errs.email = 'Valid email is required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const ok = onSave({
      ...form,
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim().toLowerCase(),
    });
    if (ok !== false) onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Staff Member"
      subtitle="Admin can activate or deactivate accounts anytime."
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="st-name" className="block text-xs font-semibold text-[#17323b] mb-1">
              Full Name *
            </label>
            <input
              id="st-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Priya Rao"
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
            {errors.name && <p className="text-xs text-[#c0392b] mt-1">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="st-role" className="block text-xs font-semibold text-[#17323b] mb-1">
              Role
            </label>
            <select
              id="st-role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm bg-white focus:border-[#0e9594] outline-none"
            >
              <option>Caregiver</option>
              <option>Nurse</option>
              <option>Doctor</option>
              <option>Admin</option>
            </select>
          </div>

          <div>
            <label htmlFor="st-phone" className="block text-xs font-semibold text-[#17323b] mb-1">
              Phone *
            </label>
            <input
              id="st-phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98450 XXXXX"
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
            {errors.phone && <p className="text-xs text-[#c0392b] mt-1">{errors.phone}</p>}
          </div>

          <div>
            <label htmlFor="st-shift" className="block text-xs font-semibold text-[#17323b] mb-1">
              Shift
            </label>
            <select
              id="st-shift"
              value={form.shift}
              onChange={(e) => setForm({ ...form, shift: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm bg-white focus:border-[#0e9594] outline-none"
            >
              <option>Morning · 6 AM – 2 PM</option>
              <option>Evening · 2 PM – 10 PM</option>
              <option>Night · 10 PM – 6 AM</option>
              <option>Visiting · 9 AM – 1 PM</option>
              <option>Visiting · 4 PM – 7 PM</option>
              <option>Full day · 8 AM – 6 PM</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="st-email" className="block text-xs font-semibold text-[#17323b] mb-1">
              Email Address *
            </label>
            <input
              id="st-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="name@medicarehaven.in"
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
            {errors.email && <p className="text-xs text-[#c0392b] mt-1">{errors.email}</p>}
          </div>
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
            Add Staff Member
          </button>
        </div>
      </form>
    </Modal>
  );
}
