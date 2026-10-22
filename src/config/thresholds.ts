/**
 * Configurable Demo Thresholds for Industrial Electrical Distribution Panel
 * 
 * IMPORTANT NOTE:
 * These demo thresholds are illustrative reference values designed for simulated 
 * demonstration and testing of alert workflows. They must be validated against 
 * actual component datasheet specifications (e.g. breaker thermal-magnetic trip curves,
 * busbar ampacity ratings, ambient de-rating factors) before deployment on live hardware.
 */

export interface PanelThresholds {
  voltage: {
    min_warning: number; // e.g. 207 V (-10% of 230V nominal)
    min_critical: number; // e.g. 195 V (-15%)
    max_warning: number; // e.g. 253 V (+10%)
    max_critical: number; // e.g. 265 V (+15%)
    nominal: number; // 230 V
    unit: string;
  };
  current: {
    max_warning: number; // 8.0 A (for our monitored branch/test bench)
    max_critical: number; // 10.0 A
    rated_breaker: number; // 16.0 A (MCB rating)
    unit: string;
  };
  hotspot_temperature: {
    warning: number; // 55.0 °C
    critical: number; // 70.0 °C
    unit: string;
  };
  environment_temperature: {
    warning: number; // 40.0 °C
    critical: number; // 50.0 °C
    unit: string;
  };
  humidity: {
    warning_high: number; // 75.0 %RH
    critical_high: number; // 85.0 %RH (condensation / dielectric breakdown risk)
    unit: string;
  };
  power_factor: {
    warning_low: number; // 0.85
    critical_low: number; // 0.75
  };
  frequency: {
    min_warning: number; // 49.0 Hz
    max_warning: number; // 51.0 Hz
    unit: string;
  };
  vibration: {
    warning_rms: number; // 1.2 g (vibration threshold for loose contact/fan)
    critical_rms: number; // 2.5 g
    unit: string;
  };
}

export const DEFAULT_THRESHOLDS: PanelThresholds = {
  voltage: {
    min_warning: 207.0,
    min_critical: 195.0,
    max_warning: 253.0,
    max_critical: 265.0,
    nominal: 230.0,
    unit: 'V',
  },
  current: {
    max_warning: 8.0,
    max_critical: 10.0,
    rated_breaker: 16.0,
    unit: 'A',
  },
  hotspot_temperature: {
    warning: 55.0,
    critical: 70.0,
    unit: '°C',
  },
  environment_temperature: {
    warning: 40.0,
    critical: 50.0,
    unit: '°C',
  },
  humidity: {
    warning_high: 75.0,
    critical_high: 85.0,
    unit: '%',
  },
  power_factor: {
    warning_low: 0.85,
    critical_low: 0.75,
  },
  frequency: {
    min_warning: 49.2,
    max_warning: 50.8,
    unit: 'Hz',
  },
  vibration: {
    warning_rms: 1.2,
    critical_rms: 2.5,
    unit: 'g',
  },
};
