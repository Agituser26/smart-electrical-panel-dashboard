import { PanelComponent } from '../types/digitalTwin';
import { SensorTelemetry } from '../types/sensor';

export const INITIAL_COMPONENTS: PanelComponent[] = [
  {
    id: 'mccb_main',
    name: 'Main Incomer MCCB',
    type: 'mccb',
    category: 'Protection',
    status: 'normal',
    rating: '3P, 63A, 25kA Icu @ 415V, Thermal-Magnetic Trip',
    location: 'Enclosure Tier 1 (Top Center)',
    associatedSensors: ['PZEM-004T (V, I, P, PF, f, kWh)', 'DS18B20 Probe #1 (Terminal Hotspot)'],
    metrics: [
      { label: 'Phase Voltage', value: '230.1', unit: 'V' },
      { label: 'Line Current', value: '4.25', unit: 'A' },
      { label: 'Lug Temperature', value: '36.8', unit: '°C' },
    ],
    temperature_c: 36.8,
    current_a: 4.25,
    lastMaintenance: '2026-08-15',
    inspectionNotes: 'Contacts clean, torque verified to 4.5 Nm, no mechanical pitting or discoloration.',
    position3D: [0, 1.2, 0.1],
  },
  {
    id: 'busbar_system',
    name: 'Primary Copper Busbars',
    type: 'busbar',
    category: 'Distribution',
    status: 'normal',
    rating: 'Cu 25x5mm, 200A Ampacity, Flame-Retardant Insulator Base',
    location: 'Rear Backplate Tier 1 & 2',
    associatedSensors: ['DS18B20 Probe #2 (Busbar Junction Temp)'],
    metrics: [
      { label: 'Busbar Temp', value: '37.2', unit: '°C' },
      { label: 'Continuous Ampacity', value: '200', unit: 'A' },
    ],
    temperature_c: 37.2,
    lastMaintenance: '2026-08-15',
    inspectionNotes: 'Tin plating intact, heat shrink sleeves color-coded (Red, Yellow, Blue, Black, Green/Yellow).',
    position3D: [0, 2.0, -0.3],
  },
  {
    id: 'mcb_branch_1',
    name: 'MCB Branch 1: HVAC System',
    type: 'mcb',
    category: 'Protection',
    status: 'normal',
    rating: '1P+N, 16A Type C, 10kA, 230V',
    location: 'DIN Rail 2 (Left)',
    associatedSensors: ['Sub-circuit derived from PZEM telemetry'],
    metrics: [
      { label: 'Estimated Load', value: '1.6', unit: 'A' },
      { label: 'State', value: 'CLOSED (ON)' },
    ],
    current_a: 1.6,
    lastMaintenance: '2026-09-02',
    inspectionNotes: 'Operating normally. HVAC compressor startup transient monitored.',
    position3D: [-1.2, 0.1, 0.1],
  },
  {
    id: 'mcb_branch_2',
    name: 'MCB Branch 2: Industrial Lighting',
    type: 'mcb',
    category: 'Protection',
    status: 'normal',
    rating: '1P+N, 10A Type B, 10kA, 230V',
    location: 'DIN Rail 2 (Center-Left)',
    associatedSensors: ['Sub-circuit derived from PZEM telemetry'],
    metrics: [
      { label: 'Estimated Load', value: '0.8', unit: 'A' },
      { label: 'State', value: 'CLOSED (ON)' },
    ],
    current_a: 0.8,
    lastMaintenance: '2026-09-02',
    inspectionNotes: 'LED driver arrays energized. High power factor observed.',
    position3D: [-0.6, 0.1, 0.1],
  },
  {
    id: 'mcb_branch_3',
    name: 'MCB Branch 3: Motor Feeder',
    type: 'mcb',
    category: 'Protection',
    status: 'normal',
    rating: '3P, 20A Type D, 10kA, 415V',
    location: 'DIN Rail 2 (Center-Right)',
    associatedSensors: ['PZEM-004T Reactive telemetry'],
    metrics: [
      { label: 'Estimated Load', value: '1.4', unit: 'A' },
      { label: 'State', value: 'CLOSED (ON)' },
    ],
    current_a: 1.4,
    lastMaintenance: '2026-07-20',
    inspectionNotes: 'Motor starter interlock operational.',
    position3D: [0.0, 0.1, 0.1],
  },
  {
    id: 'mcb_branch_4',
    name: 'MCB Branch 4: Control & Instrumentation',
    type: 'mcb',
    category: 'Protection',
    status: 'normal',
    rating: '1P+N, 6A Type C, 6kA, 230V',
    location: 'DIN Rail 2 (Right)',
    associatedSensors: ['ESP32 5V SMPS Feeder'],
    metrics: [
      { label: 'Estimated Load', value: '0.45', unit: 'A' },
      { label: 'State', value: 'CLOSED (ON)' },
    ],
    current_a: 0.45,
    lastMaintenance: '2026-09-10',
    inspectionNotes: 'Supplies regulated power supply for ESP32 and sensor modules.',
    position3D: [0.6, 0.1, 0.1],
  },
  {
    id: 'contactor_main',
    name: 'Safety Interlock Magnetic Contactor',
    type: 'contactor',
    category: 'Switching',
    status: 'normal',
    rating: '3P, 40A AC-3 Rating, 230VAC Coil',
    location: 'DIN Rail 3 (Bottom Center)',
    associatedSensors: ['ESP32 Relay Trigger Line'],
    metrics: [
      { label: 'Coil Status', value: 'ENERGIZED' },
      { label: 'Auxiliary Contact', value: 'HEALTHY' },
    ],
    lastMaintenance: '2026-08-15',
    inspectionNotes: 'Coil resistance checked (120Ω), mechanical armature freely moving without hum.',
    position3D: [1.2, 0.1, 0.1],
  },
  {
    id: 'sensor_pzem',
    name: 'PZEM-004T V4.0 Power Telemetry Unit',
    type: 'sensor_pzem',
    category: 'Sensing & IoT',
    status: 'normal',
    rating: '100A External Split-Core CT, Optoisolated TTL UART',
    location: 'DIN Rail Mount Sub-Enclosure (Upper Left)',
    associatedSensors: ['UART2 GPIO16(RX)/GPIO17(TX) -> ESP32'],
    metrics: [
      { label: 'Sampling Rate', value: '1.0', unit: 'Hz' },
      { label: 'Baud Rate', value: '9600', unit: 'bps' },
      { label: 'Protocol', value: 'Modbus-RTU' },
    ],
    lastMaintenance: '2026-09-20',
    inspectionNotes: 'CT core closed firmly around incomer line wire, burden resistor calibrated.',
    position3D: [-1.4, 1.2, 0.1],
  },
  {
    id: 'sensor_ds18b20',
    name: 'DS18B20 Digital Thermal Hotspot Probe',
    type: 'sensor_ds18b20',
    category: 'Sensing & IoT',
    status: 'normal',
    rating: '12-bit Resolution (0.0625°C), Stainless Steel Probe Capsule',
    location: 'Thermally coupled to MCCB Phase-L Incomer Lug',
    associatedSensors: ['1-Wire Bus GPIO4 -> ESP32'],
    metrics: [
      { label: 'Hotspot Temp', value: '36.8', unit: '°C' },
      { label: 'Resolution', value: '12-bit' },
      { label: 'Bus Latency', value: '750', unit: 'ms' },
    ],
    temperature_c: 36.8,
    lastMaintenance: '2026-09-20',
    inspectionNotes: 'Thermal grease (silicone paste) applied for maximum heat conduction.',
    position3D: [0.0, 1.5, 0.25],
  },
  {
    id: 'sensor_ms8607',
    name: 'MS8607 Environmental PHT Sensor',
    type: 'sensor_ms8607',
    category: 'Sensing & IoT',
    status: 'normal',
    rating: 'I2C Micro-sensor: Barometric, RH% and Enclosure Temp',
    location: 'Internal Enclosure Ceiling Bracket (Airflow Zone)',
    associatedSensors: ['I2C SDA GPIO21 / SCL GPIO22 -> ESP32'],
    metrics: [
      { label: 'Ambient Temp', value: '28.5', unit: '°C' },
      { label: 'Relative Humidity', value: '54.0', unit: '%' },
      { label: 'Pressure', value: '1012.3', unit: 'hPa' },
    ],
    temperature_c: 28.5,
    lastMaintenance: '2026-09-20',
    inspectionNotes: 'Venting holes unobstructed, membrane filter free of industrial dust.',
    position3D: [1.3, 1.8, 0.1],
  },
  {
    id: 'sensor_mpu6050',
    name: 'MPU6050 6-DOF Vibration Sensor (Auxiliary)',
    type: 'sensor_mpu6050',
    category: 'Sensing & IoT',
    status: 'normal',
    rating: '±2g / 16-bit 3-axis Accel + Gyro',
    location: 'Enclosure Front Hinged Door Center Flange',
    associatedSensors: ['I2C Bus Address 0x68 -> ESP32'],
    metrics: [
      { label: 'RMS Vibration', value: '0.18', unit: 'g' },
      { label: 'Dominant Freq', value: '60.0', unit: 'Hz' },
    ],
    lastMaintenance: '2026-09-20',
    inspectionNotes: 'Auxiliary mechanical vibration sensor. Monitors cooling fan resonance or door opening.',
    position3D: [0.0, 0.0, 0.65],
  },
  {
    id: 'esp32_gateway',
    name: 'ESP32 IoT Edge Controller Gateway',
    type: 'esp32_gateway',
    category: 'Sensing & IoT',
    status: 'normal',
    rating: 'Dual-core 240MHz, 2.4GHz Wi-Fi + FreeRTOS telemetry daemon',
    location: 'DIN Rail 1 (Top Right)',
    associatedSensors: ['UART, 1-Wire, I2C, SPI Bus Master'],
    metrics: [
      { label: 'Wi-Fi RSSI', value: '-64', unit: 'dBm' },
      { label: 'Free Heap', value: '184', unit: 'KB' },
      { label: 'Uptime', value: '99.98', unit: '%' },
    ],
    lastMaintenance: '2026-09-20',
    inspectionNotes: 'Firmware v1.2.0 flashing verified, watchdog timer active, MQTT buffer healthy.',
    position3D: [1.4, 1.2, 0.1],
  },
];

/**
 * Dynamically binds current telemetry values to the panel components
 */
export function updateComponentsWithTelemetry(
  components: PanelComponent[],
  telemetry: SensorTelemetry
): PanelComponent[] {
  return components.map(comp => {
    let status = comp.status;
    let temp = comp.temperature_c;
    let current = comp.current_a;
    let metrics = [...comp.metrics];

    if (comp.id === 'mccb_main') {
      temp = telemetry.hotspot_temperature_c;
      current = telemetry.current;
      status = telemetry.hotspot_temperature_c > 70 || telemetry.current > 10.0 ? 'critical' 
             : telemetry.hotspot_temperature_c > 55 || telemetry.current > 8.0 ? 'warning' 
             : 'normal';
      metrics = [
        { label: 'Phase Voltage', value: telemetry.voltage.toFixed(1), unit: 'V' },
        { label: 'Line Current', value: telemetry.current.toFixed(2), unit: 'A' },
        { label: 'Lug Temperature', value: telemetry.hotspot_temperature_c.toFixed(1), unit: '°C', status },
        { label: 'Active Power', value: (telemetry.power_w / 1000).toFixed(2), unit: 'kW' },
      ];
    } else if (comp.id === 'busbar_system') {
      temp = Number((telemetry.hotspot_temperature_c * 0.95).toFixed(1));
      status = telemetry.hotspot_temperature_c > 65 ? 'critical' 
             : telemetry.hotspot_temperature_c > 52 ? 'warning' 
             : 'normal';
      metrics = [
        { label: 'Busbar Temp', value: temp.toFixed(1), unit: '°C', status },
        { label: 'Continuous Ampacity', value: '200', unit: 'A' },
      ];
    } else if (comp.id === 'sensor_ds18b20') {
      temp = telemetry.hotspot_temperature_c;
      status = telemetry.hotspot_temperature_c > 70 ? 'critical' 
             : telemetry.hotspot_temperature_c > 55 ? 'warning' 
             : 'normal';
      metrics = [
        { label: 'Hotspot Temp', value: telemetry.hotspot_temperature_c.toFixed(1), unit: '°C', status },
        { label: 'Resolution', value: '12-bit (0.0625°C)' },
      ];
    } else if (comp.id === 'sensor_ms8607') {
      temp = telemetry.environment_temperature_c;
      status = telemetry.environment_temperature_c > 50 || telemetry.humidity_percent > 85 ? 'critical'
             : telemetry.environment_temperature_c > 40 || telemetry.humidity_percent > 75 ? 'warning'
             : 'normal';
      metrics = [
        { label: 'Ambient Temp', value: telemetry.environment_temperature_c.toFixed(1), unit: '°C' },
        { label: 'Humidity', value: telemetry.humidity_percent.toFixed(1), unit: '%', status },
        { label: 'Pressure', value: telemetry.pressure_hpa.toFixed(1), unit: 'hPa' },
      ];
    } else if (comp.id === 'sensor_pzem') {
      status = telemetry.status;
      metrics = [
        { label: 'Voltage', value: telemetry.voltage.toFixed(1), unit: 'V' },
        { label: 'Current', value: telemetry.current.toFixed(2), unit: 'A' },
        { label: 'Active Power', value: telemetry.power_w.toFixed(0), unit: 'W' },
        { label: 'Power Factor', value: telemetry.power_factor.toFixed(2), unit: '' },
      ];
    } else if (comp.id === 'sensor_mpu6050' && telemetry.vibration_rms_g !== undefined) {
      status = telemetry.vibration_rms_g > 2.5 ? 'critical'
             : telemetry.vibration_rms_g > 1.2 ? 'warning'
             : 'normal';
      metrics = [
        { label: 'RMS Vibration', value: telemetry.vibration_rms_g.toFixed(2), unit: 'g', status },
        { label: 'Dominant Freq', value: (telemetry.vibration_frequency_hz || 60).toFixed(1), unit: 'Hz' },
      ];
    }

    return {
      ...comp,
      status,
      temperature_c: temp,
      current_a: current,
      metrics,
    };
  });
}
