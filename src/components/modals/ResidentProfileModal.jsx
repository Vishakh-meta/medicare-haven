import React from 'react';
import { Phone, Stethoscope, AlertCircle, Calendar, Moon, Pill } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import Modal from '../ui/Modal';
import Avatar from '../ui/Avatar';
import Badge, { DoseStatusBadge } from '../ui/Badge';
import { computeAdherence, formatDisplayDate } from '../../utils/helpers';
import { getRelativeDate } from '../../data/seedData';

export default function ResidentProfileModal({ resident, onClose }) {
  const { data } = useApp();
  if (!resident) return null;

  const today = getRelativeDate(0);
  const medMap = Object.fromEntries(data.medicines.map((m) => [m.id, m]));
  const rxList = data.prescriptions.filter((p) => p.residentId === resident.id);
  const rxIds = new Set(rxList.map((p) => p.id));
  const rxMap = Object.fromEntries(rxList.map((p) => [p.id, p]));
  const todayDoses = data.doses
    .filter((d) => rxIds.has(d.rxId) && d.date === today)
    .sort((a, b) => a.time.localeCompare(b.time));
  const allResDoses = data.doses.filter((d) => rxIds.has(d.rxId));
  const stats = computeAdherence(allResDoses);
  const episodes = data.paranoiaEpisodes.filter((e) => e.residentId === resident.id);
  const obs = data.sundownObs.filter((o) => o.residentId === resident.id);
  const onWatch = data.sundownWatch.includes(resident.id);

  return (
    <Modal isOpen={Boolean(resident)} onClose={onClose} title="Resident Profile" size="xl">
      <div className="space-y-5">
        {/* Header Card */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-[#e6f5f4] to-[#edf4fb] border border-[#cde6e4]">
          <Avatar name={resident.name} size="xl" />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-display font-bold text-xl text-[#17323b]">{resident.name}</h4>
              <Badge variant="teal">Room {resident.room}</Badge>
              <Badge variant="blue">{resident.blood}</Badge>
              {onWatch && <Badge variant="amber">Sundown Watch</Badge>}
            </div>
            <p className="text-sm text-[#425e68] mt-1">
              {resident.gender} · Age {resident.age} · Admitted {formatDisplayDate(resident.admitted)}
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-[#35505a]">
              <span className="inline-flex items-center gap-1">
                <Stethoscope className="w-3.5 h-3.5 text-[#0e9594]" />
                {resident.doctor}
              </span>
              <span className="inline-flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-[#1d6fb8]" />
                {resident.emergency}
              </span>
            </div>
          </div>
          <div className="bg-white rounded-xl px-4 py-2.5 text-center border border-[#dce8e7] shrink-0">
            <div className="font-display font-extrabold text-2xl text-[#0e9594]">
              {stats.adherence}%
            </div>
            <div className="text-[11px] font-semibold text-[#526c76]">7-Day Adherence</div>
          </div>
        </div>

        {/* Conditions & Allergies */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-[#f7fbfb] border border-[#e3eded]">
            <div className="text-xs font-bold text-[#526c76] uppercase tracking-wider mb-1">
              Medical Conditions
            </div>
            <p className="text-sm font-medium text-[#17323b]">{resident.conditions}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#fef6f5] border border-[#f7d8d3]">
            <div className="text-xs font-bold text-[#b42f22] uppercase tracking-wider mb-1 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> Allergies
            </div>
            <p className="text-sm font-medium text-[#17323b]">{resident.allergies}</p>
          </div>
        </div>

        {/* Active Prescriptions */}
        <div>
          <h5 className="font-display font-bold text-sm text-[#17323b] flex items-center gap-1.5 mb-2.5">
            <Pill className="w-4 h-4 text-[#0e9594]" /> Active Prescriptions ({rxList.length})
          </h5>
          {rxList.length ? (
            <div className="space-y-2">
              {rxList.map((rx) => {
                const m = medMap[rx.medicineId];
                return (
                  <div
                    key={rx.id}
                    className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#f7fbfb] border border-[#e3eded]"
                  >
                    <div>
                      <div className="text-sm font-bold text-[#17323b]">
                        {m ? `${m.name} ${m.strength}` : 'Medicine'}{' '}
                        <span className="font-normal text-[#526c76]">({rx.dosage})</span>
                      </div>
                      <div className="text-xs text-[#526c76]">
                        {rx.frequency} · Times: {rx.times.join(', ')} · {rx.note || 'As directed'}
                      </div>
                    </div>
                    <Badge variant="blue">{rx.by}</Badge>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-[#526c76] italic">No active prescriptions.</p>
          )}
        </div>

        {/* Today's Doses */}
        <div>
          <h5 className="font-display font-bold text-sm text-[#17323b] flex items-center gap-1.5 mb-2.5">
            <Calendar className="w-4 h-4 text-[#1d6fb8]" /> Today’s Dose Schedule ({todayDoses.length})
          </h5>
          {todayDoses.length ? (
            <div className="space-y-2">
              {todayDoses.map((d) => {
                const rx = rxMap[d.rxId];
                const m = rx ? medMap[rx.medicineId] : null;
                return (
                  <div
                    key={d.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-xl border border-[#e3eded] bg-white"
                  >
                    <div className="text-sm">
                      <span className="font-bold text-[#17323b] mr-2">{d.time}</span>
                      <span className="text-[#35505a]">{m?.name} {m?.strength}</span>
                      {d.by && (
                        <span className="text-xs text-[#6b828c] ml-2">
                          ({d.by} · {d.at})
                        </span>
                      )}
                    </div>
                    <DoseStatusBadge status={d.status} />
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-[#526c76] italic">No doses scheduled today.</p>
          )}
        </div>

        {/* Behaviour Care Records */}
        {(episodes.length > 0 || obs.length > 0 || onWatch) && (
          <div>
            <h5 className="font-display font-bold text-sm text-[#17323b] flex items-center gap-1.5 mb-2.5">
              <Moon className="w-4 h-4 text-[#0e9594]" /> Behaviour Care Notes
            </h5>
            <div className="space-y-2">
              {episodes.map((ep) => (
                <div
                  key={ep.id}
                  className="p-3 rounded-xl bg-[#fef8ec] border border-[#f5dfa8] text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#17323b]">
                      Paranoia Episode · {formatDisplayDate(ep.date)} {ep.time}
                    </span>
                    <Badge variant={ep.severity === 'High' ? 'red' : 'amber'}>{ep.severity}</Badge>
                  </div>
                  <p className="text-[#35505a]">{ep.behaviour}</p>
                  <p className="text-[#526c76]">Outcome: {ep.outcome}</p>
                </div>
              ))}
              {obs
                .filter((o) => o.status === 'Completed')
                .map((o) => (
                  <div
                    key={o.id}
                    className="p-3 rounded-xl bg-[#f3f8fb] border border-[#d6e7f4] text-xs space-y-0.5"
                  >
                    <div className="font-bold text-[#17323b]">
                      Sundown Observation · {o.time} · Agitation {o.agitation}/3
                    </div>
                    <p className="text-[#35505a]">
                      {o.activity} → {o.response}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end mt-6 pt-4 border-t border-[#ebf2f1]">
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#1d6fb8] hover:bg-[#155894] cursor-pointer"
        >
          Close Profile
        </button>
      </div>
    </Modal>
  );
}
