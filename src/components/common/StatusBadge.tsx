import React from 'react';
import { ComponentHealth } from '../../types/digitalTwin';

interface StatusBadgeProps {
  status: ComponentHealth | 'info';
  label?: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label, className = '' }) => {
  const getBadgeConfig = () => {
    switch (status) {
      case 'critical':
        return {
          bg: 'bg-rose-950/80 text-rose-300 border-rose-700/60 shadow-glow-rose',
          dot: 'bg-rose-400 animate-ping',
          text: label || 'CRITICAL',
        };
      case 'warning':
        return {
          bg: 'bg-amber-950/80 text-amber-300 border-amber-700/60 shadow-glow-amber',
          dot: 'bg-amber-400',
          text: label || 'WARNING',
        };
      case 'offline':
        return {
          bg: 'bg-slate-800 text-slate-400 border-slate-700',
          dot: 'bg-slate-500',
          text: label || 'OFFLINE',
        };
      case 'info':
        return {
          bg: 'bg-blue-950/80 text-blue-300 border-blue-700/60',
          dot: 'bg-blue-400',
          text: label || 'INFO',
        };
      default:
        return {
          bg: 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60 shadow-glow-emerald',
          dot: 'bg-emerald-400',
          text: label || 'NORMAL',
        };
    }
  };

  const config = getBadgeConfig();

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border font-mono tracking-wide ${config.bg} ${className}`}>
      <span className="relative flex h-2 w-2">
        <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${config.dot}`} />
        <span className={`relative inline-flex rounded-full h-2 w-2 ${config.dot.replace(' animate-ping', '')}`} />
      </span>
      {config.text}
    </span>
  );
};
