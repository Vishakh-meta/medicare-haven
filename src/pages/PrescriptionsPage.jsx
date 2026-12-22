import React, { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, Clock, Calendar, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDisplayDate } from '../utils/helpers';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import ActionGuard from '../components/ui/ActionGuard';
import EmptyState from '../components/ui/EmptyState';
import ConfirmModal from '../components/ui/ConfirmModal';
import PrescriptionFormModal from '../components/modals/PrescriptionFormModal';

export default function PrescriptionsPage() {
  const {
    data,
    globalSearch,
    permissions,
    addPrescription,
    updatePrescription,
    deletePrescription,
  } = useApp();

  const [residentFilter, setResidentFilter] = useState('all');
  const [localSearch, setLocalSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const medMap = useMemo(
    () => Object.fromEntries(data.medicines.map((m) => [m.id, m])),
    [data.medicines]
  );

  const query = (localSearch || globalSearch).trim().toLowerCase();

  const grouped = useMemo(() => {
    return data.residents
      .filter((r) => residentFilter === 'all' || String(r.id) === residentFilter)
      .map((r) => {
        const items = data.prescriptions
          .filter((p) => p.residentId === r.id)
          .filter((p) => {
            if (!query) return true;
            const m = medMap[p.medicineId];
            return `${r.name} ${r.room} ${m?.name || ''} ${p.by} ${p.note}`
              .toLowerCase()
              .includes(query);
          });
        return { resident: r, items };
      })
      .filter((g) => g.items.length > 0);
  }, [data.residents, data.prescriptions, residentFilter, query, medMap]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl text-[#17323b]">
            Prescriptions ({data.prescriptions.length})
          </h2>
          <p className="text-xs text-[#526c76]">
            Grouped by resident. Editing a prescription automatically regenerates today’s pending doses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={residentFilter}
            onChange={(e) => setResidentFilter(e.target.value)}
            aria-label="Filter by resident"
            className="h-9 px-3 rounded-xl border border-[#dce8e7] bg-white text-xs sm:text-sm text-[#17323b] outline-none"
          >
            <option value="all">All Residents</option>
            {data.residents.map((r) => (
              <option key={r.id} value={String(r.id)}>
                {r.name} ({r.room})
              </option>
            ))}
          </select>

          <label className="flex items-center gap-2 bg-white border border-[#dce8e7] focus-within:border-[#0e9594] rounded-xl px-3 h-9">
            <Search className="w-3.5 h-3.5 text-[#6b828c]" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search medicine or doctor…"
              className="text-xs sm:text-sm bg-transparent outline-none w-36 sm:w-44"
            />
          </label>

          <ActionGuard
            allowed={permissions.managePrescriptions}
            reason={permissions.reasons.managePrescriptions}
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
              Add Prescription
            </button>
          </ActionGuard>
        </div>
      </div>

      {/* Grouped Cards */}
      {grouped.length ? (
        <div className="space-y-4">
          {grouped.map(({ resident: r, items }) => (
            <section
              key={r.id}
              className="bg-white rounded-2xl border border-[#dce8e7] card-shadow overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-[#f4f9f9] border-b border-[#e3eded]">
                <div className="flex items-center gap-3">
                  <Avatar name={r.name} size="sm" />
                  <div>
                    <h3 className="font-display font-bold text-sm sm:text-base text-[#17323b]">
                      {r.name}
                    </h3>
                    <p className="text-xs text-[#526c76]">
                      Room {r.room} · Allergies: {r.allergies}
                    </p>
                  </div>
                </div>
                <Badge variant="teal">
                  {items.length} Prescription{items.length === 1 ? '' : 's'}
                </Badge>
              </div>

              <div className="divide-y divide-[#ebf2f1]">
                {items.map((rx) => {
                  const m = medMap[rx.medicineId];
                  return (
                    <div
                      key={rx.id}
                      className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-5 py-4 hover:bg-[#fafdfd] transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-[#17323b]">
                            {m ? `${m.name} ${m.strength}` : 'Medicine removed'}
                          </span>
                          <Badge variant="slate">{rx.dosage}</Badge>
                          <Badge variant="blue">{rx.frequency}</Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-[#526c76]">
                          <span className="inline-flex items-center gap-1 font-semibold text-[#0b7877]">
                            <Clock className="w-3.5 h-3.5" />
                            {rx.times.join(', ')}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {formatDisplayDate(rx.start)} → {formatDisplayDate(rx.end)}
                          </span>
                          <span>By {rx.by}</span>
                        </div>
                        {rx.note && (
                          <p className="text-xs text-[#425e68] mt-1">Note: {rx.note}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <ActionGuard
                          allowed={permissions.managePrescriptions}
                          reason={permissions.reasons.managePrescriptions}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(rx);
                              setFormOpen(true);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#dce8e7] text-xs font-semibold text-[#35505a] hover:bg-[#edf5f4] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
                        </ActionGuard>
                        <ActionGuard
                          allowed={permissions.managePrescriptions}
                          reason={permissions.reasons.managePrescriptions}
                        >
                          <button
                            type="button"
                            onClick={() => setDeleting(rx)}
                            aria-label="Delete prescription"
                            className="p-1.5 rounded-lg border border-[#f5d0ca] text-[#c0392b] hover:bg-[#fde9e6] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </ActionGuard>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#dce8e7] card-shadow">
          <EmptyState
            title="No prescriptions found"
            description="Adjust your resident filter or search term, or add a new prescription."
          />
        </div>
      )}

      <PrescriptionFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        prescription={editing}
        residents={data.residents}
        medicines={data.medicines}
        onSave={(payload) =>
          editing ? updatePrescription(editing.id, payload) : addPrescription(payload)
        }
      />

      <ConfirmModal
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && deletePrescription(deleting.id)}
        title="Delete Prescription"
        confirmLabel="Remove"
        message="Remove this prescription and clear its remaining pending doses for today? Already given dose logs are preserved for history."
      />
    </div>
  );
}
