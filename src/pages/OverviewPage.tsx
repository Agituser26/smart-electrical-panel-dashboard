import React, { useState } from 'react';
import { useSensor } from '../context/SensorContext';
import { MetricCard } from '../components/common/MetricCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { PanelCanvas } from '../components/three/PanelCanvas';
import { ComponentDetailModal } from '../components/three/ComponentDetailModal';
import { ElectricalChart } from '../components/charts/ElectricalChart';
import { ThermalChart } from '../components/charts/ThermalChart';
import { PanelComponent } from '../types/digitalTwin';
import { DashboardTab } from '../components/layout/Sidebar';
import { AlertEvent } from '../types/alerts';
import { 
  Zap, 
  Activity, 
  Flame, 
  Gauge, 
  Wind, 
  Layers, 
  AlertTriangle, 
  Cpu, 
  BrainCircuit, 
  ExternalLink,
  ShieldCheck,
  Clock
} from 'lucide-react';

interface OverviewPageProps {
  onNavigateTab: (tab: DashboardTab) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({ onNavigateTab }) => {
  const { 
    telemetry, 
    history, 
    thresholds, 
    alerts, 
    selectedComponent, 
    setSelectedComponent,
    mlConfig,
    latestPrediction
  } = useSensor();

  const [modalComponent, setModalComponent] = useState<PanelComponent | null>(null);

  const activeAlerts = alerts.filter((a: AlertEvent) => a.status === 'active');

  const handleComponentSelect = (comp: PanelComponent) => {
    setSelectedComponent(comp);
    setModalComponent(comp);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Panel Condition Summary & Quick Actions */}
      <div className="bg-panel-900 border border-panel-750 rounded-2xl p-4 md:p-6 shadow-panel">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl md:text-2xl font-black text-slate-100 tracking-tight">
                Distribution Panel Telemetry Overview
              </h2>
              <StatusBadge 
                status={telemetry.status} 
                label={telemetry.status === 'normal' ? 'NORMAL OPERATION' : telemetry.status.toUpperCase()} 
              />
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                SIMULATED DATA DEMO
              </span>
            </div>
            <p className="text-xs md:text-sm text-slate-400">
              Real-time Digital Twin telemetry mapped from virtualized PZEM-004T, DS18B20 & MS8607 sensors via ESP32 Wi-Fi architecture.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigateTab('digital_twin')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition shadow-glow-cyan"
            >
              <Cpu className="w-4 h-4" />
              <span>Full 3D Twin Workspace</span>
            </button>
            <button
              onClick={() => onNavigateTab('alerts')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-200 bg-panel-800 hover:bg-panel-750 border border-panel-700 transition"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Alert Log ({activeAlerts.length})</span>
            </button>
          </div>
        </div>

        {/* Quick Diagnostic Ribbon */}
        <div className="mt-4 pt-4 border-t border-panel-750/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <div className="flex items-center gap-2 text-slate-400">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>Update: <strong className="text-slate-200">{new Date(telemetry.timestamp).toLocaleTimeString()}</strong></span>
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Incomer Health: <strong className="text-emerald-300">99.4%</strong></span>
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>Load Factor: <strong className="text-slate-200">{((telemetry.current / thresholds.current.rated_breaker) * 100).toFixed(1)}%</strong></span>
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <BrainCircuit className="w-4 h-4 text-blue-400" />
            <span>LSTM ML: <strong className="text-slate-300">Standalone Mock</strong></span>
          </div>
        </div>
      </div>

      {/* Main KPI Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <MetricCard
          title="Voltage"
          value={telemetry.voltage.toFixed(1)}
          unit="V"
          icon={Zap}
          sensorTag="PZEM-004T"
          status={
            telemetry.voltage < thresholds.voltage.min_critical || telemetry.voltage > thresholds.voltage.max_critical ? 'critical' :
            telemetry.voltage < thresholds.voltage.min_warning || telemetry.voltage > thresholds.voltage.max_warning ? 'warning' : 'normal'
          }
          subtext="Nominal 230V AC"
        />

        <MetricCard
          title="Current"
          value={telemetry.current.toFixed(2)}
          unit="A"
          icon={Activity}
          sensorTag="PZEM-004T"
          status={
            telemetry.current >= thresholds.current.max_critical ? 'critical' :
            telemetry.current >= thresholds.current.max_warning ? 'warning' : 'normal'
          }
          subtext={`Max ${thresholds.current.rated_breaker}A MCB`}
        />

        <MetricCard
          title="Active Power"
          value={(telemetry.power_w / 1000).toFixed(2)}
          unit="kW"
          icon={Gauge}
          sensorTag="PZEM-004T"
          subtext={`${telemetry.power_w.toFixed(0)} Watts`}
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
          subtext="Target > 0.90"
        />

        <MetricCard
          title="Lug Hotspot"
          value={telemetry.hotspot_temperature_c.toFixed(1)}
          unit="°C"
          icon={Flame}
          sensorTag="DS18B20"
          status={
            telemetry.hotspot_temperature_c >= thresholds.hotspot_temperature.critical ? 'critical' :
            telemetry.hotspot_temperature_c >= thresholds.hotspot_temperature.warning ? 'warning' : 'normal'
          }
          subtext={`Limit ${thresholds.hotspot_temperature.critical}°C`}
        />

        <MetricCard
          title="Enclosure RH"
          value={telemetry.humidity_percent.toFixed(1)}
          unit="%RH"
          icon={Wind}
          sensorTag="MS8607"
          status={
            telemetry.humidity_percent >= thresholds.humidity.critical_high ? 'critical' :
            telemetry.humidity_percent >= thresholds.humidity.warning_high ? 'warning' : 'normal'
          }
          subtext="Safe < 75%"
        />
      </div>

      {/* Middle Grid: Interactive 3D Digital Twin + ML Status Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Prominent Interactive 3D Model (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wide">
                Interactive Digital Twin Preview
              </h3>
              <span className="text-[10px] bg-panel-800 text-slate-400 font-mono px-1.5 py-0.5 rounded">
                Click component to inspect
              </span>
            </div>
            <button
              onClick={() => onNavigateTab('digital_twin')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1"
            >
              Expand Fullscreen <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-[430px] rounded-xl overflow-hidden border border-panel-750">
            <PanelCanvas
              onSelectComponent={handleComponentSelect}
              selectedComponentId={selectedComponent?.id}
            />
          </div>
        </div>

        {/* Right Column: ML Status + Active Alerts + Cumulative Energy (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* ML Status Card */}
          <div className="bg-panel-900 border border-panel-750 rounded-xl p-5 shadow-panel">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  <BrainCircuit className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-100">Machine Learning Intelligence</h4>
                  <p className="text-[11px] text-slate-400 font-mono">LSTM Sequence Pattern Anomaly Model</p>
                </div>
              </div>
              <button
                onClick={() => onNavigateTab('ml')}
                className="text-xs text-blue-400 hover:text-blue-300"
              >
                Configure
              </button>
            </div>

            {/* Model Connection Status Banner */}
            <div className="p-3 rounded-lg bg-panel-950/70 border border-panel-800 mb-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Integration Status:</span>
                <span className="font-mono text-amber-400 font-bold">
                  {mlConfig.status === 'connected' ? 'CONNECTED TO FLASK API' : 'Demo mode: model not connected'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                A trained PyTorch/TensorFlow LSTM model Flask endpoint (`POST /predict`) can be integrated via the Settings page.
              </p>
            </div>

            {/* Latest Prediction Snapshot */}
            <div className="p-3 rounded-lg bg-panel-850 border border-panel-750 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Classified State:</span>
                <span className="font-mono font-bold text-emerald-400">
                  {latestPrediction ? latestPrediction.condition : 'Standard Steady Operation'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Temporal Window:</span>
                <span className="font-mono text-slate-300">15 Sequence Timesteps</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Active Features:</span>
                <span className="font-mono text-slate-400 text-[10px]">V, I, P, Hotspot, PF</span>
              </div>
            </div>
          </div>

          {/* Active Alerts List or Healthy State */}
          <div className="bg-panel-900 border border-panel-750 rounded-xl p-5 shadow-panel flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  Recent Alerts & Anomalies
                </h4>
                <button
                  onClick={() => onNavigateTab('alerts')}
                  className="text-xs text-cyan-400 hover:text-cyan-300"
                >
                  View All ({alerts.length})
                </button>
              </div>

              {activeAlerts.length === 0 ? (
                <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-800/30 text-center space-y-1">
                  <ShieldCheck className="w-8 h-8 text-emerald-400 mx-auto" />
                  <div className="text-xs font-bold text-emerald-300">No Active Alarms</div>
                  <div className="text-[11px] text-slate-400">
                    All telemetry measurements are currently within configured demo safety thresholds.
                  </div>
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {activeAlerts.slice(0, 3).map((alert: AlertEvent) => (
                    <div
                      key={alert.id}
                      className={`p-3 rounded-lg border text-xs flex flex-col gap-1 ${
                        alert.severity === 'critical'
                          ? 'bg-rose-950/40 border-rose-700/50 text-rose-300'
                          : 'bg-amber-950/40 border-amber-700/50 text-amber-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold">{alert.type.replace('_', ' ')}</span>
                        <span className="font-mono text-[10px] text-slate-400">
                          {new Date(alert.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-300">
                        {alert.affectedComponent}: <strong className="text-slate-100">{alert.measuredValue}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Metrics Bar: Frequency & Cumulative Energy */}
            <div className="mt-4 pt-3 border-t border-panel-750 flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">
                Grid Freq: <strong className="text-cyan-400">{telemetry.frequency_hz.toFixed(2)} Hz</strong>
              </span>
              <span className="text-slate-400">
                Total Energy: <strong className="text-amber-400">{telemetry.energy_kwh.toFixed(3)} kWh</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Historical Trend Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ElectricalChart data={history} height={250} />
        <ThermalChart data={history} thresholds={thresholds} height={250} />
      </div>

      {/* Component Detail Inspection Modal */}
      <ComponentDetailModal
        component={modalComponent}
        onClose={() => setModalComponent(null)}
      />
    </div>
  );
};
