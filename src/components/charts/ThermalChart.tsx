import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { SensorTelemetry } from '../../types/sensor';
import { PanelThresholds } from '../../config/thresholds';

interface ThermalChartProps {
  data: SensorTelemetry[];
  thresholds: PanelThresholds;
  height?: number;
}

export const ThermalChart: React.FC<ThermalChartProps> = ({ data, thresholds, height = 260 }) => {
  const formattedData = data.map((item) => ({
    time: new Date(item.timestamp).toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' }),
    hotspot: item.hotspot_temperature_c,
    ambient: item.environment_temperature_c,
    humidity: item.humidity_percent,
  }));

  return (
    <div className="w-full bg-panel-900 border border-panel-750 rounded-xl p-4 shadow-panel">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-100">Thermal Dynamics & Hotspot Rise</h3>
          <p className="text-[11px] text-slate-400 font-mono">DS18B20 (Lug Hotspot) vs MS8607 (Enclosure Ambient)</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-xs text-rose-400 font-mono">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /> Hotspot (°C)
          </span>
          <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Ambient (°C)
          </span>
        </div>
      </div>

      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={formattedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis 
              dataKey="time" 
              stroke="#64748b" 
              fontSize={10} 
              tickLine={false}
              fontFamily="JetBrains Mono" 
            />
            <YAxis 
              domain={[20, 85]} 
              stroke="#64748b" 
              fontSize={10} 
              tickLine={false}
              fontFamily="JetBrains Mono"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0b1324',
                borderColor: '#1e293b',
                borderRadius: '0.5rem',
                fontSize: '12px',
                fontFamily: 'JetBrains Mono',
              }}
            />
            {/* Warning Threshold Line */}
            <ReferenceLine 
              y={thresholds.hotspot_temperature.warning} 
              stroke="#f59e0b" 
              strokeDasharray="4 4" 
              label={{ value: `Warn (${thresholds.hotspot_temperature.warning}°C)`, fill: '#f59e0b', fontSize: 10, position: 'insideTopLeft' }} 
            />
            {/* Critical Threshold Line */}
            <ReferenceLine 
              y={thresholds.hotspot_temperature.critical} 
              stroke="#ef4444" 
              strokeDasharray="4 4" 
              label={{ value: `Crit (${thresholds.hotspot_temperature.critical}°C)`, fill: '#ef4444', fontSize: 10, position: 'insideTopLeft' }} 
            />

            <Line
              type="monotone"
              dataKey="hotspot"
              name="Lug Hotspot (°C)"
              stroke="#ef4444"
              strokeWidth={2.5}
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="ambient"
              name="Ambient Temp (°C)"
              stroke="#10b981"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
