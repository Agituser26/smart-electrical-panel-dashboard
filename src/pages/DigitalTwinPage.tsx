import React, { useState } from 'react';
import { useSensor } from '../context/SensorContext';
import { PanelCanvas } from '../components/three/PanelCanvas';
import { ComponentDetailModal } from '../components/three/ComponentDetailModal';
import { PanelComponent } from '../types/digitalTwin';
import { StatusBadge } from '../components/common/StatusBadge';
import { 
  Box, 
  Thermometer, 
  Search, 
  ArrowRight
} from 'lucide-react';

export const DigitalTwinPage: React.FC = () => {
  const { components, selectedComponent, setSelectedComponent } = useSensor();
  const [modalComponent, setModalComponent] = useState<PanelComponent | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = ['All', 'Protection', 'Switching', 'Distribution', 'Sensing & IoT'];

  const filteredComponents = components.filter(c => {
    const matchesCat = categoryFilter === 'All' || c.category === categoryFilter;
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.rating.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleSelectComponent = (comp: PanelComponent) => {
    setSelectedComponent(comp);
  };

  const handleInspectModal = (comp: PanelComponent) => {
    setSelectedComponent(comp);
    setModalComponent(comp);
  };

  return (
    <div className="space-y-6">
      {/* Header Info Banner */}
      <div className="bg-panel-900 border border-panel-750 rounded-2xl p-5 shadow-panel">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                <Box className="w-5 h-5 text-cyan-400" />
                3D Digital Twin Visualizer
              </h2>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                PROCEDURAL CAD MOCKUP
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Visual spatial twin synchronized in real time with telemetry from PZEM-004T, DS18B20, and MS8607 sensor points.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-slate-400 bg-panel-950 px-3 py-1.5 rounded-lg border border-panel-800">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span>Components Tracked: <strong className="text-slate-100">{components.length}</strong></span>
          </div>
        </div>
      </div>

      {/* Main 3D View & Component Inspector Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: 3D Interactive Canvas Workspace (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-3">
          <div className="h-[620px] rounded-2xl overflow-hidden border border-panel-750">
            <PanelCanvas
              onSelectComponent={(comp) => {
                setSelectedComponent(comp);
              }}
              selectedComponentId={selectedComponent?.id}
            />
          </div>

          {/* Sensor Positions Quick Reference Ribbon */}
          <div className="p-4 bg-panel-900 border border-panel-750 rounded-xl">
            <div className="text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider flex items-center gap-1.5">
              <Thermometer className="w-4 h-4 text-cyan-400" />
              Physical Sensor Placements on Panel
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div 
                onClick={() => {
                  const pzem = components.find(c => c.id === 'sensor_pzem');
                  if (pzem) setSelectedComponent(pzem);
                }}
                className="p-2.5 rounded-lg bg-panel-850 hover:bg-panel-800 border border-panel-750 cursor-pointer transition"
              >
                <div className="font-bold text-cyan-300">1. PZEM-004T Meter</div>
                <div className="text-slate-400 text-[11px] mt-0.5">Top-left DIN Rail • Measures Mains Line (V, I, P, PF, f)</div>
              </div>

              <div 
                onClick={() => {
                  const ds18 = components.find(c => c.id === 'sensor_ds18b20');
                  if (ds18) setSelectedComponent(ds18);
                }}
                className="p-2.5 rounded-lg bg-panel-850 hover:bg-panel-800 border border-panel-750 cursor-pointer transition"
              >
                <div className="font-bold text-rose-300">2. DS18B20 Thermal Probe</div>
                <div className="text-slate-400 text-[11px] mt-0.5">Coupled to Incomer MCCB Lug • Monitors contact overheating</div>
              </div>

              <div 
                onClick={() => {
                  const ms = components.find(c => c.id === 'sensor_ms8607');
                  if (ms) setSelectedComponent(ms);
                }}
                className="p-2.5 rounded-lg bg-panel-850 hover:bg-panel-800 border border-panel-750 cursor-pointer transition"
              >
                <div className="font-bold text-emerald-300">3. MS8607 PHT Module</div>
                <div className="text-slate-400 text-[11px] mt-0.5">Enclosure Ceiling • Ambient Temp, %RH & Pressure</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Component Browser & Selected Inspector (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Selected Component Quick Diagnostics Card */}
          {selectedComponent && (
            <div className="p-4 bg-panel-900 border border-cyan-500/40 rounded-xl shadow-glow-cyan space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400">
                    Selected Element
                  </span>
                  <h3 className="text-base font-bold text-slate-100">{selectedComponent.name}</h3>
                  <p className="text-xs text-slate-400 font-mono">{selectedComponent.rating}</p>
                </div>
                <StatusBadge status={selectedComponent.status} />
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                {selectedComponent.metrics.map((m, idx) => (
                  <div key={idx} className="p-2 rounded bg-panel-950 border border-panel-800">
                    <div className="text-[10px] text-slate-400">{m.label}</div>
                    <div className="text-sm font-mono font-bold text-slate-100">
                      {m.value} <span className="text-[10px] text-slate-400">{m.unit}</span>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => handleInspectModal(selectedComponent)}
                className="w-full py-2 px-3 text-xs font-bold text-cyan-300 bg-cyan-950/70 hover:bg-cyan-900/60 rounded-lg border border-cyan-700/50 transition flex items-center justify-center gap-1.5"
              >
                <span>Open Full Diagnostic Inspector</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Component Search & Category Filters */}
          <div className="p-4 bg-panel-900 border border-panel-750 rounded-xl space-y-3 flex-1 flex flex-col">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Digital Twin Assets ({filteredComponents.length})
              </h4>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search component, rating, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-panel-950 border border-panel-750 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium transition ${
                    categoryFilter === cat
                      ? 'bg-cyan-500 text-slate-950 font-bold'
                      : 'bg-panel-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Component Scrollable List */}
            <div className="space-y-1.5 overflow-y-auto max-h-[340px] pr-1 flex-1">
              {filteredComponents.map((comp) => {
                const isSelected = selectedComponent?.id === comp.id;

                return (
                  <div
                    key={comp.id}
                    onClick={() => handleSelectComponent(comp)}
                    className={`p-2.5 rounded-lg border text-xs cursor-pointer transition flex items-center justify-between ${
                      isSelected
                        ? 'bg-panel-800 border-cyan-500 text-slate-100 shadow-glow-cyan'
                        : 'bg-panel-850 hover:bg-panel-800/80 border-panel-750 text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-slate-200">{comp.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{comp.category} • {comp.rating}</div>
                    </div>
                    <StatusBadge status={comp.status} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Inspector */}
      <ComponentDetailModal
        component={modalComponent}
        onClose={() => setModalComponent(null)}
      />
    </div>
  );
};
