import React, { useState, useMemo } from 'react';
import {
  Plus,
  Moon,
  AlertTriangle,
  CheckCircle2,
  Eye,
  ShieldCheck,
  UserPlus,
  UserMinus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getRelativeDate } from '../data/seedData';
import { formatDisplayDate } from '../utils/helpers';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import ActionGuard from '../components/ui/ActionGuard';
import ParanoiaEpisodeModal from '../components/modals/ParanoiaEpisodeModal';
import SundownObsModal from '../components/modals/SundownObsModal';

function AgitationMeter({ level = 0 }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex gap-1" aria-label={`Agitation ${level} out of 3`}>
        {[1, 2, 3].map((i) => (
          <span
            key={i}
            className={`w-5 h-2 rounded-full ${
              level >= i
                ? level === 3
                  ? 'bg-[#c0392b]'
                  : 'bg-[#d98c14]'
                : 'bg-[#dce8e7]'
            }`}
          />
        ))}
      </div>
      <span className="text-xs font-bold text-[#17323b]">{level}/3</span>
    </div>
  );
}

export default function BehaviourCarePage() {
  const {
    data,
    permissions,
    addParanoiaEpisode,
    toggleEpisodeFollowUp,
    addSundownObs,
    toggleWatchList,
  } = useApp();

  const [epOpen, setEpOpen] = useState(false);
  const [obsOpen, setObsOpen] = useState(false);
  const [obsResidentId, setObsResidentId] = useState(null);
  const [watchAddId, setWatchAddId] = useState('');

  const today = getRelativeDate(0);
  const resMap = useMemo(
    () => Object.fromEntries(data.residents.map((r) => [r.id, r])),
    [data.residents]
  );

  const sortedEpisodes = useMemo(
    () =>
      [...data.paranoiaEpisodes].sort((a, b) =>
        (b.date + b.time).localeCompare(a.date + a.time)
      ),
    [data.paranoiaEpisodes]
  );

  const sortedObs = useMemo(
    () =>
      [...data.sundownObs].sort((a, b) =>
        (a.due || a.time || '').localeCompare(b.due || b.time || '')
      ),
    [data.sundownObs]
  );

  const openFollowUps = data.paranoiaEpisodes.filter((e) => !e.followDone).length;
  const obsDone = data.sundownObs.filter((o) => o.date === today && o.status === 'Completed').length;
  const obsTotal = data.sundownObs.filter((o) => o.date === today).length;

  const nonWatchResidents = data.residents.filter((r) => !data.sundownWatch.includes(r.id));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl text-[#17323b]">
            Behaviour Care — Paranoia &amp; Sundowning
          </h2>
          <p className="text-xs text-[#526c76] max-w-2xl">
            Structured ABC charts for paranoia episodes and evening sundown-behaviour observations (16:00–20:00) help spot triggers early and align calm responses across every shift.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <ActionGuard
            allowed={permissions.addBehaviour}
            reason={permissions.reasons.addBehaviour}
          >
            <button
              type="button"
              onClick={() => {
                setObsResidentId(null);
                setObsOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2e9e62] hover:bg-[#237f4e] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Sundown Observation
            </button>
          </ActionGuard>

          <ActionGuard
            allowed={permissions.addBehaviour}
            reason={permissions.reasons.addBehaviour}
          >
            <button
              type="button"
              onClick={() => setEpOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d6fb8] hover:bg-[#155894] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Log Paranoia Episode
            </button>
          </ActionGuard>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Paranoia Episodes',
            value: data.paranoiaEpisodes.length,
            icon: Eye,
            bg: 'bg-[#fef3dc]',
            color: 'text-[#b97a12]',
          },
          {
            label: 'Needing Follow-up',
            value: openFollowUps,
            icon: AlertTriangle,
            bg: 'bg-[#fde9e6]',
            color: 'text-[#c0392b]',
          },
          {
            label: 'Sundown Obs Today',
            value: `${obsDone} / ${obsTotal}`,
            icon: Moon,
            bg: 'bg-[#e6f0fa]',
            color: 'text-[#1d6fb8]',
          },
          {
            label: 'Watch-list Residents',
            value: data.sundownWatch.length,
            icon: ShieldCheck,
            bg: 'bg-[#e6f5f4]',
            color: 'text-[#0e9594]',
          },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="bg-white rounded-2xl border border-[#dce8e7] p-4 card-shadow"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.bg} ${s.color} mb-2.5`}>
                <Icon className="w-4.5 h-4.5" />
              </div>
              <div className="font-display font-extrabold text-2xl text-[#17323b] leading-none">
                {s.value}
              </div>
              <div className="text-xs font-medium text-[#526c76] mt-1.5">{s.label}</div>
            </div>
          );
        })}
      </div>

      {/* Two-Column Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Paranoia Episodes (ABC Chart) */}
        <section className="xl:col-span-7 bg-white rounded-2xl border border-[#dce8e7] p-5 card-shadow">
          <h3 className="font-display font-bold text-base text-[#17323b]">
            Paranoia Episode Log — ABC Format
          </h3>
          <p className="text-xs text-[#526c76] mt-0.5 mb-4">
            <strong>A</strong>ntecedent (trigger) → <strong>B</strong>ehaviour →{' '}
            <strong>C</strong>onsequence (staff response), intervention &amp; outcome.
          </p>

          <div className="space-y-3.5">
            {sortedEpisodes.map((ep) => {
              const r = resMap[ep.residentId];
              if (!r) return null;
              return (
                <article
                  key={ep.id}
                  className="p-4 rounded-2xl bg-[#f7fbfb] border border-[#dce8e7] space-y-3"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <Avatar name={r.name} size="sm" />
                    <div className="flex-1 min-w-[140px]">
                      <div className="text-sm font-bold text-[#17323b]">
                        {r.name}{' '}
                        <span className="font-normal text-[#526c76]">· Room {r.room}</span>
                      </div>
                      <div className="text-[11px] text-[#6b828c]">
                        {formatDisplayDate(ep.date)} · {ep.time} · {ep.duration} · By {ep.reportedBy}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge
                        variant={
                          ep.severity === 'High'
                            ? 'red'
                            : ep.severity === 'Moderate'
                            ? 'amber'
                            : 'green'
                        }
                        dot
                      >
                        {ep.severity}
                      </Badge>
                      <Badge variant={ep.followDone ? 'green' : 'red'}>
                        {ep.followDone ? 'Resolved' : 'Follow-up needed'}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid gap-2 text-xs leading-relaxed">
                    <div className="p-2.5 rounded-xl bg-white border border-[#e5efee]">
                      <span className="font-bold text-[#1d6fb8]">A · Antecedent:</span>{' '}
                      <span className="text-[#35505a]">{ep.antecedent}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-[#e5efee]">
                      <span className="font-bold text-[#b97a12]">B · Behaviour:</span>{' '}
                      <span className="text-[#35505a]">{ep.behaviour}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-[#e5efee]">
                      <span className="font-bold text-[#0e9594]">C · Consequence:</span>{' '}
                      <span className="text-[#35505a]">{ep.consequence}</span>
                    </div>
                  </div>

                  <div className="text-xs text-[#35505a] space-y-1">
                    {ep.intervention && (
                      <p>
                        <strong>Intervention:</strong> {ep.intervention}
                      </p>
                    )}
                    <p>
                      <strong>Outcome:</strong> {ep.outcome}
                    </p>
                    {ep.followUp && (
                      <p>
                        <strong>Follow-up:</strong> {ep.followUp}
                      </p>
                    )}
                    <p className="text-[#6b828c]">
                      <strong>Doctor / Nurse Notified:</strong> {ep.doctorNotified}
                    </p>
                  </div>

                  <div className="pt-1">
                    <ActionGuard
                      allowed={permissions.resolveBehaviour}
                      reason={permissions.reasons.resolveBehaviour}
                    >
                      <button
                        type="button"
                        onClick={() => toggleEpisodeFollowUp(ep.id)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          ep.followDone
                            ? 'bg-[#edf2f3] hover:bg-[#dce5e7] text-[#425e68]'
                            : 'bg-[#2e9e62] hover:bg-[#237f4e] text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {ep.followDone ? 'Reopen follow-up' : 'Mark follow-up done'}
                      </button>
                    </ActionGuard>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Right Column: Sundown Observations + Watch-list + Care Guide */}
        <div className="xl:col-span-5 space-y-5">
          {/* Sundown Observations */}
          <section className="bg-white rounded-2xl border border-[#dce8e7] p-5 card-shadow">
            <h3 className="font-display font-bold text-base text-[#17323b]">
              Sundown Observations (16:00–20:00)
            </h3>
            <p className="text-xs text-[#526c76] mt-0.5 mb-4">
              Regular evening checks help calm restlessness as daylight fades.
            </p>
            <div className="space-y-3">
              {sortedObs.map((o) => {
                const r = resMap[o.residentId];
                if (!r) return null;
                if (o.status === 'Due') {
                  return (
                    <div
                      key={o.id}
                      className="p-3.5 rounded-xl bg-[#fef8eb] border border-[#f5dfa8] flex flex-wrap items-center gap-3"
                    >
                      <Avatar name={r.name} size="sm" />
                      <div className="flex-1 min-w-[130px]">
                        <div className="text-sm font-bold text-[#17323b]">
                          {r.name} · Room {r.room}
                        </div>
                        <div className="text-xs text-[#8a5708]">Due at {o.due} today</div>
                      </div>
                      <ActionGuard
                        allowed={permissions.addBehaviour}
                        reason={permissions.reasons.addBehaviour}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setObsResidentId(r.id);
                            setObsOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#1d6fb8] hover:bg-[#155894] text-white text-xs font-semibold cursor-pointer"
                        >
                          Record
                        </button>
                      </ActionGuard>
                    </div>
                  );
                }
                return (
                  <div
                    key={o.id}
                    className="p-3.5 rounded-xl bg-[#f7fbfb] border border-[#dce8e7] space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={r.name} size="sm" />
                        <div>
                          <div className="text-sm font-bold text-[#17323b]">
                            {r.name} · {o.time}
                          </div>
                          <div className="text-[11px] text-[#6b828c]">By {o.observer}</div>
                        </div>
                      </div>
                      <AgitationMeter level={o.agitation} />
                    </div>
                    <div className="text-xs text-[#35505a] space-y-0.5">
                      <p>
                        <strong>Confusion:</strong> {o.confusion} · <strong>Pacing:</strong>{' '}
                        {o.pacing}
                      </p>
                      <p>
                        <strong>Activity:</strong> {o.activity} → <em>{o.response}</em>
                      </p>
                      <p className="text-[#526c76]">{o.notes}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Watch-List */}
          <section className="bg-white rounded-2xl border border-[#dce8e7] p-5 card-shadow">
            <h3 className="font-display font-bold text-base text-[#17323b] mb-1">
              Sundown Watch-List
            </h3>
            <p className="text-xs text-[#526c76] mb-3">
              Residents requiring closer evening attention and reassurance.
            </p>
            <div className="flex flex-wrap gap-2 mb-3">
              {data.sundownWatch.map((id) => {
                const r = resMap[id];
                if (!r) return null;
                return (
                  <div
                    key={id}
                    className="inline-flex items-center gap-2 pl-2 pr-1.5 py-1 rounded-full bg-[#e6f5f4] border border-[#bee3e1] text-xs font-semibold text-[#0b7877]"
                  >
                    <span>
                      {r.name} ({r.room})
                    </span>
                    {permissions.manageWatchList && (
                      <button
                        type="button"
                        onClick={() => toggleWatchList(id)}
                        aria-label={`Remove ${r.name} from watch-list`}
                        className="p-0.5 rounded-full hover:bg-white/80 text-[#c0392b] cursor-pointer"
                      >
                        <UserMinus className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
              {!data.sundownWatch.length && (
                <p className="text-xs text-[#6b828c]">No residents currently on watch-list.</p>
              )}
            </div>

            {nonWatchResidents.length > 0 && (
              <ActionGuard
                allowed={permissions.manageWatchList}
                reason={permissions.reasons.manageWatchList}
              >
                <div className="flex gap-2">
                  <select
                    value={watchAddId}
                    onChange={(e) => setWatchAddId(e.target.value)}
                    aria-label="Select resident to add to watch-list"
                    className="flex-1 px-3 py-1.5 rounded-xl border border-[#cfdfdf] text-xs bg-white outline-none"
                  >
                    <option value="">Add resident to watch-list…</option>
                    {nonWatchResidents.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} (Room {r.room})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!watchAddId}
                    onClick={() => {
                      if (!watchAddId) return;
                      toggleWatchList(Number(watchAddId));
                      setWatchAddId('');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0e9594] hover:bg-[#0b7877] disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </ActionGuard>
            )}
          </section>

          {/* Calm Response Guidelines */}
          <section className="bg-white rounded-2xl border border-[#dce8e7] p-5 card-shadow">
            <h3 className="font-display font-bold text-base text-[#17323b] mb-2.5">
              Calm Response Protocol
            </h3>
            <ul className="space-y-2 text-xs text-[#425e68] leading-relaxed list-disc pl-4">
              <li>
                <strong className="text-[#17323b]">Never argue or contradict.</strong> Acknowledge the emotion first: “I can see this worries you; let’s check together.”
              </li>
              <li>
                <strong className="text-[#17323b]">Check basic needs:</strong> pain, toilet, thirst, hunger, lighting and noise.
              </li>
              <li>
                <strong className="text-[#17323b]">Keep routines familiar:</strong> turn on soft lights and close curtains before dusk.
              </li>
              <li>
                <strong className="text-[#17323b]">Escalate sudden changes:</strong> new paranoia may signal delirium and needs a doctor review.
              </li>
            </ul>
          </section>
        </div>
      </div>

      <ParanoiaEpisodeModal
        isOpen={epOpen}
        onClose={() => setEpOpen(false)}
        residents={data.residents}
        onSave={addParanoiaEpisode}
      />

      <SundownObsModal
        isOpen={obsOpen}
        onClose={() => {
          setObsOpen(false);
          setObsResidentId(null);
        }}
        residents={data.residents}
        defaultResidentId={obsResidentId}
        onSave={addSundownObs}
      />
    </div>
  );
}
