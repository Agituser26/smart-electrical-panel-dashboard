import { SensorTelemetry } from '../types/sensor';

export interface ESP32Status {
  connected: boolean;
  ipAddress: string;
  rssi_dbm: number;
  firmwareVersion: string;
  lastPingTime: string | null;
  packetsReceived: number;
  packetsDropped: number;
}

export class ESP32Service {
  private espStatus: ESP32Status = {
    connected: false,
    ipAddress: '192.168.4.1',
    rssi_dbm: -64,
    firmwareVersion: 'ESP32-DT-v1.2.0',
    lastPingTime: null,
    packetsReceived: 0,
    packetsDropped: 0,
  };

  private baseUrl: string = (import.meta as any).env?.VITE_ESP32_API_URL || 'http://192.168.4.1/telemetry';

  public getStatus(): ESP32Status {
    return { ...this.espStatus };
  }

  public setBaseUrl(url: string) {
    this.baseUrl = url;
  }

  public getBaseUrl(): string {
    return this.baseUrl;
  }

  /**
   * Fetches real sensor telemetry from physical ESP32 Wi-Fi HTTP endpoint
   */
  public async fetchLiveTelemetry(): Promise<SensorTelemetry | null> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);

      const res = await fetch(this.baseUrl, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        throw new Error(`ESP32 returned HTTP ${res.status}`);
      }

      const raw = await res.json();
      this.espStatus.connected = true;
      this.espStatus.lastPingTime = new Date().toISOString();
      this.espStatus.packetsReceived += 1;

      // Normalise data to SensorTelemetry structure
      return {
        timestamp: raw.timestamp || new Date().toISOString(),
        voltage: Number(raw.voltage) || 0,
        current: Number(raw.current) || 0,
        power_w: Number(raw.power_w) || 0,
        energy_kwh: Number(raw.energy_kwh) || 0,
        frequency_hz: Number(raw.frequency_hz) || 50,
        power_factor: Number(raw.power_factor) || 1.0,
        hotspot_temperature_c: Number(raw.hotspot_temperature_c) || 25,
        environment_temperature_c: Number(raw.environment_temperature_c) || 25,
        humidity_percent: Number(raw.humidity_percent) || 50,
        pressure_hpa: Number(raw.pressure_hpa) || 1013,
        vibration_rms_g: raw.vibration_rms_g !== undefined ? Number(raw.vibration_rms_g) : undefined,
        vibration_frequency_hz: raw.vibration_frequency_hz !== undefined ? Number(raw.vibration_frequency_hz) : undefined,
        source: 'esp32_live',
        status: raw.status || 'normal',
      };
    } catch (err) {
      this.espStatus.connected = false;
      this.espStatus.packetsDropped += 1;
      return null;
    }
  }
}

export const esp32Service = new ESP32Service();
