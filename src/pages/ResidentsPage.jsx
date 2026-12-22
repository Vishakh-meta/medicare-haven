import React, { useState, useMemo } from 'react';
import {
  Plus,
  LayoutGrid,
  List,
  Eye,
  Pencil,
  Trash2,
  Phone,
  Stethoscope,
  Search,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import ActionGuard from '../components/ui/ActionGuard';
import EmptyState from '../components/ui/EmptyState';
import ConfirmModal from '../components/ui/ConfirmModal';
import ResidentFormModal from '../components/modals/ResidentFormModal';
import ResidentProfileModal from '../components/modals/ResidentProfileModal';

export default function ResidentsPage() {
  const {
    data,
    globalSearch,
    permissions,
    addResident,
    updateResident,
    deleteResident,
  } = useApp();

  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [localSearch, setLocalSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const query = (localSearch || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!query) return data.residents;
    return data.residents.filter((r) =>
      `${r.name} ${r.room} ${r.conditions} ${r.blood} ${r.doctor} ${r.allergies}`
        .toLowerCase()
        .includes(query)
    );
  }, [data.residents, query]);

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl text-[#17323b]">
            Residents ({data.residents.length})
          </h2>
          <p className="text-xs text-[#526c76]">
            Manage resident profiles, allergies, emergency contacts and assigned doctors.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="flex items-center gap-2 bg-white border border-[#dce8e7] focus-within:border-[#0e9594] rounded-xl px-3 h-9">
            <Search className="w-3.5 h-3.5 text-[#6b828c]" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Filter residents…"
              className="text-xs sm:text-sm bg-transparent outline-none w-36 sm:w-44"
            />
          </label>

          <div className="inline-flex rounded-xl border border-[#dce8e7] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-label="Card view"
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'cards' ? 'bg-[#e6f5f4] text-[#0b7877]' : 'text-[#6b828c]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'table' ? 'bg-[#e6f5f4] text-[#0b7877]' : 'text-[#6b828c]'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <ActionGuard
            allowed={permissions.manageResidents}
            reason={permissions.reasons.manageResidents}
          >
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0e9594] hover:bg-[#0b7877] text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Resident
            </button>
          </ActionGuard>
        </div>
      </div>

      {/* Empty State */}
      {!filtered.length && (
        <div className="bg-white rounded-2xl border border-[#dce8e7] card-shadow">
          <EmptyState
            title="No residents found"
            description="Try clearing your search filter or add a new resident profile."
            action={
              localSearch && (
                <button
                  type="button"
                  onClick={() => setLocalSearch('')}
                  className="px-4 py-2 rounded-xl bg-[#e6f5f4] text-[#0b7877] text-xs font-semibold cursor-pointer"
                >
                  Clear filter
                </button>
              )
            }
          />
        </div>
      )}

      {/* Card Grid */}
      {filtered.length > 0 && viewMode === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((r) => {
            const rxCount = data.prescriptions.filter((p) => p.residentId === r.id).length;
            const onWatch = data.sundownWatch.includes(r.id);
            return (
              <article
                key={r.id}
                className="bg-white rounded-2xl border border-[#dce8e7] p-5 card-shadow card-shadow-hover flex flex-col"
              >
                <div className="flex items-start gap-3.5">
                  <Avatar name={r.name} size="lg" />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display font-bold text-base text-[#17323b] truncate">
                      {r.name}
                    </h3>
                    <p className="text-xs text-[#526c76] font-medium mt-0.5">
                      {r.gender} · Age {r.age}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <Badge variant="teal">Room {r.room}</Badge>
                      <Badge variant="blue">{r.blood}</Badge>
                      {onWatch && <Badge variant="amber">Sundown Watch</Badge>}
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-xs text-[#35505a] flex-1">
                  <p>
                    <span className="font-semibold text-[#526c76]">Conditions:</span> {r.conditions}
                  </p>
                  <p>
                    <span className="font-semibold text-[#526c76]">Allergies:</span>{' '}
                    <span className={r.allergies !== 'None known' ? 'text-[#b42f22] font-semibold' : ''}>
                      {r.allergies}
                    </span>
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-[#526c76]">
                    <Stethoscope className="w-3.5 h-3.5 text-[#0e9594] shrink-0" />
                    <span className="truncate">{r.doctor}</span>
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-[#526c76]">
                    <Phone className="w-3.5 h-3.5 text-[#1d6fb8] shrink-0" />
                    <span className="truncate">{r.emergency}</span>
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 mt-4 pt-3.5 border-t border-[#ebf2f1]">
                  <span className="text-[11px] font-semibold text-[#526c76]">
                    {rxCount} prescription{rxCount === 1 ? '' : 's'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setViewing(r)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1d6fb8] hover:bg-[#155894] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Profile
                    </button>
                    <ActionGuard
                      allowed={permissions.manageResidents}
                      reason={permissions.reasons.manageResidents}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(r);
                          setFormOpen(true);
                        }}
                        aria-label={`Edit ${r.name}`}
                        className="p-1.5 rounded-lg border border-[#dce8e7] text-[#35505a] hover:bg-[#edf5f4] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </ActionGuard>
                    <ActionGuard
                      allowed={permissions.deleteResidents}
                      reason={permissions.reasons.deleteResidents}
                    >
                      <button
                        type="button"
                        onClick={() => setDeleting(r)}
                        aria-label={`Delete ${r.name}`}
                        className="p-1.5 rounded-lg border border-[#f5d0ca] text-[#c0392b] hover:bg-[#fde9e6] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </ActionGuard>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Table View */}
      {filtered.length > 0 && viewMode === 'table' && (
        <div className="bg-white rounded-2xl border border-[#dce8e7] card-shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#f4f9f9] text-[11px] font-bold uppercase tracking-wider text-[#526c76] border-b border-[#dce8e7]">
                <tr>
                  <th className="px-4 py-3">Resident</th>
                  <th className="px-4 py-3">Room / Blood</th>
                  <th className="px-4 py-3">Conditions &amp; Allergies</th>
                  <th className="px-4 py-3">Emergency Contact</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ebf2f1]">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-[#f8fcfc]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={r.name} size="sm" />
                        <div>
                          <div className="font-bold text-[#17323b]">{r.name}</div>
                          <div className="text-xs text-[#526c76]">
                            {r.gender} · Age {r.age}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <Badge variant="teal">{r.room}</Badge>
                        <Badge variant="blue">{r.blood}</Badge>
                      </div>
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      <div className="text-xs text-[#17323b] font-medium truncate">
                        {r.conditions}
                      </div>
                      <div className="text-[11px] text-[#6b828c]">Allergies: {r.allergies}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#35505a]">{r.emergency}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewing(r)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#e6f0fa] text-[#155894] text-xs font-semibold hover:bg-[#d5e6f7] cursor-pointer"
                        >
                          View
                        </button>
                        <ActionGuard
                          allowed={permissions.manageResidents}
                          reason={permissions.reasons.manageResidents}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(r);
                              setFormOpen(true);
                            }}
                            aria-label={`Edit ${r.name}`}
                            className="p-1.5 rounded-lg border border-[#dce8e7] text-[#35505a] hover:bg-[#edf5f4] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </ActionGuard>
                        <ActionGuard
                          allowed={permissions.deleteResidents}
                          reason={permissions.reasons.deleteResidents}
                        >
                          <button
                            type="button"
                            onClick={() => setDeleting(r)}
                            aria-label={`Delete ${r.name}`}
                            className="p-1.5 rounded-lg border border-[#f5d0ca] text-[#c0392b] hover:bg-[#fde9e6] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </ActionGuard>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      <ResidentFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        resident={editing}
        onSave={(payload) =>
          editing ? updateResident(editing.id, payload) : addResident(payload)
        }
      />

      <ResidentProfileModal resident={viewing} onClose={() => setViewing(null)} />

      <ConfirmModal
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && deleteResident(deleting.id)}
        title="Delete Resident"
        confirmLabel="Delete Safely"
        message={
          deleting
            ? `Are you sure you want to remove ${deleting.name} (Room ${deleting.room})? Their linked prescriptions, scheduled doses, and behaviour care history will also be safely removed so no broken records remain.`
            : ''
        }
      />
    </div>
  );
}
