import React, { useState } from 'react';
import { useSensor } from '../context/SensorContext';
import { AlertEvent, AlertSeverity, AlertStatus } from '../types/alerts';
import { SimulationScenario } from '../types/sensor';
import { 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  Trash2, 
  Filter, 
  Sparkles, 
  Check, 
  Clock, 
  Activity,
  Download
} from 'lucide-react';

export const AlertsPage: React.FC = () => {
  const { alerts, acknowledgeAlert, clearAlerts, scenario, setScenario, thresholds } = useSensor();

  const [severityFilter, setSeverityFilter] = useState<'all' | AlertSeverity>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | AlertStatus>('all');

  const filteredAlerts = alerts.filter(a => {
    const matchesSev = severityFilter === 'all' || a.severity === severityFilter;
    const matchesStat = statusFilter === 'all' || a.status === statusFilter;
    return matchesSev && matchesStat;
  });

  const activeCount = alerts.filter(a => a.status === 'active').length;
  const criticalCount = alerts.filter(a => a.severity === 'critical' && a.status === 'active').length;
  const warningCount = alerts.filter(a => a.severity === 'warning' && a.status === 'active').length;

  const exportAlertsCSV = () => {
    if (alerts.length === 0) return;
    const headers = 'ID,Timestamp,Type,Severity,Affected Component,Measured Value,Threshold,Explanation,Status\n';
    const rows = alerts.map(a => 
      `"${a.id}","${a.timestamp}","${a.type}","${a.severity}","${a.affectedComponent}","${a.measuredValue}","${a.thresholdValue}","${a.explanation.replace(/"/g, '""')}","${a.status}"`
    ).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `panel_alerts_export_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const demoScenarios: { id: SimulationScenario; label: string; desc: string }[] = [
    { id: 'normal_steady', label: '🟢 Normal Operation', desc: 'No threshold violations. All measurements within normal limits.' },
    { id: 'overcurrent_surge', label: '🔴 Trigger Overcurrent Surge', desc: `Ramps current up to ~9.8A (exceeds warning ${thresholds.current.max_warning}A).` },
    { id: 'busbar_thermal_overheating', label: '🔥 Trigger Busbar Overheating', desc: `Ramps hotspot temp up to ~73°C (exceeds critical ${thresholds.hotspot_temperature.critical}°C).` },
    { id: 'high_inductive_load', label: '🟡 Trigger Low Power Factor', desc: 'Drops power factor to 0.72 (below 0.85 threshold).' },
    { id: 'voltage_sag', label: '⚡ Trigger Voltage Sag Brownout', desc: `Drops voltage to 192V (below min critical ${thresholds.voltage.min_critical}V).` },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-panel-900 border border-panel-750 rounded-2xl p-5 shadow-panel flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              Alerts & Event Management
            </h2>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-panel-800 text-slate-400">
              Deterministic Threshold Evaluator
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time threshold violation logs generated exclusively when simulated readings breach configured safety bounds.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={exportAlertsCSV}
            disabled={alerts.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-panel-850 hover:bg-panel-800 border border-panel-750 text-slate-300 disabled:opacity-40 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={clearAlerts}
            disabled={alerts.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/40 text-rose-300 disabled:opacity-40 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Event Log</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-panel-900 border border-panel-750 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-medium">Active Unacknowledged Alarms</div>
            <div className="text-2xl font-bold font-mono text-slate-100 mt-1">{activeCount}</div>
          </div>
          <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-panel-900 border border-rose-800/40 flex items-center justify-between">
          <div>
            <div className="text-xs text-rose-400 font-medium">Active Critical Hazards</div>
            <div className="text-2xl font-bold font-mono text-rose-400 mt-1">{criticalCount}</div>
          </div>
          <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-panel-900 border border-amber-800/40 flex items-center justify-between">
          <div>
            <div className="text-xs text-amber-400 font-medium">Active Warnings</div>
            <div className="text-2xl font-bold font-mono text-amber-400 mt-1">{warningCount}</div>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Reproducible Scenario Injection Toolbar (For Project Demonstration) */}
      <div className="p-4 bg-panel-900 border border-panel-750 rounded-xl space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span>Demo Scenario Trigger Controls (Reproducible Faculty Demonstration):</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 pt-1">
          {demoScenarios.map((scen) => (
            <button
              key={scen.id}
              onClick={() => setScenario(scen.id)}
              className={`p-2.5 rounded-lg text-left border text-xs transition flex flex-col justify-between ${
                scenario === scen.id
                  ? 'bg-cyan-950/80 border-cyan-500 text-cyan-200 shadow-glow-cyan'
                  : 'bg-panel-850 hover:bg-panel-800 border-panel-750 text-slate-300'
              }`}
            >
              <span className="font-bold">{scen.label}</span>
              <span className="text-[10px] text-slate-400 mt-1 line-clamp-2">{scen.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-panel-900 border border-panel-750 p-3 rounded-xl text-xs font-mono">
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-400">Severity:</span>
          {(['all', 'critical', 'warning', 'info'] as const).map(sev => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`px-2.5 py-1 rounded capitalize transition ${
                severityFilter === sev
                  ? 'bg-cyan-500 text-slate-950 font-bold'
                  : 'bg-panel-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400">Status:</span>
          {(['all', 'active', 'acknowledged'] as const).map(stat => (
            <button
              key={stat}
              onClick={() => setStatusFilter(stat)}
              className={`px-2.5 py-1 rounded capitalize transition ${
                statusFilter === stat
                  ? 'bg-cyan-500 text-slate-950 font-bold'
                  : 'bg-panel-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {stat}
            </button>
          ))}
        </div>
      </div>

      {/* Alerts Table / Feed */}
      <div className="bg-panel-900 border border-panel-750 rounded-xl overflow-hidden shadow-panel">
        {filteredAlerts.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-100">No Matching Alerts</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              There are currently no events matching your filter criteria. Trigger a demo scenario above to test alert logging.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-panel-750">
            {filteredAlerts.map((alert: AlertEvent) => (
              <div
                key={alert.id}
                className={`p-4 transition flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  alert.status === 'active'
                    ? alert.severity === 'critical'
                      ? 'bg-rose-950/20 hover:bg-rose-950/30'
                      : 'bg-amber-950/15 hover:bg-amber-950/25'
                    : 'bg-panel-900 hover:bg-panel-850 opacity-70'
                }`}
              >
                {/* Left: Icon & Description */}
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                    alert.severity === 'critical'
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {alert.severity === 'critical' ? (
                      <ShieldAlert className="w-5 h-5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5" />
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-slate-100 font-mono">
                        {alert.type.replace('_', ' ')}
                      </span>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                        alert.severity === 'critical' ? 'bg-rose-950 text-rose-300 border border-rose-700' :
                        alert.severity === 'warning' ? 'bg-amber-950 text-amber-300 border border-amber-700' :
                        'bg-blue-950 text-blue-300'
                      }`}>
                        {alert.severity}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(alert.timestamp).toLocaleTimeString()} ({new Date(alert.timestamp).toLocaleDateString()})
                      </span>
                    </div>

                    <div className="text-xs text-slate-300">
                      <span className="text-slate-400">Affected Node: </span>
                      <strong className="text-slate-200">{alert.affectedComponent}</strong>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
                      {alert.explanation}
                    </p>

                    <div className="text-[11px] font-mono text-slate-400 pt-1 flex items-center gap-3">
                      <span>Recorded: <strong className="text-cyan-300">{alert.measuredValue}</strong></span>
                      <span>Threshold: <strong className="text-amber-300">{alert.thresholdValue}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Right: Acknowledge Button */}
                <div className="shrink-0 flex items-center gap-2">
                  {alert.status === 'active' ? (
                    <button
                      onClick={() => acknowledgeAlert(alert.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-panel-800 hover:bg-emerald-950 hover:text-emerald-300 hover:border-emerald-700 border border-panel-700 text-slate-200 transition flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Acknowledge</span>
                    </button>
                  ) : (
                    <span className="text-xs font-mono text-emerald-400 flex items-center gap-1 bg-emerald-950/40 px-2.5 py-1 rounded border border-emerald-800/40">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Acknowledged
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
