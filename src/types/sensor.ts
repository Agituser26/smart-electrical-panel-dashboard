export interface SensorTelemetry {
  timestamp: string; // ISO-8601
  
  // Electrical metrics (PZEM-004T V4.0)
  voltage: number; // Volts (V), nominal ~230V AC
  current: number; // Amperes (A)
  power_w: number; // Active Power in Watts (W)
  energy_kwh: number; // Cumulative Energy in kWh
  frequency_hz: number; // Grid Frequency (Hz), nominal ~50.0 Hz
  power_factor: number; // Power factor (0.0 to 1.0)
  
  // Thermal metrics (DS18B20 digital temp probe)
  hotspot_temperature_c: number; // Busbar / Breaker terminal temperature (°C)
  
  // Environmental metrics (MS8607 sensor)
  environment_temperature_c: number; // Ambient panel enclosure temp (°C)
  humidity_percent: number; // Relative humidity (%RH)
  pressure_hpa: number; // Barometric pressure (hPa)
  
  // Optional Vibration metrics (MPU6050 6-DOF IMU)
  vibration_rms_g?: number; // RMS vibration acceleration in g
  vibration_frequency_hz?: number; // Dominant vibration frequency (Hz)
  
  // Metadata
  source: 'simulated' | 'esp32_live' | 'rest_api';
  status: 'normal' | 'warning' | 'critical';
}

export type SimulationScenario = 
  | 'normal_steady'
  | 'high_inductive_load'
  | 'overcurrent_surge'
  | 'busbar_thermal_overheating'
  | 'voltage_sag'
  | 'harmonic_imbalance';

export interface SimulationScenarioConfig {
  id: SimulationScenario;
  name: string;
  description: string;
  badgeColor: string;
}
