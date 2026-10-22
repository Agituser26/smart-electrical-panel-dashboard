import React, { useState } from 'react';
import { useSensor } from '../context/SensorContext';
import { MetricCard } from '../components/common/MetricCard';
import { ElectricalChart } from '../components/charts/ElectricalChart';
import { SensorTelemetry } from '../types/sensor';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { 
  Zap, 
  Activity, 
  Gauge, 
  Layers, 
  Radio, 
  BatteryCharging 
} from 'lucide-react';

export const ElectricalMonitoringPage: React.FC = () => {
  const { telemetry, history, thresholds } = useSensor();
  const [timeFilter, setTimeFilter] = useState<'30s' | '1m' | '5m'>('1m');

  // Calculated Electrical Triangle Metrics
  const apparentPowerVA = Number((telemetry.voltage * telemetry.current).toFixed(1));
  const activePowerW = telemetry.power_w;
  const reactivePowerVAR = Number(
    Math.sqrt(Math.max(0, apparentPowerVA ** 2 - activePowerW ** 2)).toFixed(1)
  );

  // Power factor quality classification
  const getPFQuality = (pf: number) => {
    if (pf >= 0.95) return { label: 'Optimal / Unity', color: 'text-emerald-400' };
    if (pf >= 0.85) return { label: 'Acceptable Industrial', color: 'text-cyan-400' };
    if (pf >= 0.75) return { label: 'Poor / Inductive Lag', color: 'text-amber-400' };
    return { label: 'Severe Penalty Tariff', color: 'text-rose-400' };
  };

  const pfQuality = getPFQuality(telemetry.power_factor);

  // Filter history data points based on selection
  const filteredHistory = timeFilter === '30s' ? history.slice(-20) :
                          timeFilter === '1m' ? history.slice(-40) : history;

  const chartData = filteredHistory.map((item: SensorTelemetry) => ({
    time: new Date(item.timestamp).toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' }),
    voltage: item.voltage,
    current: item.current,
    power: item.power_w,
    power_factor: item.power_factor,
    frequency: item.frequency_hz,
  }));

  return (
    <div className="space-y-6">
      {/* Top Header Banner */}
      <div className="bg-panel-900 border border-panel-750 rounded-2xl p-5 shadow-panel flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              Electrical Power & Grid Monitoring
            </h2>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
              PZEM-004T V4.0
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Mains incoming feeder parameters sampled at 1.0 Hz via Modbus-RTU UART on the ESP32.
          </p>
        </div>

        {/* Time range selector */}
        <div className="flex items-center gap-1.5 bg-panel-950 p-1 rounded-lg border border-panel-800 text-xs font-mono">
          <span className="text-[11px] text-slate-500 px-2">History Window:</span>
          {(['30s', '1m', '5m'] as const).map(tf => (
            <button
              key={tf}
              onClick={() => setTimeFilter(tf)}
              className={`px-3 py-1 rounded transition ${
                timeFilter === tf
                  ? 'bg-cyan-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* 6 Key Electrical Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <MetricCard
          title="AC Voltage"
          value={telemetry.voltage.toFixed(1)}
          unit="V"
          icon={Zap}
          sensorTag="PZEM-004T"
          status={
            telemetry.voltage < thresholds.voltage.min_critical || telemetry.voltage > thresholds.voltage.max_critical ? 'critical' :
            telemetry.voltage < thresholds.voltage.min_warning || telemetry.voltage > thresholds.voltage.max_warning ? 'warning' : 'normal'
          }
          subtext="Tolerance ±10%"
        />

        <MetricCard
          title="Line Current"
          value={telemetry.current.toFixed(2)}
          unit="A"
          icon={Activity}
          sensorTag="PZEM-004T"
          status={
            telemetry.current >= thresholds.current.max_critical ? 'critical' :
            telemetry.current >= thresholds.current.max_warning ? 'warning' : 'normal'
          }
          subtext={`Trip Curve ${thresholds.current.rated_breaker}A`}
        />

        <MetricCard
          title="Active Power"
          value={(telemetry.power_w / 1000).toFixed(2)}
          unit="kW"
          icon={Gauge}
          sensorTag="PZEM-004T"
          subtext={`${telemetry.power_w.toFixed(0)} W Real Load`}
        />

        <MetricCard
          title="Cumulative Energy"
          value={telemetry.energy_kwh.toFixed(3)}
          unit="kWh"
          icon={BatteryCharging}
          sensorTag="PZEM-004T"
          subtext="Sub-metered"
        />

        <MetricCard
          title="Grid Frequency"
          value={telemetry.frequency_hz.toFixed(2)}
          unit="Hz"
          icon={Radio}
          sensorTag="PZEM-004T"
          status={
            telemetry.frequency_hz < thresholds.frequency.min_warning || telemetry.frequency_hz > thresholds.frequency.max_warning ? 'warning' : 'normal'
          }
          subtext="Grid Standard 50Hz"
        />

        <MetricCard
          title="Power Factor"
          value={telemetry.power_factor.toFixed(2)}
          unit="PF"
          icon={Layers}
          sensorTag="PZEM-004T"
          status={
            telemetry.power_factor <= thresholds.power_factor.critical_low ? 'critical' :
            telemetry.power_factor <= thresholds.power_factor.warning_low ? 'warning' : 'normal'
          }
          subtext={pfQuality.label}
        />
      </div>

      {/* Main Electrical Waveform Chart */}
      <ElectricalChart data={filteredHistory} height={280} />

      {/* Power Triangle & Phase Quality Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Power Triangle Card */}
        <div className="bg-panel-900 border border-panel-750 rounded-xl p-5 shadow-panel space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            AC Power Triangle Decomposition
          </h3>
          <p className="text-xs text-slate-400">
            Vector analysis based on measured Voltage, Current, and Displacement Power Factor ($P = S \times \cos\theta$).
          </p>

          <div className="space-y-3 font-mono text-xs">
            <div className="p-3 bg-panel-850 rounded-lg border border-panel-750 flex justify-between items-center">
              <div>
                <span className="text-slate-400">Active Power (P):</span>
                <div className="text-sm font-bold text-emerald-400">{telemetry.power_w.toFixed(1)} W</div>
              </div>
              <span className="text-[10px] text-slate-500">Converted to mechanical work/heat</span>
            </div>

            <div className="p-3 bg-panel-850 rounded-lg border border-panel-750 flex justify-between items-center">
              <div>
                <span className="text-slate-400">Apparent Power (S = V × I):</span>
                <div className="text-sm font-bold text-cyan-400">{apparentPowerVA.toFixed(1)} VA</div>
              </div>
              <span className="text-[10px] text-slate-500">Total generator capacity</span>
            </div>

            <div className="p-3 bg-panel-850 rounded-lg border border-panel-750 flex justify-between items-center">
              <div>
                <span className="text-slate-400">Reactive Power (Q = √(S²-P²)):</span>
                <div className="text-sm font-bold text-amber-400">{reactivePowerVAR.toFixed(1)} VAR</div>
              </div>
              <span className="text-[10px] text-slate-500">Magnetic excitation field</span>
            </div>
          </div>
        </div>

        {/* Power Factor & Frequency Stability Chart (2 cols) */}
        <div className="lg:col-span-2 bg-panel-900 border border-panel-750 rounded-xl p-5 shadow-panel">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-100">Frequency & Power Factor Synchronized Trend</h3>
              <p className="text-[11px] text-slate-400 font-mono">Real-time stability of grid synchronization</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="text-cyan-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block" /> Power Factor
              </span>
              <span className="text-emerald-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" /> Frequency (Hz)
              </span>
            </div>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickLine={false} fontFamily="JetBrains Mono" />
                <YAxis yAxisId="pf" domain={[0.6, 1.0]} stroke="#64748b" fontSize={10} tickLine={false} fontFamily="JetBrains Mono" />
                <YAxis yAxisId="freq" orientation="right" domain={[48.5, 51.5]} stroke="#64748b" fontSize={10} tickLine={false} fontFamily="JetBrains Mono" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0b1324',
                    borderColor: '#1e293b',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                    fontFamily: 'JetBrains Mono',
                  }}
                />
                <Line
                  yAxisId="pf"
                  type="monotone"
                  dataKey="power_factor"
                  name="Power Factor"
                  stroke="#00f0ff"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  yAxisId="freq"
                  type="monotone"
                  dataKey="frequency"
                  name="Frequency (Hz)"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
