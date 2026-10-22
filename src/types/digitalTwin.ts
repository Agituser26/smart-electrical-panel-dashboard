export type ComponentType = 
  | 'mccb'
  | 'mcb'
  | 'contactor'
  | 'busbar'
  | 'terminal_block'
  | 'sensor_pzem'
  | 'sensor_ds18b20'
  | 'sensor_ms8607'
  | 'sensor_mpu6050'
  | 'esp32_gateway'
  | 'enclosure_door';

export type ComponentHealth = 'normal' | 'warning' | 'critical' | 'offline';

export interface PanelComponent {
  id: string;
  name: string;
  type: ComponentType;
  category: 'Protection' | 'Switching' | 'Distribution' | 'Sensing & IoT' | 'Enclosure';
  status: ComponentHealth;
  rating: string;
  location: string;
  associatedSensors: string[];
  metrics: {
    label: string;
    value: string | number;
    unit?: string;
    status?: ComponentHealth;
  }[];
  temperature_c?: number;
  current_a?: number;
  lastMaintenance: string;
  inspectionNotes: string;
  position3D: [number, number, number]; // [x, y, z] for 3D camera focus or highlight
}
