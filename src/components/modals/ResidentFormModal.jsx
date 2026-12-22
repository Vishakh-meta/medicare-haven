import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';

export default function ResidentFormModal({ isOpen, onClose, resident, onSave }) {
  const [form, setForm] = useState({
    name: '',
    age: '',
    gender: 'Female',
    room: '',
    blood: 'O+',
    phone: '',
    emergency: '',
    conditions: '',
    allergies: 'None known',
    doctor: 'Dr. Meera Kulkarni',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (resident) {
      setForm({
        name: resident.name || '',
        age: String(resident.age ?? ''),
        gender: resident.gender || 'Female',
        room: resident.room || '',
        blood: resident.blood || 'O+',
        phone: resident.phone || '',
        emergency: resident.emergency || '',
        conditions: resident.conditions || '',
        allergies: resident.allergies || 'None known',
        doctor: resident.doctor || 'Dr. Meera Kulkarni',
      });
    } else {
      setForm({
        name: '',
        age: '',
        gender: 'Female',
        room: '',
        blood: 'O+',
        phone: '',
        emergency: '',
        conditions: '',
        allergies: 'None known',
        doctor: 'Dr. Meera Kulkarni',
      });
    }
    setErrors({});
  }, [resident, isOpen]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2) errs.name = 'Please enter full name.';
    const ageNum = Number(form.age);
    if (!form.age || Number.isNaN(ageNum) || ageNum < 50 || ageNum > 115)
      errs.age = 'Age must be between 50 and 115.';
    if (!form.room.trim()) errs.room = 'Room number is required (e.g. A-104).';
    if (!form.emergency.trim()) errs.emergency = 'Emergency contact is required.';
    if (!form.conditions.trim()) errs.conditions = 'Enter medical conditions or "None".';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const ok = onSave({
      ...form,
      name: form.name.trim(),
      age: Number(form.age),
      room: form.room.trim().toUpperCase(),
      emergency: form.emergency.trim(),
      conditions: form.conditions.trim(),
      allergies: form.allergies.trim() || 'None known',
    });
    if (ok !== false) onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={resident ? 'Edit Resident' : 'Add New Resident'}
      subtitle="All fields marked with * are required."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="res-name" className="block text-xs font-semibold text-[#17323b] mb-1">
              Full Name *
            </label>
            <input
              id="res-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Subbamma Hegde"
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
            {errors.name && <p className="text-xs text-[#c0392b] mt-1">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="res-age" className="block text-xs font-semibold text-[#17323b] mb-1">
                Age *
              </label>
              <input
                id="res-age"
                type="number"
                min="50"
                max="115"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                placeholder="78"
                className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
              />
              {errors.age && <p className="text-xs text-[#c0392b] mt-1">{errors.age}</p>}
            </div>
            <div>
              <label htmlFor="res-gender" className="block text-xs font-semibold text-[#17323b] mb-1">
                Gender
              </label>
              <select
                id="res-gender"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm bg-white focus:border-[#0e9594] outline-none"
              >
                <option>Female</option>
                <option>Male</option>
                <option>Other</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="res-room" className="block text-xs font-semibold text-[#17323b] mb-1">
              Room Number *
            </label>
            <input
              id="res-room"
              value={form.room}
              onChange={(e) => setForm({ ...form, room: e.target.value })}
              placeholder="A-103"
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
            {errors.room && <p className="text-xs text-[#c0392b] mt-1">{errors.room}</p>}
          </div>

          <div>
            <label htmlFor="res-blood" className="block text-xs font-semibold text-[#17323b] mb-1">
              Blood Group
            </label>
            <select
              id="res-blood"
              value={form.blood}
              onChange={(e) => setForm({ ...form, blood: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm bg-white focus:border-[#0e9594] outline-none"
            >
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="res-phone" className="block text-xs font-semibold text-[#17323b] mb-1">
              Phone
            </label>
            <input
              id="res-phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98450 00000"
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
          </div>

          <div>
            <label htmlFor="res-doctor" className="block text-xs font-semibold text-[#17323b] mb-1">
              Assigned Doctor
            </label>
            <input
              id="res-doctor"
              value={form.doctor}
              onChange={(e) => setForm({ ...form, doctor: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="res-emergency" className="block text-xs font-semibold text-[#17323b] mb-1">
              Emergency Contact *
            </label>
            <input
              id="res-emergency"
              value={form.emergency}
              onChange={(e) => setForm({ ...form, emergency: e.target.value })}
              placeholder="Name (Relation) · +91 98450 XXXXX"
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
            {errors.emergency && <p className="text-xs text-[#c0392b] mt-1">{errors.emergency}</p>}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="res-conditions" className="block text-xs font-semibold text-[#17323b] mb-1">
              Medical Conditions *
            </label>
            <textarea
              id="res-conditions"
              rows={2}
              value={form.conditions}
              onChange={(e) => setForm({ ...form, conditions: e.target.value })}
              placeholder="e.g. Type 2 Diabetes, Hypertension"
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none resize-none"
            />
            {errors.conditions && <p className="text-xs text-[#c0392b] mt-1">{errors.conditions}</p>}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="res-allergies" className="block text-xs font-semibold text-[#17323b] mb-1">
              Allergies
            </label>
            <input
              id="res-allergies"
              value={form.allergies}
              onChange={(e) => setForm({ ...form, allergies: e.target.value })}
              placeholder="None known"
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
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
            {resident ? 'Save Changes' : 'Add Resident'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
