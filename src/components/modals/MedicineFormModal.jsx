import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import { getRelativeDate } from '../../data/seedData';

export default function MedicineFormModal({ isOpen, onClose, medicine, onSave }) {
  const [form, setForm] = useState({
    name: '',
    strength: '',
    form: 'Tablet',
    purpose: '',
    stock: '',
    expiry: getRelativeDate(180),
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (medicine) {
      setForm({
        name: medicine.name || '',
        strength: medicine.strength || '',
        form: medicine.form || 'Tablet',
        purpose: medicine.purpose || '',
        stock: String(medicine.stock ?? 0),
        expiry: medicine.expiry || getRelativeDate(180),
      });
    } else {
      setForm({
        name: '',
        strength: '',
        form: 'Tablet',
        purpose: '',
        stock: '30',
        expiry: getRelativeDate(180),
      });
    }
    setErrors({});
  }, [medicine, isOpen]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Medicine name is required.';
    if (!form.strength.trim()) errs.strength = 'Strength is required (e.g. 500 mg).';
    if (form.stock === '' || Number.isNaN(Number(form.stock)) || Number(form.stock) < 0)
      errs.stock = 'Stock must be 0 or greater.';
    if (!form.expiry) errs.expiry = 'Expiry date is required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const ok = onSave({
      name: form.name.trim(),
      strength: form.strength.trim(),
      form: form.form,
      purpose: form.purpose.trim() || 'General care',
      stock: Number(form.stock),
      expiry: form.expiry,
    });
    if (ok !== false) onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={medicine ? 'Edit Medicine' : 'Add Medicine to Catalogue'}
      subtitle="Low-stock alerts automatically trigger when quantity is below 10."
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="med-name" className="block text-xs font-semibold text-[#17323b] mb-1">
              Medicine Name *
            </label>
            <input
              id="med-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Paracetamol"
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
            {errors.name && <p className="text-xs text-[#c0392b] mt-1">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="med-strength" className="block text-xs font-semibold text-[#17323b] mb-1">
              Strength *
            </label>
            <input
              id="med-strength"
              value={form.strength}
              onChange={(e) => setForm({ ...form, strength: e.target.value })}
              placeholder="e.g. 500 mg"
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
            {errors.strength && <p className="text-xs text-[#c0392b] mt-1">{errors.strength}</p>}
          </div>

          <div>
            <label htmlFor="med-form" className="block text-xs font-semibold text-[#17323b] mb-1">
              Form
            </label>
            <select
              id="med-form"
              value={form.form}
              onChange={(e) => setForm({ ...form, form: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm bg-white focus:border-[#0e9594] outline-none"
            >
              <option>Tablet</option>
              <option>Capsule</option>
              <option>Syrup</option>
              <option>Inhaler</option>
              <option>Sachet</option>
              <option>Drops</option>
            </select>
          </div>

          <div>
            <label htmlFor="med-stock" className="block text-xs font-semibold text-[#17323b] mb-1">
              Stock Quantity *
            </label>
            <input
              id="med-stock"
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
            {errors.stock && <p className="text-xs text-[#c0392b] mt-1">{errors.stock}</p>}
          </div>

          <div>
            <label htmlFor="med-expiry" className="block text-xs font-semibold text-[#17323b] mb-1">
              Expiry Date *
            </label>
            <input
              id="med-expiry"
              type="date"
              value={form.expiry}
              onChange={(e) => setForm({ ...form, expiry: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
            {errors.expiry && <p className="text-xs text-[#c0392b] mt-1">{errors.expiry}</p>}
          </div>

          <div>
            <label htmlFor="med-purpose" className="block text-xs font-semibold text-[#17323b] mb-1">
              Purpose / Category
            </label>
            <input
              id="med-purpose"
              value={form.purpose}
              onChange={(e) => setForm({ ...form, purpose: e.target.value })}
              placeholder="e.g. Blood pressure"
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
            {medicine ? 'Save Changes' : 'Add Medicine'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
