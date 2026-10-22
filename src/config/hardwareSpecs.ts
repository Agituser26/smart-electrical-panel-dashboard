export interface HardwareSpec {
  name: string;
  model: string;
  interfaceType: string;
  measuredParameters: string[];
  accuracyRange: string;
  samplingRate: string;
  roleInProject: string;
}

export const SENSOR_SPECS: Record<string, HardwareSpec> = {
  pzem004t: {
    name: 'Multi-Function AC Power Meter',
    model: 'PZEM-004T V4.0 (with Split-Core CT)',
    interfaceType: 'UART (TTL Serial, Modbus-RTU protocol)',
    measuredParameters: [
      'AC Voltage (80 ~ 260 VAC)',
      'AC Current (0 ~ 100 A with CT)',
      'Active Power (0 ~ 23 kW)',
      'Active Energy (0 ~ 9999 kWh)',
      'Frequency (45 ~ 65 Hz)',
      'Power Factor (0.00 ~ 1.00 PF)',
    ],
    accuracyRange: 'Class 1.0 (Voltage/Current ±0.5%, Power ±1.0%)',
    samplingRate: '1.0 Hz (1 update/sec)',
    roleInProject: 'Primary electrical condition monitor measuring the incoming mains supply line to the distribution panel.',
  },
  ds18b20: {
    name: 'Digital Thermal Hotspot Probe',
    model: 'Dallas/Maxim DS18B20 (Waterproof Stainless Steel Capsule)',
    interfaceType: '1-Wire Digital Bus (single GPIO pin with 4.7kΩ pullup)',
    measuredParameters: ['Hotspot / Busbar Contact Temperature (-55°C to +125°C)'],
    accuracyRange: '±0.5°C accuracy from -10°C to +85°C (12-bit resolution: 0.0625°C)',
    samplingRate: '750 ms conversion time (12-bit mode)',
    roleInProject: 'Directly affixed to the main circuit breaker terminal and copper busbar junction to detect resistive hotspot heating before catastrophic thermal failure.',
  },
  ms8607: {
    name: 'PHT Environmental Combo Sensor',
    model: 'TE Connectivity MS8607-02BA01',
    interfaceType: 'I2C Serial Interface (Addresses: 0x76 for P&T, 0x40 for RH)',
    measuredParameters: [
      'Barometric Pressure (10 to 2000 mbar)',
      'Ambient Temperature (-40°C to +85°C)',
      'Relative Humidity (0% to 100% RH)',
    ],
    accuracyRange: 'Pressure: ±2 mbar, Temp: ±1°C, Humidity: ±3% RH',
    samplingRate: 'Programmable (default 2 Hz)',
    roleInProject: 'Enclosure ambient climate monitoring to detect condensation risks, overheating, and enclosure seal integrity.',
  },
  mpu6050: {
    name: '6-DOF Motion Tracking Sensor (Optional)',
    model: 'InvenSense MPU-6050',
    interfaceType: 'I2C Serial (Address 0x68)',
    measuredParameters: [
      '3-Axis Accelerometer (±2g, ±4g, ±8g, ±16g)',
      '3-Axis Gyroscope (±250 to ±2000 °/sec)',
      'Enclosure Vibration RMS (g)',
    ],
    accuracyRange: '16-bit ADC per axis',
    samplingRate: '50 Hz - 200 Hz internal DMP',
    roleInProject: 'Cabinet door structural vibration monitor. (Note: Treated as auxiliary indicator of cooling fan vibration or door opening, not a direct electrical fault sensor).',
  },
  esp32: {
    name: 'Industrial Edge IoT Microcontroller Gateway',
    model: 'ESP32-WROOM-32 (Dual-Core Tensilica Xtensa 32-bit LX6 @ 240MHz)',
    interfaceType: 'Wi-Fi 802.11 b/g/n (2.4GHz) / BLE 4.2 / Hardware UART, I2C, SPI',
    measuredParameters: ['Sensor data aggregation, timestamping, local validation, and JSON payload telemetry'],
    accuracyRange: 'Hardware watchdog timer, low-latency FreeRTOS multitasking',
    samplingRate: 'Transmits MQTT / HTTP REST payloads at 1s - 5s configurable intervals',
    roleInProject: 'Collects measurements from PZEM-004T (UART), DS18B20 (1-Wire), MS8607 (I2C), and MPU6050 (I2C) and streams telemetry over Wi-Fi to the Digital Twin dashboard and ML service.',
  },
  lstm: {
    name: 'Deep Learning Sequence Anomaly Detector',
    model: 'Stacked LSTM / LSTM Autoencoder',
    interfaceType: 'Python Flask REST API (`POST /predict`)',
    measuredParameters: [
      'Time-series window tensor: [BatchSize, 15 TimeSteps, 5 Features]',
      'Reconstruction Error Loss / Classification Anomaly Probabilities',
    ],
    accuracyRange: 'Trained on historical load curves to recognize abnormal transient deviations',
    samplingRate: 'Sliding window evaluation on demand or every 3 seconds',
    roleInProject: 'Identifies non-linear temporal anomalies such as loose contact arcing signatures, impending motor seizure overload, or harmonic distortion that static thresholds miss.',
  },
};
