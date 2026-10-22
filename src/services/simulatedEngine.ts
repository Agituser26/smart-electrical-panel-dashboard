import { SensorTelemetry, SimulationScenario } from '../types/sensor';
import { PanelThresholds } from '../config/thresholds';

export class SimulatedEngine {
  private currentTelemetry: SensorTelemetry;
  private scenario: SimulationScenario = 'normal_steady';
  private cumulativeEnergy: number = 142.85; // starting kWh

  constructor() {
    this.currentTelemetry = {
      timestamp: new Date().toISOString(),
      voltage: 230.1,
      current: 4.25,
      power_w: 920.0,
      energy_kwh: this.cumulativeEnergy,
      frequency_hz: 50.02,
      power_factor: 0.94,
      hotspot_temperature_c: 36.8,
      environment_temperature_c: 28.5,
      humidity_percent: 54.0,
      pressure_hpa: 1012.3,
      vibration_rms_g: 0.18,
      vibration_frequency_hz: 60.0,
      source: 'simulated',
      status: 'normal',
    };
  }

  public setScenario(newScenario: SimulationScenario) {
    this.scenario = newScenario;
  }

  public getScenario(): SimulationScenario {
    return this.scenario;
  }

  public tick(deltaSeconds: number = 1.0, thresholds: PanelThresholds): SensorTelemetry {
    // Determine baseline targets based on scenario
    let targetV = 230.0;
    let targetI = 4.2;
    let targetPF = 0.94;
    let targetHotspot = 37.0;
    let targetAmbient = 28.5;
    let targetHumidity = 54.0;
    let targetPressure = 1012.0;
    let targetVibration = 0.18;

    switch (this.scenario) {
      case 'normal_steady':
        targetV = 230.0;
        targetI = 4.2;
        targetPF = 0.94;
        targetHotspot = 36.5;
        targetVibration = 0.18;
        break;

      case 'high_inductive_load':
        // Inductive load (motors/compressors without compensation capacitor)
        targetV = 227.0;
        targetI = 6.8;
        targetPF = 0.72; // Below warning threshold of 0.85
        targetHotspot = 44.0;
        targetVibration = 0.45;
        break;

      case 'overcurrent_surge':
        // Overload situation approaching or exceeding 9.5 A
        targetV = 224.5;
        targetI = 9.8; // Exceeds warning (8.0A) and nears critical (10.0A)
        targetPF = 0.91;
        targetHotspot = 58.0;
        targetVibration = 0.82;
        break;

      case 'busbar_thermal_overheating':
        // High contact resistance at breaker lug / busbar joint
        targetV = 228.0;
        targetI = 5.6; // Normal-ish current
        targetPF = 0.93;
        targetHotspot = 73.5; // High hotspot temp (>70°C critical)
        targetVibration = 0.25;
        break;

      case 'voltage_sag':
        // Grid brownout / line voltage drop
        targetV = 192.0; // Under min warning/critical (207V/195V)
        targetI = 4.8;
        targetPF = 0.89;
        targetHotspot = 39.0;
        targetVibration = 0.30;
        break;

      case 'harmonic_imbalance':
        // Harmonic noise, phase distortion, high mechanical resonance
        targetV = 233.0;
        targetI = 7.4;
        targetPF = 0.81;
        targetHotspot = 52.0;
        targetVibration = 1.65; // High vibration > 1.2g warning
        break;
    }

    // Smoothly step towards target values with realistic stochastic jitter
    const vJitter = (Math.random() - 0.5) * 0.8;
    const iJitter = (Math.random() - 0.5) * 0.15;
    const pfJitter = (Math.random() - 0.5) * 0.01;
    const fJitter = (Math.random() - 0.5) * 0.06;

    // Exponential smoothing for electrical values
    const alpha = Math.min(1.0, deltaSeconds * 0.4);
    const newV = Number((this.currentTelemetry.voltage * (1 - alpha) + targetV * alpha + vJitter).toFixed(1));
    const newI = Number(Math.max(0, this.currentTelemetry.current * (1 - alpha) + targetI * alpha + iJitter).toFixed(2));
    const newPF = Number(Math.min(1.0, Math.max(0.5, this.currentTelemetry.power_factor * (1 - alpha) + targetPF * alpha + pfJitter)).toFixed(2));
    
    // Coherent Active Power: P = V * I * PF (Watts)
    const newPowerW = Number((newV * newI * newPF).toFixed(1));

    // Energy accumulation: kWh += (Watts * seconds) / (3600 * 1000)
    const energyIncrement = (newPowerW * deltaSeconds) / (3600 * 1000);
    this.cumulativeEnergy += energyIncrement;
    const newEnergy = Number(this.cumulativeEnergy.toFixed(3));

    // Grid frequency (nominally 50 Hz)
    const baseFreq = this.scenario === 'harmonic_imbalance' ? 49.3 : 50.0;
    const newFreq = Number((baseFreq + fJitter).toFixed(2));

    // Thermal physics simulation:
    // Heat generates proportional to I^2 (Joule heating) + contact resistance.
    // Heat dissipates toward ambient temperature (Newton's law of cooling).
    const thermalAlpha = Math.min(1.0, deltaSeconds * 0.15);
    const heatJitter = (Math.random() - 0.5) * 0.2;
    const newHotspot = Number((this.currentTelemetry.hotspot_temperature_c * (1 - thermalAlpha) + targetHotspot * thermalAlpha + heatJitter).toFixed(1));
    
    // Environment ambient temp and humidity drift slowly
    const envAlpha = Math.min(1.0, deltaSeconds * 0.05);
    const newAmbient = Number((this.currentTelemetry.environment_temperature_c * (1 - envAlpha) + targetAmbient * envAlpha).toFixed(1));
    const newHumidity = Number((this.currentTelemetry.humidity_percent * (1 - envAlpha) + targetHumidity * envAlpha).toFixed(1));
    const newPressure = Number((targetPressure + (Math.random() - 0.5) * 0.4).toFixed(1));

    // Vibration
    const vibJitter = (Math.random() - 0.5) * 0.04;
    const newVibration = Number(Math.max(0.05, targetVibration + vibJitter).toFixed(2));

    // Evaluate overall health status based on thresholds
    let status: 'normal' | 'warning' | 'critical' = 'normal';

    if (
      newV < thresholds.voltage.min_critical ||
      newV > thresholds.voltage.max_critical ||
      newI >= thresholds.current.max_critical ||
      newHotspot >= thresholds.hotspot_temperature.critical ||
      newPF <= thresholds.power_factor.critical_low ||
      newVibration >= thresholds.vibration.critical_rms
    ) {
      status = 'critical';
    } else if (
      newV < thresholds.voltage.min_warning ||
      newV > thresholds.voltage.max_warning ||
      newI >= thresholds.current.max_warning ||
      newHotspot >= thresholds.hotspot_temperature.warning ||
      newPF <= thresholds.power_factor.warning_low ||
      newVibration >= thresholds.vibration.warning_rms ||
      newHumidity >= thresholds.humidity.warning_high
    ) {
      status = 'warning';
    }

    this.currentTelemetry = {
      timestamp: new Date().toISOString(),
      voltage: newV,
      current: newI,
      power_w: newPowerW,
      energy_kwh: newEnergy,
      frequency_hz: newFreq,
      power_factor: newPF,
      hotspot_temperature_c: newHotspot,
      environment_temperature_c: newAmbient,
      humidity_percent: newHumidity,
      pressure_hpa: newPressure,
      vibration_rms_g: newVibration,
      vibration_frequency_hz: 59.8 + (Math.random() - 0.5) * 0.8,
      source: 'simulated',
      status,
    };

    return this.currentTelemetry;
  }

  public getCurrentTelemetry(): SensorTelemetry {
    return { ...this.currentTelemetry };
  }
}
