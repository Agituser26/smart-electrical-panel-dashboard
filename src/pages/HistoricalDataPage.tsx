import React, { useState } from 'react';
import { useSensor } from '../context/SensorContext';
import { SensorTelemetry } from '../types/sensor';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { 
  History, 
  Download, 
  Database,
  Search
} from 'lucide-react';

export const HistoricalDataPage: React.FC = () => {
  const { history } = useSensor();

  const [timeRange, setTimeRange] = useState<'15m' | '1h' | '6h' | '24h'>('15m');
  const [selectedMetric, setSelectedMetric] = useState<'all' | 'voltage' | 'current' | 'power' | 'temperature'>('all');
  const [tableSearch, setTableSearch] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const pageSize = 10;

  // Synthesize realistic extended historical points if longer time ranges are requested
  const getHistoricalPoints = (): SensorTelemetry[] => {
    if (timeRange === '15m') return history;

    // Expand historical sequence for demonstration of 1h/6h/24h trends
    const count = timeRange === '1h' ? 80 : timeRange === '6h' ? 120 : 150;
    const expanded: SensorTelemetry[] = [];
    const now = Date.now();
    const intervalMs = timeRange === '1h' ? 45000 : timeRange === '6h' ? 180000 : 576000;

    for (let i = count; i >= 0; i--) {
      const t = new Date(now - i * intervalMs).toISOString();
      const loadCycle = Math.sin((i / count) * Math.PI * 2) * 1.8;
      const v = Number((229.5 + Math.sin(i * 0.2) * 2.5).toFixed(1));
      const cur = Number(Math.max(1.2, 4.5 + loadCycle + (Math.random() - 0.5) * 0.4).toFixed(2));
      const p = Number((v * cur * 0.93).toFixed(0));
      const hot = Number((34.0 + cur * 2.4 + (Math.random() - 0.5) * 0.5).toFixed(1));
      const amb = Number((27.0 + Math.sin(i * 0.1) * 2.0).toFixed(1));

      expanded.push({
        timestamp: t,
        voltage: v,
        current: cur,
        power_w: p,
        energy_kwh: Number((140.0 + (count - i) * 0.05).toFixed(3)),
        frequency_hz: Number((50.0 + (Math.random() - 0.5) * 0.08).toFixed(2)),
        power_factor: 0.93,
        hotspot_temperature_c: hot,
        environment_temperature_c: amb,
        humidity_percent: 54.0,
        pressure_hpa: 1012.0,
        source: 'simulated',
        status: cur > 8.0 ? 'warning' : 'normal',
      });
    }

    return expanded;
  };

  const chartData = getHistoricalPoints().map((item: SensorTelemetry) => ({
    time: new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    fullTime: new Date(item.timestamp).toLocaleString(),
    voltage: item.voltage,
    current: item.current,
    power: item.power_w,
    hotspot: item.hotspot_temperature_c,
    ambient: item.environment_temperature_c,
  }));

  // Filtered table rows
  const allRows = chartData.filter(r => 
    r.fullTime.toLowerCase().includes(tableSearch.toLowerCase()) ||
    String(r.voltage).includes(tableSearch) ||
    String(r.current).includes(tableSearch)
  );

  const totalPages = Math.ceil(allRows.length / pageSize) || 1;
  const paginatedRows = allRows.slice((page - 1) * pageSize, page * pageSize);

  const exportCSV = () => {
    const headers = 'Timestamp,Voltage (V),Current (A),Active Power (W),Lug Hotspot (°C),Enclosure Ambient (°C)\n';
    const rows = chartData.map(d => 
      `"${d.fullTime}",${d.voltage},${d.current},${d.power},${d.hotspot},${d.ambient}`
    ).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `historical_telemetry_${timeRange}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-panel-900 border border-panel-750 rounded-2xl p-5 shadow-panel flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <History className="w-5 h-5 text-cyan-400" />
              Historical Telemetry Trends & Data Logs
            </h2>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-panel-800 text-slate-400">
              CSV / Database Extensible
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Analyze longitudinal electrical load profiles, thermal thermal cycles, and export audit datasets.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Time Range Pills */}
          <div className="flex items-center gap-1 bg-panel-950 p-1 rounded-lg border border-panel-800 text-xs font-mono">
            {(['15m', '1h', '6h', '24h'] as const).map(tr => (
              <button
                key={tr}
                onClick={() => { setTimeRange(tr); setPage(1); }}
                className={`px-3 py-1 rounded transition ${
                  timeRange === tr
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tr}
              </button>
            ))}
          </div>

          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-panel-850 hover:bg-panel-800 border border-panel-750 text-cyan-300 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Main Historical Chart */}
      <div className="bg-panel-900 border border-panel-750 rounded-xl p-5 shadow-panel space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-100">Longitudinal Trend Analysis ({timeRange})</h3>
            <p className="text-xs text-slate-400 font-mono">Time series telemetry synchronized across all sensor modules</p>
          </div>

          {/* Metric Selector Pills */}
          <div className="flex items-center gap-1.5 text-xs font-mono">
            {(['all', 'voltage', 'current', 'power', 'temperature'] as const).map(m => (
              <button
                key={m}
                onClick={() => setSelectedMetric(m)}
                className={`px-2.5 py-1 rounded capitalize transition ${
                  selectedMetric === m
                    ? 'bg-panel-700 text-cyan-300 border border-cyan-500/40 font-bold'
                    : 'bg-panel-950 text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickLine={false} fontFamily="JetBrains Mono" />
              <YAxis stroke="#64748b" fontSize={10} tickLine={false} fontFamily="JetBrains Mono" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0b1324',
                  borderColor: '#1e293b',
                  borderRadius: '0.5rem',
                  fontSize: '12px',
                  fontFamily: 'JetBrains Mono',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'JetBrains Mono', paddingTop: '10px' }} />

              {(selectedMetric === 'all' || selectedMetric === 'voltage') && (
                <Line type="monotone" dataKey="voltage" name="Voltage (V)" stroke="#00f0ff" strokeWidth={2} dot={false} isAnimationActive={false} />
              )}
              {(selectedMetric === 'all' || selectedMetric === 'current') && (
                <Line type="monotone" dataKey="current" name="Current (A)" stroke="#f59e0b" strokeWidth={2} dot={false} isAnimationActive={false} />
              )}
              {(selectedMetric === 'all' || selectedMetric === 'power') && (
                <Line type="monotone" dataKey="power" name="Power (W)" stroke="#a855f7" strokeWidth={2} dot={false} isAnimationActive={false} />
              )}
              {(selectedMetric === 'all' || selectedMetric === 'temperature') && (
                <Line type="monotone" dataKey="hotspot" name="Hotspot Temp (°C)" stroke="#ef4444" strokeWidth={2} dot={false} isAnimationActive={false} />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Historical Data Table with Pagination */}
      <div className="bg-panel-900 border border-panel-750 rounded-xl p-5 shadow-panel space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-100">Tabular Telemetry Log Registry</h3>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search timestamp or value..."
              value={tableSearch}
              onChange={(e) => { setTableSearch(e.target.value); setPage(1); }}
              className="w-full bg-panel-950 border border-panel-750 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-panel-750">
          <table className="w-full text-xs font-mono">
            <thead className="bg-panel-950 text-slate-400 text-left">
              <tr>
                <th className="p-3">Timestamp</th>
                <th className="p-3">Voltage (V)</th>
                <th className="p-3">Current (A)</th>
                <th className="p-3">Active Power (W)</th>
                <th className="p-3">Lug Temp (°C)</th>
                <th className="p-3">Ambient Temp (°C)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-panel-800 bg-panel-900">
              {paginatedRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500">
                    No matching records found.
                  </td>
                </tr>
              ) : (
                paginatedRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-panel-850/60 transition">
                    <td className="p-3 text-slate-300">{row.fullTime}</td>
                    <td className="p-3 text-cyan-300">{row.voltage} V</td>
                    <td className="p-3 text-amber-300">{row.current} A</td>
                    <td className="p-3 text-purple-300">{row.power} W</td>
                    <td className="p-3 text-rose-300">{row.hotspot} °C</td>
                    <td className="p-3 text-emerald-300">{row.ambient} °C</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-2">
          <span>Page {page} of {totalPages} ({allRows.length} total points)</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-3 py-1 bg-panel-850 hover:bg-panel-800 disabled:opacity-40 rounded border border-panel-700 transition"
            >
              Previous
            </button>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-3 py-1 bg-panel-850 hover:bg-panel-800 disabled:opacity-40 rounded border border-panel-700 transition"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
