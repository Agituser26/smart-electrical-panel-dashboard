import React, { useState } from 'react';
import { useSensor } from '../context/SensorContext';
import { SENSOR_SPECS, HardwareSpec } from '../config/hardwareSpecs';
import { PanelThresholds } from '../config/thresholds';
import { 
  Settings, 
  Sliders, 
  Cpu, 
  RotateCcw, 
  Save, 
  Check, 
  Server, 
  ShieldCheck, 
  Radio, 
  Thermometer, 
  Zap,
  Info
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { 
    dataSource, 
    setDataSource, 
    updateIntervalMs, 
    setUpdateIntervalMs, 
    thresholds, 
    updateThresholds, 
    resetToDefaults,
    espStatus,
    mlConfig,
    setMLEndpointUrl
  } = useSensor();

  // Local state for thresholds form
  const [formThresholds, setFormThresholds] = useState<PanelThresholds>(thresholds);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [espUrlInput, setEspUrlInput] = useState<string>('http://192.168.4.1/telemetry');
  const [mlUrlInput, setMlUrlInput] = useState<string>(mlConfig.endpointUrl);

  const handleSaveThresholds = () => {
    updateThresholds(formThresholds);
    setMLEndpointUrl(mlUrlInput);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleReset = () => {
    resetToDefaults();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-panel-900 border border-panel-750 rounded-2xl p-5 shadow-panel flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Settings className="w-5 h-5 text-cyan-400" />
              System Settings & Architecture Configuration
            </h2>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-panel-800 text-slate-400">
              Admin & Calibration
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Configure data acquisition modes, adjust illustrative safety limits, and inspect IoT hardware interfaces.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-panel-850 hover:bg-panel-800 border border-panel-750 text-slate-300 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            onClick={handleSaveThresholds}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-glow-cyan transition"
          >
            {savedSuccess ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Saved!</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Top 2 Columns: Data Ingestion Mode & API URLs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Data Ingestion Source */}
        <div className="bg-panel-900 border border-panel-750 rounded-xl p-5 shadow-panel space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Server className="w-4 h-4 text-cyan-400" />
            Telemetry Data Source Selection
          </h3>
          <p className="text-xs text-slate-400">
            Switch between the internal physics-correlated simulated generator and a physical ESP32 gateway.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div
              onClick={() => setDataSource('simulated')}
              className={`p-4 rounded-xl border cursor-pointer transition flex flex-col justify-between ${
                dataSource === 'simulated'
                  ? 'bg-cyan-950/70 border-cyan-500 text-cyan-200 shadow-glow-cyan'
                  : 'bg-panel-850 border-panel-750 text-slate-400 hover:border-panel-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs">Simulated Engine</span>
                <span className={`w-2.5 h-2.5 rounded-full ${dataSource === 'simulated' ? 'bg-cyan-400' : 'bg-slate-600'}`} />
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                Self-contained simulated physics generator. Reproduces normal load, overcurrent, and thermal overheating.
              </p>
            </div>

            <div
              onClick={() => setDataSource('esp32_live')}
              className={`p-4 rounded-xl border cursor-pointer transition flex flex-col justify-between ${
                dataSource === 'esp32_live'
                  ? 'bg-cyan-950/70 border-cyan-500 text-cyan-200 shadow-glow-cyan'
                  : 'bg-panel-850 border-panel-750 text-slate-400 hover:border-panel-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs">Live ESP32 Wi-Fi Mode</span>
                <span className={`w-2.5 h-2.5 rounded-full ${dataSource === 'esp32_live' ? 'bg-emerald-400' : 'bg-slate-600'}`} />
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                Polls physical ESP32 JSON REST endpoint over LAN Wi-Fi. (Falls back to simulation if offline).
              </p>
            </div>
          </div>

          {/* Update Interval Slider / Selector */}
          <div className="pt-3 border-t border-panel-750 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-mono">Sampling & Dashboard Refresh Interval:</span>
            <div className="flex gap-1.5 font-mono">
              {[1000, 1500, 3000, 5000].map(ms => (
                <button
                  key={ms}
                  onClick={() => setUpdateIntervalMs(ms)}
                  className={`px-2.5 py-1 rounded transition ${
                    updateIntervalMs === ms
                      ? 'bg-cyan-500 text-slate-950 font-bold'
                      : 'bg-panel-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {(ms / 1000).toFixed(1)}s
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* REST API Endpoints Configuration */}
        <div className="bg-panel-900 border border-panel-750 rounded-xl p-5 shadow-panel space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Radio className="w-4 h-4 text-emerald-400" />
            External Network API Endpoints
          </h3>
          <p className="text-xs text-slate-400">
            Configure URLs without embedding hardcoded secrets. Environment variables (`VITE_ESP32_API_URL` / `VITE_ML_API_URL`) can also be defined.
          </p>

          <div className="space-y-3 pt-1">
            <div>
              <label className="text-xs text-slate-300 font-mono">ESP32 Telemetry URL:</label>
              <input
                type="text"
                value={espUrlInput}
                onChange={(e) => setEspUrlInput(e.target.value)}
                placeholder="http://192.168.4.1/telemetry"
                className="w-full mt-1 bg-panel-950 border border-panel-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 font-mono">Flask ML Inference Endpoint (`POST /predict`):</label>
              <input
                type="text"
                value={mlUrlInput}
                onChange={(e) => setMlUrlInput(e.target.value)}
                placeholder="http://localhost:5000/predict"
                className="w-full mt-1 bg-panel-950 border border-panel-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="text-[11px] text-slate-400 font-mono bg-panel-950/70 p-3 rounded-lg border border-panel-800">
            <div>ESP32 Status: <strong className={espStatus.connected ? 'text-emerald-400' : 'text-slate-400'}>{espStatus.connected ? 'Online' : 'Standby / Simulation'}</strong></div>
            <div>Firmware Build: <span className="text-slate-300">{espStatus.firmwareVersion}</span></div>
          </div>
        </div>
      </div>

      {/* Configurable Demo Warning Thresholds */}
      <div className="bg-panel-900 border border-panel-750 rounded-xl p-5 shadow-panel space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-400" />
              Configurable Illustrative Demo Thresholds
            </h3>
            <p className="text-xs text-slate-400">
              Demo alarm trip boundaries. Labelled as illustrative until validated for specific physical panel breaker ratings.
            </p>
          </div>
          <div className="text-[11px] font-mono text-amber-400/90 bg-amber-950/40 px-2.5 py-1 rounded border border-amber-800/40 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5" />
            <span>Illustrative Reference Values</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {/* Voltage Bounds */}
          <div className="p-3.5 bg-panel-850 rounded-xl border border-panel-750 space-y-2.5">
            <div className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" /> Mains Voltage Limits (V)
            </div>
            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Min Warning (Sag):</span>
                <input
                  type="number"
                  value={formThresholds.voltage.min_warning}
                  onChange={(e) => setFormThresholds({
                    ...formThresholds,
                    voltage: { ...formThresholds.voltage, min_warning: Number(e.target.value) }
                  })}
                  className="w-16 bg-panel-950 text-right px-2 py-0.5 rounded border border-panel-700"
                />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Min Critical:</span>
                <input
                  type="number"
                  value={formThresholds.voltage.min_critical}
                  onChange={(e) => setFormThresholds({
                    ...formThresholds,
                    voltage: { ...formThresholds.voltage, min_critical: Number(e.target.value) }
                  })}
                  className="w-16 bg-panel-950 text-right px-2 py-0.5 rounded border border-panel-700"
                />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Max Critical (Surge):</span>
                <input
                  type="number"
                  value={formThresholds.voltage.max_critical}
                  onChange={(e) => setFormThresholds({
                    ...formThresholds,
                    voltage: { ...formThresholds.voltage, max_critical: Number(e.target.value) }
                  })}
                  className="w-16 bg-panel-950 text-right px-2 py-0.5 rounded border border-panel-700"
                />
              </div>
            </div>
          </div>

          {/* Current Limits */}
          <div className="p-3.5 bg-panel-850 rounded-xl border border-panel-750 space-y-2.5">
            <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" /> Line Current Limits (A)
            </div>
            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Warning Limit:</span>
                <input
                  type="number"
                  step="0.5"
                  value={formThresholds.current.max_warning}
                  onChange={(e) => setFormThresholds({
                    ...formThresholds,
                    current: { ...formThresholds.current, max_warning: Number(e.target.value) }
                  })}
                  className="w-16 bg-panel-950 text-right px-2 py-0.5 rounded border border-panel-700"
                />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Critical Limit:</span>
                <input
                  type="number"
                  step="0.5"
                  value={formThresholds.current.max_critical}
                  onChange={(e) => setFormThresholds({
                    ...formThresholds,
                    current: { ...formThresholds.current, max_critical: Number(e.target.value) }
                  })}
                  className="w-16 bg-panel-950 text-right px-2 py-0.5 rounded border border-panel-700"
                />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">MCB Rating:</span>
                <input
                  type="number"
                  value={formThresholds.current.rated_breaker}
                  onChange={(e) => setFormThresholds({
                    ...formThresholds,
                    current: { ...formThresholds.current, rated_breaker: Number(e.target.value) }
                  })}
                  className="w-16 bg-panel-950 text-right px-2 py-0.5 rounded border border-panel-700"
                />
              </div>
            </div>
          </div>

          {/* Thermal Limits (DS18B20) */}
          <div className="p-3.5 bg-panel-850 rounded-xl border border-panel-750 space-y-2.5">
            <div className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
              <Thermometer className="w-3.5 h-3.5" /> Hotspot Lug Temp (°C)
            </div>
            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Warning Threshold:</span>
                <input
                  type="number"
                  value={formThresholds.hotspot_temperature.warning}
                  onChange={(e) => setFormThresholds({
                    ...formThresholds,
                    hotspot_temperature: { ...formThresholds.hotspot_temperature, warning: Number(e.target.value) }
                  })}
                  className="w-16 bg-panel-950 text-right px-2 py-0.5 rounded border border-panel-700"
                />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Critical Runaway:</span>
                <input
                  type="number"
                  value={formThresholds.hotspot_temperature.critical}
                  onChange={(e) => setFormThresholds({
                    ...formThresholds,
                    hotspot_temperature: { ...formThresholds.hotspot_temperature, critical: Number(e.target.value) }
                  })}
                  className="w-16 bg-panel-950 text-right px-2 py-0.5 rounded border border-panel-700"
                />
              </div>
            </div>
          </div>

          {/* Power Factor & Humidity */}
          <div className="p-3.5 bg-panel-850 rounded-xl border border-panel-750 space-y-2.5">
            <div className="text-xs font-bold text-blue-300 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Power Factor & RH%
            </div>
            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Min Power Factor:</span>
                <input
                  type="number"
                  step="0.05"
                  value={formThresholds.power_factor.warning_low}
                  onChange={(e) => setFormThresholds({
                    ...formThresholds,
                    power_factor: { ...formThresholds.power_factor, warning_low: Number(e.target.value) }
                  })}
                  className="w-16 bg-panel-950 text-right px-2 py-0.5 rounded border border-panel-700"
                />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Critical Humidity (%):</span>
                <input
                  type="number"
                  value={formThresholds.humidity.critical_high}
                  onChange={(e) => setFormThresholds({
                    ...formThresholds,
                    humidity: { ...formThresholds.humidity, critical_high: Number(e.target.value) }
                  })}
                  className="w-16 bg-panel-950 text-right px-2 py-0.5 rounded border border-panel-700"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hardware Architecture Catalog Table */}
      <div className="bg-panel-900 border border-panel-750 rounded-xl p-5 shadow-panel space-y-4">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-cyan-400" />
          Final-Year Project Sensor & Hardware Interface Architecture
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(SENSOR_SPECS).map(([key, item]) => {
            const spec = item as HardwareSpec;
            return (
              <div key={key} className="p-4 bg-panel-850 rounded-xl border border-panel-750 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-cyan-300">{spec.name}</span>
                    <span className="text-[10px] font-mono text-slate-400">{spec.interfaceType}</span>
                  </div>
                  <div className="text-xs text-slate-300 font-mono mt-1 font-semibold">{spec.model}</div>
                  <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">{spec.roleInProject}</p>
                </div>

                <div className="pt-2 border-t border-panel-750/80 text-[10px] font-mono text-slate-500">
                  Sampling: <strong className="text-slate-300">{spec.samplingRate}</strong> | Acc: <strong className="text-slate-300">{spec.accuracyRange}</strong>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
