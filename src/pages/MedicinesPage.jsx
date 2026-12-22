import React, { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, Search, PackagePlus, AlertTriangle, CalendarClock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  isLowStock,
  isNearExpiry,
  isExpired,
  daysUntil,
  formatDisplayDate,
  LOW_STOCK_THRESHOLD,
} from '../utils/helpers';
import Badge from '../components/ui/Badge';
import ActionGuard from '../components/ui/ActionGuard';
import EmptyState from '../components/ui/EmptyState';
import ConfirmModal from '../components/ui/ConfirmModal';
import MedicineFormModal from '../components/modals/MedicineFormModal';

export default function MedicinesPage() {
  const {
    data,
    globalSearch,
    permissions,
    addMedicine,
    updateMedicine,
    restockMedicine,
    deleteMedicine,
  } = useApp();

  const [filter, setFilter] = useState('all'); // all | low | expiring
  const [localSearch, setLocalSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const query = (localSearch || globalSearch).trim().toLowerCase();

  const lowCount = data.medicines.filter((m) => isLowStock(m)).length;
  const expCount = data.medicines.filter((m) => isNearExpiry(m) || isExpired(m)).length;

  const filtered = useMemo(() => {
    return data.medicines
      .filter((m) => {
        if (filter === 'low') return isLowStock(m);
        if (filter === 'expiring') return isNearExpiry(m) || isExpired(m);
        return true;
      })
      .filter((m) =>
        !query || `${m.name} ${m.strength} ${m.form} ${m.purpose}`.toLowerCase().includes(query)
      );
  }, [data.medicines, filter, query]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl text-[#17323b]">
            Medicines Catalogue ({data.medicines.length})
          </h2>
          <p className="text-xs text-[#526c76]">
            Low-stock warning activates below {LOW_STOCK_THRESHOLD} units. Near-expiry highlights within 60 days.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="flex items-center gap-2 bg-white border border-[#dce8e7] focus-within:border-[#0e9594] rounded-xl px-3 h-9">
            <Search className="w-3.5 h-3.5 text-[#6b828c]" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search medicines…"
              className="text-xs sm:text-sm bg-transparent outline-none w-36 sm:w-44"
            />
          </label>
          <ActionGuard
            allowed={permissions.manageMedicines}
            reason={permissions.reasons.manageMedicines}
          >
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0e9594] hover:bg-[#0b7877] text-white text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Medicine
            </button>
          </ActionGuard>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: 'all', label: `All (${data.medicines.length})` },
          { key: 'low', label: `Low Stock <10 (${lowCount})` },
          { key: 'expiring', label: `Near Expiry / Expired (${expCount})` },
        ].map((chip) => (
          <button
            key={chip.key}
            type="button"
            onClick={() => setFilter(chip.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              filter === chip.key
                ? 'bg-[#1d6fb8] border-[#1d6fb8] text-white'
                : 'bg-white border-[#dce8e7] text-[#425e68] hover:bg-[#edf5f4]'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Catalogue Table */}
      <div className="bg-white rounded-2xl border border-[#dce8e7] card-shadow overflow-hidden">
        {filtered.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#f4f9f9] text-[11px] font-bold uppercase tracking-wider text-[#526c76] border-b border-[#dce8e7]">
                <tr>
                  <th className="px-4 py-3">Medicine</th>
                  <th className="px-4 py-3">Form</th>
                  <th className="px-4 py-3">Stock Quantity</th>
                  <th className="px-4 py-3">Expiry Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ebf2f1]">
                {filtered.map((m) => {
                  const low = isLowStock(m);
                  const expired = isExpired(m);
                  const nearExp = isNearExpiry(m);
                  const days = daysUntil(m.expiry);
                  const rowBg = expired
                    ? 'bg-[#fff5f4]'
                    : low || nearExp
                    ? 'bg-[#fffbf2]'
                    : '';
                  return (
                    <tr key={m.id} className={`${rowBg} hover:bg-[#f4f9f9] transition-colors`}>
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#17323b]">
                          {m.name} <span className="font-semibold text-[#0e9594]">{m.strength}</span>
                        </div>
                        <div className="text-xs text-[#6b828c]">{m.purpose}</div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="slate">{m.form}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`font-display font-bold text-base ${
                              low ? 'text-[#c0392b]' : 'text-[#17323b]'
                            }`}
                          >
                            {m.stock}
                          </span>
                          <div className="w-20 h-2 rounded-full bg-[#e6eeee] overflow-hidden hidden sm:block">
                            <div
                              className={`h-full rounded-full ${
                                low ? 'bg-[#c0392b]' : 'bg-[#0e9594]'
                              }`}
                              style={{ width: `${Math.min(100, (m.stock / 60) * 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div
                          className={`text-xs font-semibold ${
                            expired
                              ? 'text-[#c0392b]'
                              : nearExp
                              ? 'text-[#b97a12]'
                              : 'text-[#35505a]'
                          }`}
                        >
                          {formatDisplayDate(m.expiry)}
                        </div>
                        <div className="text-[11px] text-[#6b828c]">
                          {expired
                            ? `${Math.abs(days)}d ago`
                            : nearExp
                            ? `In ${days} days`
                            : `${days}d remaining`}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {expired && (
                            <Badge variant="red">
                              <AlertTriangle className="w-3 h-3" /> Expired
                            </Badge>
                          )}
                          {!expired && nearExp && (
                            <Badge variant="amber">
                              <CalendarClock className="w-3 h-3" /> Near Expiry
                            </Badge>
                          )}
                          {low && (
                            <Badge variant="red" dot>
                              Low Stock
                            </Badge>
                          )}
                          {!low && !expired && !nearExp && (
                            <Badge variant="green" dot>
                              Healthy
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <ActionGuard
                            allowed={permissions.manageMedicines}
                            reason={permissions.reasons.manageMedicines}
                          >
                            <button
                              type="button"
                              onClick={() => restockMedicine(m.id, 20)}
                              title="Add 20 units to stock"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#e3f4ea] hover:bg-[#cdebd9] text-[#1f7a4a] text-xs font-semibold cursor-pointer"
                            >
                              <PackagePlus className="w-3.5 h-3.5" />
                              +20
                            </button>
                          </ActionGuard>
                          <ActionGuard
                            allowed={permissions.manageMedicines}
                            reason={permissions.reasons.manageMedicines}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setEditing(m);
                                setFormOpen(true);
                              }}
                              aria-label={`Edit ${m.name}`}
                              className="p-1.5 rounded-lg border border-[#dce8e7] text-[#35505a] hover:bg-[#edf5f4] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          </ActionGuard>
                          <ActionGuard
                            allowed={permissions.deleteMedicines}
                            reason={permissions.reasons.deleteMedicines}
                          >
                            <button
                              type="button"
                              onClick={() => setDeleting(m)}
                              aria-label={`Delete ${m.name}`}
                              className="p-1.5 rounded-lg border border-[#f5d0ca] text-[#c0392b] hover:bg-[#fde9e6] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </ActionGuard>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No medicines match your filter"
            description="Try switching filter chips or clearing your search query."
          />
        )}
      </div>

      <MedicineFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        medicine={editing}
        onSave={(payload) =>
          editing ? updateMedicine(editing.id, payload) : addMedicine(payload)
        }
      />

      <ConfirmModal
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && deleteMedicine(deleting.id)}
        title="Delete Medicine"
        confirmLabel="Delete Medicine"
        message={
          deleting
            ? `Delete ${deleting.name} ${deleting.strength}? Any linked prescriptions and scheduled doses for this medicine will also be removed.`
            : ''
        }
      />
    </div>
  );
}
