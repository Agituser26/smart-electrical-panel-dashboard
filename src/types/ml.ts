export type MLModelStatus = 'connected' | 'not_connected' | 'connecting' | 'error';

export interface MLPredictionInput {
  timesteps: number; // e.g. 15 time steps window
  features: string[]; // ['voltage', 'current', 'power_w', 'hotspot_temp_c', 'power_factor']
  data: number[][]; // [timesteps x features]
}

export interface MLPredictionResult {
  id: string;
  timestamp: string;
  condition: 'Normal Operation' | 'Harmonic Distortion' | 'Thermal Overload Pattern' | 'Inductive Phase Lag' | 'Voltage Sag Sequence' | 'Unbalanced Load Profile';
  isAnomaly: boolean;
  anomalyScore?: number; // reconstruction error / anomaly metric from LSTM
  threshold?: number;
  inputSensorSnapshot: {
    voltage: number;
    current: number;
    power_w: number;
    hotspot_temp_c: number;
    power_factor: number;
  };
  explanation: string;
  inferenceLatencyMs?: number;
}

export interface MLModelConfig {
  status: MLModelStatus;
  modelType: 'LSTM' | 'LSTM_Autoencoder' | 'Custom';
  endpointUrl: string; // e.g. http://localhost:5000/predict or Render URL
  pollingIntervalMs: number;
  enabled: boolean;
  lastConnectedAt?: string;
  errorMessage?: string;
}
