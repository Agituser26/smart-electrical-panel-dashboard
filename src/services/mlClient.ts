import { MLModelConfig, MLPredictionResult } from '../types/ml';
import { SensorTelemetry } from '../types/sensor';

export class MLClientService {
  private config: MLModelConfig = {
    status: 'not_connected',
    modelType: 'LSTM',
    endpointUrl: (import.meta as any).env?.VITE_ML_API_URL || 'http://localhost:8001/predict',
    pollingIntervalMs: 3000,
    enabled: false,
  };

  private predictionHistory: MLPredictionResult[] = [];
  private latestPrediction: MLPredictionResult | null = null;

  public getConfig(): MLModelConfig {
    return { ...this.config };
  }

  public setEndpointUrl(url: string) {
    this.config.endpointUrl = url;
  }

  public setEnabled(enabled: boolean) {
    this.config.enabled = enabled;
    if (!enabled) {
      this.config.status = 'not_connected';
    }
  }

  /**
   * Verifies connection to the FastAPI LSTM inference server (port 8001).
   */
  public async testConnection(): Promise<{ success: boolean; message: string }> {
    this.config.status = 'connecting';
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const response = await fetch(this.config.endpointUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          voltage_v: 230.0,
          current_a: 6.2,
          power_kw: 1.31,
          frequency_hz: 50.0,
          power_factor: 0.92,
          energy_kwh: 1284.5,
          hotspot_temp_c: 43.0,
          enclosure_temp_c: 31.0,
          humidity_pct: 49.0,
          pressure_hpa: 1013.25,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        this.config.status = 'connected';
        this.config.lastConnectedAt = new Date().toISOString();
        this.config.errorMessage = undefined;
        return { success: true, message: 'Connected to live PyTorch LSTM API (port 8001).' };
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (err: any) {
      this.config.status = 'not_connected';
      const msg =
        err.name === 'AbortError'
          ? 'Connection timed out (LSTM API not responding)'
          : `Cannot reach LSTM API at ${this.config.endpointUrl}. Ensure uvicorn is running on port 8001.`;
      this.config.errorMessage = msg;
      return { success: false, message: msg };
    }
  }

  /**
   * Sends 3-sensor telemetry (PZEM-004T, DS18B20, MS8607) to the live LSTM model.
   */
  public async predict(
    _recentHistory: SensorTelemetry[],
    currentTelemetry: SensorTelemetry
  ): Promise<MLPredictionResult | null> {
    if (!this.config.enabled || this.config.status !== 'connected') {
      return null;
    }

    try {
      const startTime = performance.now();
      const raw = currentTelemetry as any;

      const payload = {
        voltage_v: Number(raw.voltage ?? 230.0),
        current_a: Number(raw.current ?? 0.0),
        power_kw: Number(raw.power_w ? raw.power_w / 1000 : raw.power_kw ?? 0.0),
        frequency_hz: Number(raw.frequency_hz ?? raw.frequency ?? 50.0),
        power_factor: Number(raw.power_factor ?? 0.92),
        energy_kwh: Number(raw.energy_kwh ?? raw.energy ?? 1284.5),
        hotspot_temp_c: Number(raw.hotspot_temperature_c ?? raw.hotspot_temp_c ?? 35.0),
        enclosure_temp_c: Number(raw.environment_temperature_c ?? raw.enclosure_temperature_c ?? 30.0),
        humidity_pct: Number(raw.humidity_percent ?? raw.humidity_pct ?? 50.0),
        pressure_hpa: Number(raw.pressure_hpa ?? raw.pressure ?? 1013.25),
      };

      const response = await fetch(this.config.endpointUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Inference error: ${response.statusText}`);
      }

      const data = await response.json();
      const latency = Math.round(performance.now() - startTime);
      const rawCondition: string = data.predicted_condition || 'Normal';
      const isAnomaly = rawCondition !== 'Normal';
      const confidencePct = Number(data.confidence ?? 0);

      const conditionMap: Record<
        string,
        | 'Normal Operation'
        | 'Harmonic Distortion'
        | 'Thermal Overload Pattern'
        | 'Inductive Phase Lag'
        | 'Voltage Sag Sequence'
        | 'Unbalanced Load Profile'
      > = {
        Normal: 'Normal Operation',
        Overheating: 'Thermal Overload Pattern',
        Overload: 'Thermal Overload Pattern',
        Undervoltage: 'Voltage Sag Sequence',
        High_Humidity: 'Harmonic Distortion',
        Breaker_Trip: 'Unbalanced Load Profile',
      };

      const mappedCondition =
        conditionMap[rawCondition] || (isAnomaly ? 'Thermal Overload Pattern' : 'Normal Operation');

      const result: MLPredictionResult = {
        id: `pred-${Date.now()}`,
        timestamp: new Date().toISOString(),
        condition: mappedCondition,
        isAnomaly,
        anomalyScore: Number((confidencePct / 100).toFixed(3)),
        threshold: 0.75,
        inputSensorSnapshot: {
          voltage: payload.voltage_v,
          current: payload.current_a,
          power_w: payload.power_kw * 1000,
          hotspot_temp_c: payload.hotspot_temp_c,
          power_factor: payload.power_factor,
        },
        explanation: `LSTM detected "${rawCondition.replace('_', ' ')}" (${confidencePct.toFixed(1)}% confidence) using PZEM-004T, DS18B20 & MS8607 telemetry.`,
        inferenceLatencyMs: latency,
      };

      this.latestPrediction = result;
      this.predictionHistory.unshift(result);
      if (this.predictionHistory.length > 50) {
        this.predictionHistory.pop();
      }

      return result;
    } catch (err: any) {
      console.warn('LSTM ML prediction request failed:', err.message);
      this.config.status = 'error';
      this.config.errorMessage = err.message;
      return null;
    }
  }

  public getLatestPrediction(): MLPredictionResult | null {
    return this.latestPrediction;
  }

  public getPredictionHistory(): MLPredictionResult[] {
    return [...this.predictionHistory];
  }

  public clearHistory() {
    this.predictionHistory = [];
    this.latestPrediction = null;
  }
}

export const mlClient = new MLClientService();