import React from 'react';
import { PanelComponent } from '../../types/digitalTwin';
import { X, ShieldAlert, CheckCircle2, AlertTriangle, Cpu, Wrench, Thermometer, Zap } from 'lucide-react';

interface ComponentDetailModalProps {
  component: PanelComponent | null;
  onClose: () => void;
}

export const ComponentDetailModal: React.FC<ComponentDetailModalProps> = ({ component, onClose }) => {
  if (!component) return null;

  const getStatusBadge = () => {
    switch (component.status) {
      case 'critical':
        return (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-950/80 text-rose-300 border border-rose-700/60 shadow-glow-rose">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>CRITICAL FAULT DETECTED</span>
          </div>
        );
      case 'warning':
        return (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-950/80 text-amber-300 border border-amber-700/60 shadow-glow-amber">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>ATTENTION / WARNING</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-700/60 shadow-glow-emerald">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>NORMAL OPERATING STATE</span>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="w-full max-w-xl bg-panel-900 border border-panel-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-panel-850 border-b border-panel-750 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-panel-750 text-cyan-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-100">{component.name}</h3>
              <p className="text-xs text-slate-400 font-mono">ID: {component.id} | {component.category}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-panel-750 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          {/* Status Bar */}
          <div className="flex items-center justify-between p-3.5 bg-panel-950/60 rounded-xl border border-panel-750">
            <span className="text-sm text-slate-300 font-medium">Component Health:</span>
            {getStatusBadge()}
          </div>

          {/* Specs Grid */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="p-3 bg-panel-950/40 rounded-lg border border-panel-800">
              <div className="text-xs text-slate-400">Physical Location</div>
              <div className="font-medium text-slate-200 mt-0.5">{component.location}</div>
            </div>
            <div className="p-3 bg-panel-950/40 rounded-lg border border-panel-800">
              <div className="text-xs text-slate-400">Hardware Rating</div>
              <div className="font-medium text-slate-200 mt-0.5">{component.rating}</div>
            </div>
          </div>

          {/* Live Associated Sensor Readings */}
          <div>
            <h4 className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" /> Live Bound Telemetry
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {component.metrics.map((m, idx) => (
                <div key={idx} className="p-3 bg-panel-850 rounded-lg border border-panel-750">
                  <div className="text-xs text-slate-400">{m.label}</div>
                  <div className="text-lg font-mono font-bold text-slate-100 mt-1">
                    {m.value} <span className="text-xs font-normal text-slate-400">{m.unit || ''}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Connected Sensors */}
          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Thermometer className="w-3.5 h-3.5" /> Associated Project Sensors
            </h4>
            <div className="flex flex-wrap gap-2">
              {component.associatedSensors.map((sensor, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded bg-panel-800 text-xs text-cyan-300 font-mono border border-cyan-800/40"
                >
                  {sensor}
                </span>
              ))}
            </div>
          </div>

          {/* Maintenance & Inspection Notes */}
          <div className="p-4 bg-panel-950/60 rounded-xl border border-panel-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-slate-400" /> Last Maintenance Inspection:
              </span>
              <span className="font-mono text-slate-300">{component.lastMaintenance}</span>
            </div>
            <div className="text-xs text-slate-300 leading-relaxed pt-1 border-t border-panel-800">
              <span className="text-slate-400 font-medium">Technician Notes: </span>
              {component.inspectionNotes}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-panel-850 border-t border-panel-750 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-200 bg-panel-750 hover:bg-panel-700 rounded-lg transition"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
