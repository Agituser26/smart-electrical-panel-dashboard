import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { SensorTelemetry } from '../../types/sensor';

interface ElectricalChartProps {
  data: SensorTelemetry[];
  height?: number;
}

export const ElectricalChart: React.FC<ElectricalChartProps> = ({ data, height = 260 }) => {
  const formattedData = data.map((item) => ({
    time: new Date(item.timestamp).toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' }),
    voltage: item.voltage,
    current: item.current,
    power_kw: Number((item.power_w / 1000).toFixed(2)),
  }));

  return (
    <div className="w-full bg-panel-900 border border-panel-750 rounded-xl p-4 shadow-panel">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-100">Electrical Waveform Telemetry</h3>
          <p className="text-[11px] text-slate-400 font-mono">PZEM-004T: AC Voltage (V) & Line Current (A)</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs text-cyan-400 font-mono">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" /> Voltage
          </span>
          <span className="flex items-center gap-1.5 text-xs text-amber-400 font-mono">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" /> Current
          </span>
        </div>
      </div>

      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={formattedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="voltageGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#00f0ff" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="currentGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis 
              dataKey="time" 
              stroke="#64748b" 
              fontSize={10} 
              tickLine={false}
              fontFamily="JetBrains Mono" 
            />
            <YAxis 
              yAxisId="left" 
              domain={[180, 260]} 
              stroke="#64748b" 
              fontSize={10} 
              tickLine={false}
              fontFamily="JetBrains Mono"
            />
            <YAxis 
              yAxisId="right" 
              orientation="right" 
              domain={[0, 14]} 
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
                boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
              }}
            />
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="voltage"
              name="Voltage (V)"
              stroke="#00f0ff"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#voltageGrad)"
              isAnimationActive={false}
            />
            <Area
              yAxisId="right"
              type="monotone"
              dataKey="current"
              name="Current (A)"
              stroke="#f59e0b"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#currentGrad)"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
