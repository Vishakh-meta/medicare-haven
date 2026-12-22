import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  XCircle,
  SkipForward,
  RotateCcw,
  Sun,
  CloudSun,
  Sunset,
  Moon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getRelativeDate } from '../data/seedData';
import { computeAdherence, getTimeGroup, TIME_GROUPS } from '../utils/helpers';
import Avatar from '../components/ui/Avatar';
import Badge, { DoseStatusBadge } from '../components/ui/Badge';
import ActionGuard from '../components/ui/ActionGuard';
import EmptyState from '../components/ui/EmptyState';
import SkipDoseModal from '../components/modals/SkipDoseModal';

const GROUP_ICONS = {
  Morning: Sun,
  Afternoon: CloudSun,
  Evening: Sunset,
  Night: Moon,
};

export default function DoseTrackingPage() {
  const { data, globalSearch, permissions, recordDose, undoDose } = useApp();
  const [statusFilter, setStatusFilter] = useState('all');
  const [skippingDose, setSkippingDose] = useState(null);

  const today = getRelativeDate(0);
  const resMap = useMemo(
    () => Object.fromEntries(data.residents.map((r) => [r.id, r])),
    [data.residents]
  );
  const medMap = useMemo(
    () => Object.fromEntries(data.medicines.map((m) => [m.id, m])),
    [data.medicines]
  );
  const rxMap = useMemo(
    () => Object.fromEntries(data.prescriptions.map((p) => [p.id, p])),
    [data.prescriptions]
  );

  const todayDoses = useMemo(
    () =>
      data.doses
        .filter((d) => d.date === today)
        .sort((a, b) => a.time.localeCompare(b.time)),
    [data.doses, today]
  );

  const stats = useMemo(() => computeAdherence(todayDoses), [todayDoses]);
  const query = globalSearch.trim().toLowerCase();

  const filtered = useMemo(() => {
    return todayDoses.filter((d) => {
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      if (!query) return true;
      const rx = rxMap[d.rxId];
      const r = rx ? resMap[rx.residentId] : null;
      const m = rx ? medMap[rx.medicineId] : null;
      return `${r?.name || ''} ${r?.room || ''} ${m?.name || ''}`.toLowerCase().includes(query);
    });
  }, [todayDoses, statusFilter, query, rxMap, resMap, medMap]);

  const grouped = TIME_GROUPS.map((g) => ({
    ...g,
    doses: filtered.filter((d) => getTimeGroup(d.time) === g.key),
  })).filter((g) => g.doses.length > 0);

  return (
    <div className="space-y-5">
      {/* Summary Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl text-[#17323b]">
            Today’s Dose Tracking
          </h2>
          <p className="text-xs text-[#526c76]">
            Marking a dose <strong>Given</strong> records your name &amp; time and reduces medicine stock by 1. <strong>Undo</strong> reverts and restores stock.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="green" dot>{stats.given} Given</Badge>
          <Badge variant="amber" dot>{stats.pending} Pending</Badge>
          <Badge variant="red" dot>{stats.missed} Missed</Badge>
          <Badge variant="teal">Adherence {stats.adherence}%</Badge>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: 'all', label: `All (${stats.total})` },
          { key: 'pending', label: `Pending (${stats.pending})` },
          { key: 'given', label: `Given (${stats.given})` },
          { key: 'missed', label: `Missed (${stats.missed})` },
          { key: 'skipped', label: `Skipped (${stats.skipped})` },
        ].map((chip) => (
          <button
            key={chip.key}
            type="button"
            onClick={() => setStatusFilter(chip.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              statusFilter === chip.key
                ? 'bg-[#0e9594] border-[#0e9594] text-white'
                : 'bg-white border-[#dce8e7] text-[#425e68] hover:bg-[#edf5f4]'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Grouped Dose Lists */}
      {grouped.length ? (
        <div className="space-y-5">
          {grouped.map((group) => {
            const Icon = GROUP_ICONS[group.key] || Sun;
            return (
              <section
                key={group.key}
                className="bg-white rounded-2xl border border-[#dce8e7] card-shadow overflow-hidden"
              >
                <div className="flex items-center justify-between px-5 py-3 bg-[#f4f9f9] border-b border-[#e3eded]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#e6f5f4] text-[#0e9594] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-sm text-[#17323b]">
                        {group.label}
                      </h3>
                      <p className="text-[11px] text-[#6b828c]">{group.range}</p>
                    </div>
                  </div>
                  <Badge variant="slate">{group.doses.length} doses</Badge>
                </div>

                <div className="divide-y divide-[#ebf2f1]">
                  {group.doses.map((d) => {
                    const rx = rxMap[d.rxId];
                    const r = rx ? resMap[rx.residentId] : null;
                    const m = rx ? medMap[rx.medicineId] : null;
                    if (!r || !m) return null;

                    return (
                      <div
                        key={d.id}
                        className="flex flex-col md:flex-row md:items-center gap-3 px-5 py-4 hover:bg-[#fafdfd] transition-colors"
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <span className="text-xs font-extrabold text-[#17323b] bg-[#edf5f4] px-2.5 py-1.5 rounded-lg shrink-0 w-16 text-center">
                            {d.time}
                          </span>
                          <Avatar name={r.name} size="sm" />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-bold text-[#17323b] truncate">
                              {r.name}{' '}
                              <span className="font-normal text-[#526c76]">· Room {r.room}</span>
                            </div>
                            <div className="text-xs text-[#35505a]">
                              <strong>{m.name}</strong> {m.strength} ({rx.dosage}) ·{' '}
                              <span className="text-[#6b828c]">
                                Stock: {m.stock} {m.form.toLowerCase()}
                                {m.stock === 1 ? '' : 's'}
                              </span>
                            </div>
                            {(d.by || d.reason) && (
                              <div className="text-[11px] text-[#526c76] mt-0.5">
                                {d.by && (
                                  <span>
                                    Recorded by <strong>{d.by}</strong> at {d.at}
                                  </span>
                                )}
                                {d.reason && (
                                  <span className="ml-2 italic">· Reason: {d.reason}</span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0 md:justify-end">
                          <DoseStatusBadge status={d.status} />

                          {d.status === 'pending' ? (
                            <>
                              <ActionGuard
                                allowed={permissions.markDoses}
                                reason={permissions.reasons.markDoses}
                              >
                                <button
                                  type="button"
                                  onClick={() => recordDose(d.id, 'given')}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2e9e62] hover:bg-[#237f4e] text-white text-xs font-semibold cursor-pointer"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Given
                                </button>
                              </ActionGuard>

                              <ActionGuard
                                allowed={permissions.markDoses}
                                reason={permissions.reasons.markDoses}
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    recordDose(d.id, 'missed', 'Marked missed during round')
                                  }
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#fde9e6] hover:bg-[#f9d3cc] text-[#b42f22] text-xs font-semibold cursor-pointer"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  Missed
                                </button>
                              </ActionGuard>

                              <ActionGuard
                                allowed={permissions.markDoses}
                                reason={permissions.reasons.markDoses}
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSkippingDose({
                                      id: d.id,
                                      label: `${m.name} ${m.strength} for ${r.name} (${d.time})`,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#edf2f3] hover:bg-[#dce5e7] text-[#425e68] text-xs font-semibold cursor-pointer"
                                >
                                  <SkipForward className="w-3.5 h-3.5" />
                                  Skip
                                </button>
                              </ActionGuard>
                            </>
                          ) : (
                            <ActionGuard
                              allowed={permissions.markDoses}
                              reason={permissions.reasons.markDoses}
                            >
                              <button
                                type="button"
                                onClick={() => undoDose(d.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#dce8e7] bg-white hover:bg-[#f0f6f6] text-[#35505a] text-xs font-semibold cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Undo
                              </button>
                            </ActionGuard>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#dce8e7] card-shadow">
          <EmptyState
            title="No doses match this filter"
            description="Switch to All statuses or clear the search box to see today’s schedule."
          />
        </div>
      )}

      <SkipDoseModal
        isOpen={Boolean(skippingDose)}
        onClose={() => setSkippingDose(null)}
        doseLabel={skippingDose?.label}
        onConfirm={(reason) => skippingDose && recordDose(skippingDose.id, 'skipped', reason)}
      />
    </div>
  );
}
