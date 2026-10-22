export type AlertSeverity = 'info' | 'warning' | 'critical';
export type AlertStatus = 'active' | 'acknowledged' | 'resolved';

export interface AlertEvent {
  id: string;
  timestamp: string; // ISO string
  type: 
    | 'OVERCURRENT'
    | 'HIGH_TEMPERATURE'
    | 'VOLTAGE_SAG'
    | 'VOLTAGE_SURGE'
    | 'LOW_POWER_FACTOR'
    | 'HIGH_HUMIDITY'
    | 'VIBRATION_ANOMALY'
    | 'ML_PATTERN_ANOMALY'
    | 'COMMUNICATION_LOSS';
  severity: AlertSeverity;
  affectedComponent: string;
  componentId: string;
  measuredValue: string;
  thresholdValue: string;
  explanation: string;
  status: AlertStatus;
  acknowledgedAt?: string;
  acknowledgedBy?: string;
}
