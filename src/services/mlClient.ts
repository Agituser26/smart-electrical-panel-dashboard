import { MLModelConfig, MLPredictionResult, MLPredictionInput } from '../types/ml';
import { SensorTelemetry } from '../types/sensor';

export class MLClientService {
  private config: MLModelConfig = {
    status: 'not_connected',
    modelType: 'LSTM',
    endpointUrl: (import.meta as any).env?.VITE_ML_API_URL || 'http://localhost:5000/predict',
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
   * Attempts connection to the Flask prediction API.
   * Expected Flask schema:
   * POST /predict
   * Body: { timesteps: 15, features: [...], data: [[...], ...] }
   * Response: { condition: string, isAnomaly: boolean, anomalyScore?: number, threshold?: number }
   */
  public async testConnection(): Promise<{ success: boolean; message: string }> {
    this.config.status = 'connecting';
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const response = await fetch(`${this.config.endpointUrl.replace(/\/predict\/?$/, '')}/health`, {
        method: 'GET',
        signal: controller.signal,
      }).catch(async () => {
        // Fallback to pinging the predict endpoint with dummy payload
        return await fetch(this.config.endpointUrl, {
          method: 'OPTIONS',
          signal: controller.signal,
        });
      });

      clearTimeout(timeoutId);

      if (response.ok || response.status === 200 || response.status === 204) {
        this.config.status = 'connected';
        this.config.lastConnectedAt = new Date().toISOString();
        this.config.errorMessage = undefined;
        return { success: true, message: 'Successfully connected to Flask ML backend API.' };
      } else {
        throw new Error(`HTTP status ${response.status}: ${response.statusText}`);
      }
    } catch (err: any) {
      this.config.status = 'not_connected';
      const msg = err.name === 'AbortError' 
        ? 'Connection timed out (Flask service not responding)' 
        : `Cannot reach Flask API at ${this.config.endpointUrl}. Ensure Flask server is running.`;
      this.config.errorMessage = msg;
      return { success: false, message: msg };
    }
  }

  /**
   * Request inference from the connected Flask API with recent sensor sequence
   */
  public async predict(
    recentHistory: SensorTelemetry[],
    currentTelemetry: SensorTelemetry
  ): Promise<MLPredictionResult | null> {
    if (!this.config.enabled || this.config.status !== 'connected') {
      // Model is not connected. Return null to keep interface faithful to prompt requirements.
      return null;
    }

    try {
      const startTime = performance.now();
      // Prepare sliding window tensor
      const windowData = recentHistory.slice(-15).map(t => [
        t.voltage,
        t.current,
        t.power_w,
        t.hotspot_temperature_c,
        t.power_factor
      ]);

      const payload: MLPredictionInput = {
        timesteps: windowData.length,
        features: ['voltage', 'current', 'power_w', 'hotspot_temp_c', 'power_factor'],
        data: windowData,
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

      const result: MLPredictionResult = {
        id: `pred-${Date.now()}`,
        timestamp: new Date().toISOString(),
        condition: data.condition || 'Normal Operation',
        isAnomaly: Boolean(data.isAnomaly),
        anomalyScore: data.anomalyScore,
        threshold: data.threshold,
        inputSensorSnapshot: {
          voltage: currentTelemetry.voltage,
          current: currentTelemetry.current,
          power_w: currentTelemetry.power_w,
          hotspot_temp_c: currentTelemetry.hotspot_temperature_c,
          power_factor: currentTelemetry.power_factor,
        },
        explanation: data.explanation || 'Sequence analyzed by live LSTM model.',
        inferenceLatencyMs: latency,
      };

      this.latestPrediction = result;
      this.predictionHistory.unshift(result);
      if (this.predictionHistory.length > 50) {
        this.predictionHistory.pop();
      }

      return result;
    } catch (err: any) {
      console.warn('Flask ML prediction request failed:', err.message);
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
