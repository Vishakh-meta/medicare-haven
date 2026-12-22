import React from 'react';
import {
  Users,
  Pill,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Moon,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { getRelativeDate } from '../data/seedData';
import { computeAdherence, computeWeeklyAdherence } from '../utils/helpers';
import Avatar from '../components/ui/Avatar';
import Badge, { DoseStatusBadge } from '../components/ui/Badge';
import ActionGuard from '../components/ui/ActionGuard';

const STATUS_COLORS = {
  Given: '#2e9e62',
  Pending: '#d98c14',
  Missed: '#c0392b',
  Skipped: '#7b929b',
};

export default function DashboardPage() {
  const {
    data,
    user,
    activeAlerts,
    setActiveView,
    permissions,
    recordDose,
  } = useApp();

  const today = getRelativeDate(0);
  const resMap = Object.fromEntries(data.residents.map((r) => [r.id, r]));
  const medMap = Object.fromEntries(data.medicines.map((m) => [m.id, m]));
  const rxMap = Object.fromEntries(data.prescriptions.map((p) => [p.id, p]));

  const todayDoses = data.doses
    .filter((d) => d.date === today)
    .sort((a, b) => a.time.localeCompare(b.time));

  const todayStats = computeAdherence(todayDoses);
  const weeklyData = computeWeeklyAdherence(data.doses);

  const statusChartData = [
    { name: 'Given', value: todayStats.given },
    { name: 'Pending', value: todayStats.pending },
    { name: 'Missed', value: todayStats.missed },
    { name: 'Skipped', value: todayStats.skipped },
  ].filter((item) => item.value > 0);

  const openParanoia = data.paranoiaEpisodes.filter((e) => !e.followDone).length;
  const obsDone = data.sundownObs.filter((o) => o.date === today && o.status === 'Completed').length;
  const obsTotal = data.sundownObs.filter((o) => o.date === today).length;

  const schedulePreview = todayDoses.filter((d) => d.status === 'pending').slice(0, 6);
  const shownSchedule = schedulePreview.length ? schedulePreview : todayDoses.slice(0, 6);

  const statCards = [
    {
      label: 'Total Residents',
      value: data.residents.length,
      sub: `${data.prescriptions.length} active prescriptions`,
      icon: Users,
      bg: 'bg-[#e6f0fa]',
      color: 'text-[#1d6fb8]',
    },
    {
      label: 'Doses Today',
      value: todayStats.total,
      sub: `${todayStats.given} given · ${todayStats.missed} missed`,
      icon: Pill,
      bg: 'bg-[#e6f5f4]',
      color: 'text-[#0e9594]',
    },
    {
      label: 'Adherence Rate',
      value: `${todayStats.adherence}%`,
      sub: 'Given ÷ (Given + Missed)',
      icon: TrendingUp,
      bg: 'bg-[#e3f4ea]',
      color: 'text-[#2e9e62]',
    },
    {
      label: 'Pending Doses',
      value: todayStats.pending,
      sub: `${todayStats.skipped} skipped today`,
      icon: Clock,
      bg: 'bg-[#fef3dc]',
      color: 'text-[#b97a12]',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div
        className="rounded-2xl p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 card-shadow"
        style={{ background: 'linear-gradient(125deg, #0e9594 0%, #1d6fb8 100%)' }}
      >
        <div>
          <h2 className="font-display font-bold text-xl sm:text-2xl">
            Good day, {user?.name?.split(' ')[0] || 'Care Team'}
          </h2>
          <p className="text-sm text-teal-50/90 mt-1">
            Live medication &amp; behaviour care overview for MediCare Haven —{' '}
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
            .
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="px-3 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-semibold">
            {user?.role} Access
          </span>
          <button
            type="button"
            onClick={() => setActiveView('tracking')}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-[#0b7877] text-xs font-bold hover:bg-[#eafaf5] transition-colors cursor-pointer"
          >
            Track Doses <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="bg-white rounded-2xl border border-[#dce8e7] p-5 card-shadow card-shadow-hover"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#526c76] uppercase tracking-wider">
                    {c.label}
                  </p>
                  <p className="font-display font-extrabold text-3xl text-[#17323b] mt-2 leading-none">
                    {c.value}
                  </p>
                </div>
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${c.bg} ${c.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-xs text-[#6b828c] mt-3">{c.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Behaviour Care Quick Summary Strip */}
      <div className="bg-white rounded-2xl border border-[#dce8e7] border-l-4 border-l-[#0e9594] p-4 sm:p-5 card-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#e6f5f4] text-[#0e9594] flex items-center justify-center shrink-0">
            <Moon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-sm sm:text-base text-[#17323b]">
              Behaviour Care Snapshot — Paranoia &amp; Sundowning
            </h3>
            <p className="text-xs sm:text-sm text-[#526c76] mt-0.5">
              <strong className="text-[#17323b]">{data.paranoiaEpisodes.length}</strong> paranoia
              episodes logged ({openParanoia} needing follow-up) ·{' '}
              <strong className="text-[#17323b]">
                {obsDone} / {obsTotal}
              </strong>{' '}
              sundown observations completed today ·{' '}
              <strong className="text-[#17323b]">{data.sundownWatch.length}</strong> on watch-list.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveView('behaviour')}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#0e9594] hover:bg-[#0b7877] text-white text-xs font-semibold shrink-0 transition-colors cursor-pointer"
        >
          Open Behaviour Care <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Weekly Adherence Chart */}
        <div className="xl:col-span-8 bg-white rounded-2xl border border-[#dce8e7] p-5 card-shadow">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display font-bold text-base text-[#17323b]">
                Weekly Adherence Trend
              </h3>
              <p className="text-xs text-[#526c76]">
                Calculated live from recorded dose logs over the last 7 days
              </p>
            </div>
            <Badge variant="teal">Live Data</Badge>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="adherenceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0e9594" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#0e9594" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4eeee" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: '#526c76', fontSize: 12 }}
                  axisLine={{ stroke: '#dce8e7' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fill: '#526c76', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [`${value}%`, 'Adherence']}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #dce8e7',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="adherence"
                  stroke="#0e9594"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#adherenceGrad)"
                  dot={{ r: 4, fill: '#1d6fb8', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, fill: '#0e9594' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Doses by Status Chart */}
        <div className="xl:col-span-4 bg-white rounded-2xl border border-[#dce8e7] p-5 card-shadow flex flex-col">
          <div>
            <h3 className="font-display font-bold text-base text-[#17323b]">
              Today’s Doses by Status
            </h3>
            <p className="text-xs text-[#526c76]">
              {todayStats.total} total doses scheduled today
            </p>
          </div>
          <div className="h-48 w-full mt-2 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {statusChartData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#0e9594'} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #dce8e7',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#edf4f3]">
            {Object.entries(STATUS_COLORS).map(([label, color]) => {
              const count = todayStats[label.toLowerCase()] || 0;
              return (
                <div key={label} className="flex items-center justify-between text-xs px-2 py-1 rounded-lg bg-[#f6fafa]">
                  <span className="inline-flex items-center gap-1.5 text-[#35505a] font-medium">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                    {label}
                  </span>
                  <span className="font-bold text-[#17323b]">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Today's Dose Schedule & Alerts Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Today's Dose Schedule */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-[#dce8e7] p-5 card-shadow">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display font-bold text-base text-[#17323b]">
                Today’s Dose Schedule
              </h3>
              <p className="text-xs text-[#526c76]">
                {schedulePreview.length ? 'Next upcoming pending doses' : 'All scheduled doses reviewed'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveView('tracking')}
              className="text-xs font-semibold text-[#1d6fb8] hover:underline flex items-center gap-1 cursor-pointer"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2.5">
            {shownSchedule.map((d) => {
              const rx = rxMap[d.rxId];
              const r = rx ? resMap[rx.residentId] : null;
              const m = rx ? medMap[rx.medicineId] : null;
              if (!r || !m) return null;
              return (
                <div
                  key={d.id}
                  className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-[#f7fbfb] border border-[#e3eded]"
                >
                  <Avatar name={r.name} size="sm" />
                  <div className="flex-1 min-w-[150px]">
                    <div className="text-sm font-bold text-[#17323b]">
                      {r.name}{' '}
                      <span className="font-normal text-[#526c76]">· Room {r.room}</span>
                    </div>
                    <div className="text-xs text-[#526c76]">
                      {m.name} {m.strength} ({rx.dosage}) · {rx.note || rx.frequency}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold text-[#17323b] bg-white px-2.5 py-1 rounded-lg border border-[#dce8e7]">
                      {d.time}
                    </span>
                    <DoseStatusBadge status={d.status} />
                    {d.status === 'pending' && (
                      <ActionGuard
                        allowed={permissions.markDoses}
                        reason={permissions.reasons.markDoses}
                      >
                        <button
                          type="button"
                          onClick={() => recordDose(d.id, 'given')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2e9e62] hover:bg-[#237f4e] text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Given
                        </button>
                      </ActionGuard>
                    )}
                  </div>
                </div>
              );
            })}
            {!shownSchedule.length && (
              <p className="text-sm text-[#526c76] text-center py-6">
                No doses scheduled for today.
              </p>
            )}
          </div>
        </div>

        {/* Alerts Panel */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-[#dce8e7] p-5 card-shadow">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display font-bold text-base text-[#17323b]">
                Alerts &amp; Attention
              </h3>
              <p className="text-xs text-[#526c76]">
                Missed doses, low stock (&lt;10) &amp; expiring medicines
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveView('alerts')}
              className="text-xs font-semibold text-[#1d6fb8] hover:underline flex items-center gap-1 cursor-pointer"
            >
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2.5">
            {activeAlerts.slice(0, 5).map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setActiveView(a.targetView)}
                className="w-full text-left flex items-start gap-3 p-3 rounded-xl border border-[#e3eded] hover:border-[#0e9594]/50 hover:bg-[#f7fbfb] transition-all cursor-pointer"
              >
                <span
                  className={`w-2 rounded-full self-stretch shrink-0 ${
                    a.severity === 'critical'
                      ? 'bg-[#c0392b]'
                      : a.severity === 'warning'
                      ? 'bg-[#d98c14]'
                      : 'bg-[#1d6fb8]'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#17323b] truncate">{a.title}</span>
                    <Badge
                      variant={
                        a.severity === 'critical'
                          ? 'red'
                          : a.severity === 'warning'
                          ? 'amber'
                          : 'blue'
                      }
                      className="text-[10px]"
                    >
                      {a.category}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-[#526c76] mt-0.5 line-clamp-2">{a.description}</p>
                </div>
              </button>
            ))}
            {!activeAlerts.length && (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="w-10 h-10 rounded-full bg-[#e3f4ea] text-[#2e9e62] flex items-center justify-center mb-2">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <p className="text-sm font-semibold text-[#17323b]">All clear!</p>
                <p className="text-xs text-[#526c76]">No active alerts right now.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
