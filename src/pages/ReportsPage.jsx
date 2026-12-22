import React, { useState, useMemo } from 'react';
import { Download, Printer, Calendar, TrendingUp, CheckCircle2, XCircle, Clock } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { getRelativeDate } from '../data/seedData';
import {
  computeAdherence,
  exportDosesCSV,
  formatDisplayDate,
} from '../utils/helpers';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';

export default function ReportsPage() {
  const { data, showToast } = useApp();
  const [startDate, setStartDate] = useState(getRelativeDate(-6));
  const [endDate, setEndDate] = useState(getRelativeDate(0));

  const filteredDoses = useMemo(
    () => data.doses.filter((d) => d.date >= startDate && d.date <= endDate),
    [data.doses, startDate, endDate]
  );

  const summary = useMemo(() => computeAdherence(filteredDoses), [filteredDoses]);

  const perResident = useMemo(() => {
    return data.residents.map((r) => {
      const rxIds = new Set(
        data.prescriptions.filter((p) => p.residentId === r.id).map((p) => p.id)
      );
      const rDoses = filteredDoses.filter((d) => rxIds.has(d.rxId));
      const s = computeAdherence(rDoses);
      return {
        resident: r,
        shortName: r.name.split(' ')[0],
        ...s,
      };
    });
  }, [data.residents, data.prescriptions, filteredDoses]);

  const handleCSV = () => {
    exportDosesCSV(filteredDoses, data, `medicare-haven-report-${startDate}-to-${endDate}.csv`);
    showToast(`Exported ${filteredDoses.length} dose records to CSV`);
  };

  const handlePrint = () => {
    window.print();
  };

  const setPreset = (days) => {
    setStartDate(getRelativeDate(-(days - 1)));
    setEndDate(getRelativeDate(0));
  };

  return (
    <div className="space-y-6">
      {/* Print-only Header */}
      <div className="hidden print:block border-b-2 border-[#0e9594] pb-3 mb-4">
        <h1 className="font-display font-extrabold text-2xl text-[#17323b]">
          MediCare Haven — Medication Adherence Report
        </h1>
        <p className="text-xs text-[#526c76]">
          Date Range: {formatDisplayDate(startDate)} to {formatDisplayDate(endDate)} · Generated on{' '}
          {new Date().toLocaleDateString('en-IN')}
        </p>
      </div>

      {/* Header & Exports */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div>
          <h2 className="font-display font-bold text-xl text-[#17323b]">
            Adherence Reports &amp; Exports
          </h2>
          <p className="text-xs text-[#526c76]">
            Filter by date range. Adherence = Given ÷ (Given + Missed). Pending and skipped doses are excluded.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCSV}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#dce8e7] bg-white hover:bg-[#edf5f4] text-xs sm:text-sm font-semibold text-[#17323b] cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#0e9594]" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d6fb8] hover:bg-[#155894] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Date Range Picker Card */}
      <div className="bg-white rounded-2xl border border-[#dce8e7] p-4 card-shadow flex flex-col md:flex-row md:items-center gap-4 no-print">
        <div className="flex items-center gap-2 text-xs font-bold text-[#17323b]">
          <Calendar className="w-4 h-4 text-[#0e9594]" />
          Date Range:
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            aria-label="Start date"
            className="px-3 py-1.5 rounded-xl border border-[#cfdfdf] text-xs sm:text-sm text-[#17323b] outline-none"
          />
          <span className="text-xs text-[#6b828c]">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            aria-label="End date"
            className="px-3 py-1.5 rounded-xl border border-[#cfdfdf] text-xs sm:text-sm text-[#17323b] outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 md:ml-auto">
          <button
            type="button"
            onClick={() => setPreset(1)}
            className="px-3 py-1 rounded-full bg-[#f0f6f6] hover:bg-[#e2ecec] text-xs font-semibold text-[#35505a] cursor-pointer"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setPreset(3)}
            className="px-3 py-1 rounded-full bg-[#f0f6f6] hover:bg-[#e2ecec] text-xs font-semibold text-[#35505a] cursor-pointer"
          >
            Last 3 Days
          </button>
          <button
            type="button"
            onClick={() => setPreset(7)}
            className="px-3 py-1 rounded-full bg-[#e6f5f4] hover:bg-[#d2ecea] text-xs font-semibold text-[#0b7877] cursor-pointer"
          >
            Last 7 Days
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Doses', value: summary.total, icon: Clock, bg: 'bg-[#e6f0fa]', color: 'text-[#1d6fb8]' },
          { label: 'Given Doses', value: summary.given, icon: CheckCircle2, bg: 'bg-[#e3f4ea]', color: 'text-[#2e9e62]' },
          { label: 'Missed Doses', value: summary.missed, icon: XCircle, bg: 'bg-[#fde9e6]', color: 'text-[#c0392b]' },
          { label: 'Adherence Rate', value: `${summary.adherence}%`, icon: TrendingUp, bg: 'bg-[#e6f5f4]', color: 'text-[#0e9594]' },
        ].map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white rounded-2xl border border-[#dce8e7] p-4 card-shadow">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${c.bg} ${c.color} mb-2`}>
                <Icon className="w-4.5 h-4.5" />
              </div>
              <div className="font-display font-extrabold text-2xl text-[#17323b] leading-none">
                {c.value}
              </div>
              <div className="text-xs text-[#526c76] mt-1">{c.label}</div>
            </div>
          );
        })}
      </div>

      {/* Real Data Bar Chart */}
      <div className="bg-white rounded-2xl border border-[#dce8e7] p-5 card-shadow">
        <h3 className="font-display font-bold text-base text-[#17323b]">
          Doses by Resident ({formatDisplayDate(startDate)} – {formatDisplayDate(endDate)})
        </h3>
        <p className="text-xs text-[#526c76] mb-4">
          Live breakdown of Given, Pending, and Missed doses per resident
        </p>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={perResident} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4eeee" vertical={false} />
              <XAxis dataKey="shortName" tick={{ fill: '#526c76', fontSize: 12 }} axisLine={{ stroke: '#dce8e7' }} tickLine={false} />
              <YAxis tick={{ fill: '#526c76', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #dce8e7',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="given" name="Given" fill="#2e9e62" radius={[6, 6, 0, 0]} />
              <Bar dataKey="pending" name="Pending" fill="#d98c14" radius={[6, 6, 0, 0]} />
              <Bar dataKey="missed" name="Missed" fill="#c0392b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Per-Resident Adherence Table */}
      <div className="bg-white rounded-2xl border border-[#dce8e7] card-shadow overflow-hidden">
        <div className="px-5 py-4 border-b border-[#e5efee]">
          <h3 className="font-display font-bold text-base text-[#17323b]">
            Per-Resident Adherence Table
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#f4f9f9] text-[11px] font-bold uppercase tracking-wider text-[#526c76] border-b border-[#dce8e7]">
              <tr>
                <th className="px-5 py-3">Resident</th>
                <th className="px-4 py-3">Room</th>
                <th className="px-4 py-3">Given</th>
                <th className="px-4 py-3">Missed</th>
                <th className="px-4 py-3">Pending</th>
                <th className="px-4 py-3">Skipped</th>
                <th className="px-5 py-3 text-right">Adherence %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebf2f1]">
              {perResident.map((row) => (
                <tr key={row.resident.id} className="hover:bg-[#f8fcfc]">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={row.resident.name} size="sm" />
                      <span className="font-bold text-[#17323b]">{row.resident.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="teal">{row.resident.room}</Badge>
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#2e9e62]">{row.given}</td>
                  <td className="px-4 py-3 font-semibold text-[#c0392b]">{row.missed}</td>
                  <td className="px-4 py-3 text-[#b97a12] font-semibold">{row.pending}</td>
                  <td className="px-4 py-3 text-[#526c76]">{row.skipped}</td>
                  <td className="px-5 py-3 text-right">
                    <Badge
                      variant={
                        row.adherence >= 90 ? 'green' : row.adherence >= 75 ? 'amber' : 'red'
                      }
                    >
                      {row.adherence}%
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
