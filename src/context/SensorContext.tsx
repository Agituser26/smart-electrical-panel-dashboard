import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { SensorTelemetry, SimulationScenario } from '../types/sensor';
import { PanelComponent } from '../types/digitalTwin';
import { AlertEvent } from '../types/alerts';
import { MLModelConfig, MLPredictionResult } from '../types/ml';
import { DEFAULT_THRESHOLDS, PanelThresholds } from '../config/thresholds';
import { INITIAL_COMPONENTS, updateComponentsWithTelemetry } from '../config/panelComponents';
import { SimulatedEngine } from '../services/simulatedEngine';
import { esp32Service, ESP32Status } from '../services/apiService';
import { mlClient } from '../services/mlClient';

interface SensorContextType {
  telemetry: SensorTelemetry;
  history: SensorTelemetry[];
  components: PanelComponent[];
  selectedComponent: PanelComponent | null;
  setSelectedComponent: (comp: PanelComponent | null) => void;
  dataSource: 'simulated' | 'esp32_live';
  setDataSource: (source: 'simulated' | 'esp32_live') => void;
  isPaused: boolean;
  setIsPaused: (paused: boolean) => void;
  scenario: SimulationScenario;
  setScenario: (scen: SimulationScenario) => void;
  updateIntervalMs: number;
  setUpdateIntervalMs: (ms: number) => void;
  thresholds: PanelThresholds;
  updateThresholds: (newThresholds: Partial<PanelThresholds>) => void;
  alerts: AlertEvent[];
  acknowledgeAlert: (alertId: string) => void;
  clearAlerts: () => void;
  espStatus: ESP32Status;
  mlConfig: MLModelConfig;
  latestPrediction: MLPredictionResult | null;
  predictionHistory: MLPredictionResult[];
  testMLConnection: () => Promise<{ success: boolean; message: string }>;
  setMLEndpointUrl: (url: string) => void;
  setMLEnabled: (enabled: boolean) => void;
  triggerManualMLInference: () => Promise<void>;
  resetToDefaults: () => void;
}

const SensorContext = createContext<SensorContextType | undefined>(undefined);

export const SensorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const engineRef = useRef<SimulatedEngine>(new SimulatedEngine());
  
  const [telemetry, setTelemetry] = useState<SensorTelemetry>(() => engineRef.current.getCurrentTelemetry());
  const [history, setHistory] = useState<SensorTelemetry[]>(() => {
    // Pre-populate with realistic 20 historical points so initial graphs are populated immediately
    const initialHist: SensorTelemetry[] = [];
    const now = Date.now();
    for (let i = 20; i >= 0; i--) {
      const t = new Date(now - i * 2000).toISOString();
      initialHist.push({
        timestamp: t,
        voltage: Number((229.8 + (Math.random() - 0.5) * 1.2).toFixed(1)),
        current: Number((4.2 + (Math.random() - 0.5) * 0.2).toFixed(2)),
        power_w: Number((915 + (Math.random() - 0.5) * 40).toFixed(0)),
        energy_kwh: Number((142.8 + (20 - i) * 0.001).toFixed(3)),
        frequency_hz: Number((50.0 + (Math.random() - 0.5) * 0.1).toFixed(2)),
        power_factor: Number((0.94 + (Math.random() - 0.5) * 0.02).toFixed(2)),
        hotspot_temperature_c: Number((36.5 + (Math.random() - 0.5) * 0.4).toFixed(1)),
        environment_temperature_c: Number((28.5 + (Math.random() - 0.5) * 0.2).toFixed(1)),
        humidity_percent: Number((54.0 + (Math.random() - 0.5) * 0.5).toFixed(1)),
        pressure_hpa: 1012.3,
        vibration_rms_g: 0.18,
        source: 'simulated',
        status: 'normal',
      });
    }
    return initialHist;
  });

  const [components, setComponents] = useState<PanelComponent[]>(() => 
    updateComponentsWithTelemetry(INITIAL_COMPONENTS, engineRef.current.getCurrentTelemetry())
  );
  const [selectedComponent, setSelectedComponent] = useState<PanelComponent | null>(INITIAL_COMPONENTS[0]);
  const [dataSource, setDataSource] = useState<'simulated' | 'esp32_live'>('simulated');
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [scenario, setScenarioState] = useState<SimulationScenario>('normal_steady');
  const [updateIntervalMs, setUpdateIntervalMs] = useState<number>(1500);
  const [thresholds, setThresholds] = useState<PanelThresholds>(DEFAULT_THRESHOLDS);
  const [alerts, setAlerts] = useState<AlertEvent[]>([]);
  const [espStatus, setEspStatus] = useState<ESP32Status>(() => esp32Service.getStatus());
  
  // ML State
  const [mlConfig, setMlConfig] = useState<MLModelConfig>(() => mlClient.getConfig());
  const [latestPrediction, setLatestPrediction] = useState<MLPredictionResult | null>(null);
  const [predictionHistory, setPredictionHistory] = useState<MLPredictionResult[]>([]);

  // Keep a ref of alerts to avoid stale state in interval
  const alertsRef = useRef<AlertEvent[]>(alerts);
  useEffect(() => {
    alertsRef.current = alerts;
  }, [alerts]);

  const setScenario = useCallback((newScen: SimulationScenario) => {
    setScenarioState(newScen);
    engineRef.current.setScenario(newScen);
  }, []);

  const updateThresholds = useCallback((newThresholds: Partial<PanelThresholds>) => {
    setThresholds(prev => ({
      ...prev,
      ...newThresholds,
    }));
  }, []);

  const acknowledgeAlert = useCallback((alertId: string) => {
    setAlerts(prev => prev.map(a => 
      a.id === alertId ? { ...a, status: 'acknowledged', acknowledgedAt: new Date().toISOString() } : a
    ));
  }, []);

  const clearAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  const testMLConnection = useCallback(async () => {
    const res = await mlClient.testConnection();
    setMlConfig(mlClient.getConfig());
    return res;
  }, []);

  const setMLEndpointUrl = useCallback((url: string) => {
    mlClient.setEndpointUrl(url);
    setMlConfig(mlClient.getConfig());
  }, []);

  const setMLEnabled = useCallback((enabled: boolean) => {
    mlClient.setEnabled(enabled);
    setMlConfig(mlClient.getConfig());
  }, []);

  const triggerManualMLInference = useCallback(async () => {
    const res = await mlClient.predict(history, telemetry);
    if (res) {
      setLatestPrediction(res);
      setPredictionHistory(mlClient.getPredictionHistory());
    }
  }, [history, telemetry]);

  const resetToDefaults = useCallback(() => {
    setThresholds(DEFAULT_THRESHOLDS);
    setScenario('normal_steady');
    setIsPaused(false);
    setUpdateIntervalMs(1500);
  }, [setScenario]);

  // Alert generation evaluator: only triggers when readings cross configured thresholds
  const evaluateAlerts = useCallback((t: SensorTelemetry, thresh: PanelThresholds) => {
    const newAlerts: AlertEvent[] = [];
    const nowIso = t.timestamp;

    // Helper to avoid duplicate consecutive alerts of same type
    const hasActive = (type: AlertEvent['type']) => 
      alertsRef.current.some(a => a.type === type && a.status === 'active');

    // 1. Current / Overcurrent
    if (t.current >= thresh.current.max_critical && !hasActive('OVERCURRENT')) {
      newAlerts.push({
        id: `alt-cur-crit-${Date.now()}`,
        timestamp: nowIso,
        type: 'OVERCURRENT',
        severity: 'critical',
        affectedComponent: 'Main Incomer MCCB / Monitored Feeder',
        componentId: 'mccb_main',
        measuredValue: `${t.current.toFixed(2)} A`,
        thresholdValue: `Critical: ≥ ${thresh.current.max_critical} A (Rated: ${thresh.current.rated_breaker} A)`,
        explanation: 'Line current has exceeded critical operating limit. Danger of thermal trip or wire damage.',
        status: 'active',
      });
    } else if (t.current >= thresh.current.max_warning && !hasActive('OVERCURRENT')) {
      newAlerts.push({
        id: `alt-cur-warn-${Date.now()}`,
        timestamp: nowIso,
        type: 'OVERCURRENT',
        severity: 'warning',
        affectedComponent: 'Main Incomer MCCB',
        componentId: 'mccb_main',
        measuredValue: `${t.current.toFixed(2)} A`,
        thresholdValue: `Warning: ≥ ${thresh.current.max_warning} A`,
        explanation: 'Line current approaching maximum continuous operating capacity.',
        status: 'active',
      });
    }

    // 2. Hotspot Temperature (DS18B20)
    if (t.hotspot_temperature_c >= thresh.hotspot_temperature.critical && !hasActive('HIGH_TEMPERATURE')) {
      newAlerts.push({
        id: `alt-tmp-crit-${Date.now()}`,
        timestamp: nowIso,
        type: 'HIGH_TEMPERATURE',
        severity: 'critical',
        affectedComponent: 'Busbar & MCCB Incomer Terminal Lug',
        componentId: 'sensor_ds18b20',
        measuredValue: `${t.hotspot_temperature_c.toFixed(1)} °C`,
        thresholdValue: `Critical: ≥ ${thresh.hotspot_temperature.critical} °C`,
        explanation: 'Abnormal thermal runaway detected on terminal contact. High risk of insulation breakdown or fire.',
        status: 'active',
      });
    } else if (t.hotspot_temperature_c >= thresh.hotspot_temperature.warning && !hasActive('HIGH_TEMPERATURE')) {
      newAlerts.push({
        id: `alt-tmp-warn-${Date.now()}`,
        timestamp: nowIso,
        type: 'HIGH_TEMPERATURE',
        severity: 'warning',
        affectedComponent: 'Busbar Junction',
        componentId: 'busbar_system',
        measuredValue: `${t.hotspot_temperature_c.toFixed(1)} °C`,
        thresholdValue: `Warning: ≥ ${thresh.hotspot_temperature.warning} °C`,
        explanation: 'Lug hotspot temperature is elevated above normal convective baseline.',
        status: 'active',
      });
    }

    // 3. Voltage Sags / Surges
    if (t.voltage < thresh.voltage.min_critical && !hasActive('VOLTAGE_SAG')) {
      newAlerts.push({
        id: `alt-vsag-crit-${Date.now()}`,
        timestamp: nowIso,
        type: 'VOLTAGE_SAG',
        severity: 'critical',
        affectedComponent: 'Mains Incomer Supply',
        componentId: 'sensor_pzem',
        measuredValue: `${t.voltage.toFixed(1)} V`,
        thresholdValue: `Critical Sag: < ${thresh.voltage.min_critical} V`,
        explanation: 'Severe brownout condition detected. Induction motors may draw excessive current or stall.',
        status: 'active',
      });
    } else if (t.voltage > thresh.voltage.max_critical && !hasActive('VOLTAGE_SURGE')) {
      newAlerts.push({
        id: `alt-vsur-crit-${Date.now()}`,
        timestamp: nowIso,
        type: 'VOLTAGE_SURGE',
        severity: 'critical',
        affectedComponent: 'Mains Incomer Supply',
        componentId: 'sensor_pzem',
        measuredValue: `${t.voltage.toFixed(1)} V`,
        thresholdValue: `Critical Surge: > ${thresh.voltage.max_critical} V`,
        explanation: 'Mains overvoltage surge detected. Electronic components and power supplies at risk.',
        status: 'active',
      });
    }

    // 4. Power Factor
    if (t.power_factor <= thresh.power_factor.critical_low && !hasActive('LOW_POWER_FACTOR')) {
      newAlerts.push({
        id: `alt-pf-crit-${Date.now()}`,
        timestamp: nowIso,
        type: 'LOW_POWER_FACTOR',
        severity: 'warning',
        affectedComponent: 'Plant Load Profile (PZEM-004T)',
        componentId: 'sensor_pzem',
        measuredValue: `${t.power_factor.toFixed(2)}`,
        thresholdValue: `Low PF: ≤ ${thresh.power_factor.warning_low}`,
        explanation: 'Severe reactive power lag. Low power factor increases line losses and utility penalty tariff.',
        status: 'active',
      });
    }

    // 5. Vibration (MPU6050)
    if (t.vibration_rms_g && t.vibration_rms_g >= thresh.vibration.critical_rms && !hasActive('VIBRATION_ANOMALY')) {
      newAlerts.push({
        id: `alt-vib-crit-${Date.now()}`,
        timestamp: nowIso,
        type: 'VIBRATION_ANOMALY',
        severity: 'warning',
        affectedComponent: 'Cabinet Door & Mounting Chassis',
        componentId: 'sensor_mpu6050',
        measuredValue: `${t.vibration_rms_g.toFixed(2)} g`,
        thresholdValue: `Warning: ≥ ${thresh.vibration.warning_rms} g`,
        explanation: 'Elevated structural vibration recorded on panel chassis or door.',
        status: 'active',
      });
    }

    if (newAlerts.length > 0) {
      setAlerts(prev => [...newAlerts, ...prev].slice(0, 40));
    }
  }, []);

  // Main telemetry tick loop
  useEffect(() => {
    if (isPaused) return;

    const intervalId = setInterval(async () => {
      let nextTelemetry: SensorTelemetry;

      if (dataSource === 'esp32_live') {
        const live = await esp32Service.fetchLiveTelemetry();
        setEspStatus(esp32Service.getStatus());
        if (live) {
          nextTelemetry = live;
        } else {
          // If live ESP32 fails, fallback to simulation tick with clear disconnected notice
          nextTelemetry = engineRef.current.tick(updateIntervalMs / 1000, thresholds);
        }
      } else {
        nextTelemetry = engineRef.current.tick(updateIntervalMs / 1000, thresholds);
      }

      setTelemetry(nextTelemetry);

      // Keep rolling history (up to 60 data points)
      setHistory(prev => [...prev.slice(-59), nextTelemetry]);

      // Update Digital Twin components
      setComponents(prev => {
        const updated = updateComponentsWithTelemetry(prev, nextTelemetry);
        // Also update selectedComponent reference if it exists
        if (selectedComponent) {
          const freshSelected = updated.find(c => c.id === selectedComponent.id);
          if (freshSelected) setSelectedComponent(freshSelected);
        }
        return updated;
      });

      // Run threshold-based alert evaluation
      evaluateAlerts(nextTelemetry, thresholds);

    }, updateIntervalMs);

    return () => clearInterval(intervalId);
  }, [dataSource, isPaused, updateIntervalMs, thresholds, evaluateAlerts, selectedComponent]);

  return (
    <SensorContext.Provider
      value={{
        telemetry,
        history,
        components,
        selectedComponent,
        setSelectedComponent,
        dataSource,
        setDataSource,
        isPaused,
        setIsPaused,
        scenario,
        setScenario,
        updateIntervalMs,
        setUpdateIntervalMs,
        thresholds,
        updateThresholds,
        alerts,
        acknowledgeAlert,
        clearAlerts,
        espStatus,
        mlConfig,
        latestPrediction,
        predictionHistory,
        testMLConnection,
        setMLEndpointUrl,
        setMLEnabled,
        triggerManualMLInference,
        resetToDefaults,
      }}
    >
      {children}
    </SensorContext.Provider>
  );
};

export const useSensor = () => {
  const context = useContext(SensorContext);
  if (!context) {
    throw new Error('useSensor must be used within a SensorProvider');
  }
  return context;
};
