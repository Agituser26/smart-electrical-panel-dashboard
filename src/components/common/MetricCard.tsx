import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: LucideIcon;
  sensorTag?: string;
  status?: 'normal' | 'warning' | 'critical';
  trend?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
  subtext?: string;
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  unit,
  icon: Icon,
  sensorTag,
  status = 'normal',
  trend,
  trendDirection = 'neutral',
  subtext,
  className = '',
}) => {
  const getStatusStyles = () => {
    switch (status) {
      case 'critical':
        return {
          card: 'border-rose-600/60 shadow-glow-rose bg-gradient-to-br from-panel-800 to-rose-950/30',
          iconBg: 'bg-rose-500/20 text-rose-400 border border-rose-500/30',
          valueText: 'text-rose-400',
        };
      case 'warning':
        return {
          card: 'border-amber-500/50 shadow-glow-amber bg-gradient-to-br from-panel-800 to-amber-950/20',
          iconBg: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
          valueText: 'text-amber-300',
        };
      default:
        return {
          card: 'border-panel-750 hover:border-cyan-500/40 bg-panel-800',
          iconBg: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20',
          valueText: 'text-slate-100',
        };
    }
  };

  const styles = getStatusStyles();

  return (
    <div className={`p-4 rounded-xl border transition-all duration-200 shadow-panel flex flex-col justify-between ${styles.card} ${className}`}>
      {/* Top row: Sensor Tag & Icon */}
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{title}</span>
          {sensorTag && (
            <div className="mt-0.5">
              <span className="text-[10px] font-mono text-cyan-400/90 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-800/40">
                {sensorTag}
              </span>
            </div>
          )}
        </div>
        <div className={`p-2 rounded-lg ${styles.iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {/* Middle row: Large digital readout */}
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className={`text-2xl sm:text-3xl font-bold font-mono tracking-tight ${styles.valueText}`}>
          {value}
        </span>
        {unit && (
          <span className="text-sm font-medium text-slate-400 font-mono">
            {unit}
          </span>
        )}
      </div>

      {/* Bottom row: Trend or Subtext */}
      {(trend || subtext) && (
        <div className="mt-2 pt-2 border-t border-panel-750 flex items-center justify-between text-[11px] text-slate-400">
          <span>{subtext || 'Nominal Range'}</span>
          {trend && (
            <span className={`font-mono ${
              trendDirection === 'up' ? 'text-amber-400' :
              trendDirection === 'down' ? 'text-blue-400' : 'text-slate-400'
            }`}>
              {trend}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
