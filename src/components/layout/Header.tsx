import React from 'react';
import { useSensor } from '../../context/SensorContext';
import { SimulationScenario } from '../../types/sensor';
import { 
  Activity, 
  Wifi, 
  WifiOff, 
  Play, 
  Pause, 
  AlertTriangle, 
  Sparkles,
  RefreshCw,
  Cpu
} from 'lucide-react';

interface HeaderProps {
  onToggleSidebar?: () => void;
  isSidebarOpen?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const { 
    telemetry, 
    dataSource, 
    setDataSource,
    isPaused, 
    setIsPaused, 
    scenario, 
    setScenario,
    alerts,
    espStatus
  } = useSensor();

  const activeAlertsCount = alerts.filter(a => a.status === 'active').length;

  const scenarios: { id: SimulationScenario; label: string }[] = [
    { id: 'normal_steady', label: '🟢 Normal Steady Load' },
    { id: 'high_inductive_load', label: '🟡 High Inductive Load (Low PF)' },
    { id: 'overcurrent_surge', label: '🔴 Overcurrent Surge (>9.5A)' },
    { id: 'busbar_thermal_overheating', label: '🔥 Busbar Thermal Hotspot (>70°C)' },
    { id: 'voltage_sag', label: '⚡ Mains Voltage Sag (<195V)' },
    { id: 'harmonic_imbalance', label: '〰️ Harmonic Imbalance & Vibration' },
  ];

  return (
    <header className="sticky top-0 z-30 h-16 bg-panel-900/95 backdrop-blur-md border-b border-panel-750 px-4 flex items-center justify-between">
      {/* Left: Mobile hamburger & Project Branding */}
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-panel-800 lg:hidden"
            title="Toggle Sidebar"
          >
            <Activity className="w-5 h-5 text-cyan-400" />
          </button>
        )}

        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center text-slate-950 font-black shadow-glow-cyan">
            <Cpu className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-100 tracking-tight sm:text-base">
                Smart Electrical Panel Digital Twin
              </h1>
              {/* Mandatory Demo / Simulated Data Indicator */}
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                <Sparkles className="w-3 h-3" />
                SIMULATED DATA
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono hidden md:block">
              Condition Monitoring • PZEM-004T | DS18B20 | MS8607 • LSTM Anomaly Detection
            </p>
          </div>
        </div>
      </div>

      {/* Right Controls & Telemetry Status */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Scenario Selector Dropdown */}
        <div className="hidden xl:flex items-center gap-1.5 bg-panel-950/70 px-2 py-1 rounded-lg border border-panel-750">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Demo Scenario:</span>
          <select
            value={scenario}
            onChange={(e) => setScenario(e.target.value as SimulationScenario)}
            className="bg-panel-850 text-xs text-slate-200 border border-panel-700 rounded px-2 py-1 focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            {scenarios.map((s) => (
              <option key={s.id} value={s.id} className="bg-panel-900 text-slate-100">
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {/* Simulation Play / Pause Button */}
        <button
          onClick={() => setIsPaused(!isPaused)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold font-mono border transition ${
            isPaused
              ? 'bg-amber-950/60 text-amber-300 border-amber-600/50 hover:bg-amber-900/60'
              : 'bg-panel-800 text-slate-300 border-panel-700 hover:text-cyan-300 hover:border-cyan-500/40'
          }`}
          title={isPaused ? 'Resume Simulation Engine' : 'Pause Simulation Engine'}
        >
          {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{isPaused ? 'RESUME' : 'PAUSE'}</span>
        </button>

        {/* ESP32 Connectivity Indicator */}
        <div 
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono bg-panel-950/70 border border-panel-750 cursor-pointer"
          title={`ESP32 Gateway: ${dataSource === 'esp32_live' ? (espStatus.connected ? 'Online' : 'Disconnected') : 'Simulated Gateway Mode'}`}
          onClick={() => setDataSource(dataSource === 'simulated' ? 'esp32_live' : 'simulated')}
        >
          {dataSource === 'esp32_live' && espStatus.connected ? (
            <Wifi className="w-4 h-4 text-emerald-400" />
          ) : dataSource === 'esp32_live' ? (
            <WifiOff className="w-4 h-4 text-rose-400" />
          ) : (
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${!isPaused ? 'animate-spin' : ''}`} style={{ animationDuration: '4s' }} />
          )}
          <span className="hidden lg:inline text-slate-300">
            {dataSource === 'esp32_live' 
              ? (espStatus.connected ? 'ESP32 ONLINE' : 'ESP32 DISCONNECTED')
              : 'ESP32 SIM'}
          </span>
        </div>

        {/* Active Alerts Pill */}
        {activeAlertsCount > 0 ? (
          <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold font-mono bg-rose-950/70 text-rose-300 border border-rose-600/60 shadow-glow-rose">
            <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
            <span>{activeAlertsCount} ALERT{activeAlertsCount > 1 ? 'S' : ''}</span>
          </div>
        ) : (
          <div className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-mono bg-emerald-950/50 text-emerald-300 border border-emerald-800/40">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>PANEL HEALTHY</span>
          </div>
        )}

        {/* Timestamp */}
        <div className="hidden xl:flex flex-col text-right text-[10px] text-slate-400 font-mono">
          <span className="text-slate-500">Last Telemetry:</span>
          <span className="text-slate-300">{new Date(telemetry.timestamp).toLocaleTimeString()}</span>
        </div>
      </div>
    </header>
  );
};
