import React, { useState } from 'react';
import { Bell, CheckCircle2, RotateCcw, ArrowRight, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';

export default function AlertsPage() {
  const {
    data,
    allAlerts,
    activeAlerts,
    dismissAlert,
    restoreAlerts,
    setActiveView,
  } = useApp();
  const [sevFilter, setSevFilter] = useState('all');

  const dismissedCount = (data.dismissedAlerts || []).length;
  const shown = activeAlerts.filter((a) => sevFilter === 'all' || a.severity === sevFilter);

  const criticalCount = activeAlerts.filter((a) => a.severity === 'critical').length;
  const warningCount = activeAlerts.filter((a) => a.severity === 'warning').length;
  const infoCount = activeAlerts.filter((a) => a.severity === 'info').length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl text-[#17323b]">
            Reminders &amp; Alerts ({activeAlerts.length})
          </h2>
          <p className="text-xs text-[#526c76]">
            Live reminders for upcoming doses, missed medicines, low stock (&lt;10), expiry and behaviour follow-ups. No repeating toast spam.
          </p>
        </div>

        {dismissedCount > 0 && (
          <button
            type="button"
            onClick={restoreAlerts}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#dce8e7] bg-white hover:bg-[#edf5f4] text-xs font-semibold text-[#35505a] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restore {dismissedCount} Dismissed
          </button>
        )}
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: `All Active (${activeAlerts.length})` },
          { key: 'critical', label: `Critical (${criticalCount})` },
          { key: 'warning', label: `Warnings (${warningCount})` },
          { key: 'info', label: `Reminders (${infoCount})` },
        ].map((chip) => (
          <button
            key={chip.key}
            type="button"
            onClick={() => setSevFilter(chip.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              sevFilter === chip.key
                ? 'bg-[#1d6fb8] border-[#1d6fb8] text-white'
                : 'bg-white border-[#dce8e7] text-[#425e68] hover:bg-[#edf5f4]'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Alert List */}
      {shown.length ? (
        <div className="space-y-3">
          {shown.map((a) => (
            <div
              key={a.id}
              className="bg-white rounded-2xl border border-[#dce8e7] p-4 sm:p-5 card-shadow flex flex-col sm:flex-row sm:items-center gap-4"
            >
              <div
                className={`w-1.5 h-10 sm:h-12 rounded-full shrink-0 hidden sm:block ${
                  a.severity === 'critical'
                    ? 'bg-[#c0392b]'
                    : a.severity === 'warning'
                    ? 'bg-[#d98c14]'
                    : 'bg-[#1d6fb8]'
                }`}
              />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <Badge
                    variant={
                      a.severity === 'critical'
                        ? 'red'
                        : a.severity === 'warning'
                        ? 'amber'
                        : 'blue'
                    }
                    dot
                  >
                    {a.category}
                  </Badge>
                  <h3 className="font-display font-bold text-sm text-[#17323b]">{a.title}</h3>
                </div>
                <p className="text-xs sm:text-sm text-[#526c76]">{a.description}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveView(a.targetView)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#e6f5f4] hover:bg-[#d2ecea] text-[#0b7877] text-xs font-semibold cursor-pointer"
                >
                  Open <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => dismissAlert(a.id)}
                  aria-label="Dismiss alert"
                  title="Dismiss alert"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#dce8e7] hover:bg-[#f0f6f6] text-[#526c76] text-xs font-semibold cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#dce8e7] card-shadow">
          <EmptyState
            icon={allAlerts.length ? CheckCircle2 : Bell}
            title={allAlerts.length ? 'All caught up!' : 'No active alerts'}
            description={
              dismissedCount
                ? `You have ${dismissedCount} dismissed alert(s). Click "Restore Dismissed" above to view them again.`
                : 'Everything is running smoothly across MediCare Haven.'
            }
          />
        </div>
      )}
    </div>
  );
}
