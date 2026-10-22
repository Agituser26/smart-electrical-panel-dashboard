import React from 'react';
import { 
  LayoutDashboard, 
  Box, 
  Zap, 
  ThermometerSnowflake, 
  Bell, 
  BrainCircuit, 
  History, 
  Settings, 
  ChevronLeft, 
  ChevronRight
} from 'lucide-react';
import { useSensor } from '../../context/SensorContext';

export type DashboardTab = 
  | 'overview' 
  | 'digital_twin' 
  | 'electrical' 
  | 'thermal' 
  | 'alerts' 
  | 'ml' 
  | 'historical' 
  | 'settings';

interface SidebarProps {
  currentTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const { alerts, telemetry } = useSensor();
  const activeAlertsCount = alerts.filter(a => a.status === 'active').length;

  const menuItems = [
    { id: 'overview' as DashboardTab, label: 'Overview', icon: LayoutDashboard },
    { id: 'digital_twin' as DashboardTab, label: '3D Digital Twin', icon: Box },
    { id: 'electrical' as DashboardTab, label: 'Electrical Telemetry', icon: Zap },
    { id: 'thermal' as DashboardTab, label: 'Thermal & Climate', icon: ThermometerSnowflake },
    { id: 'alerts' as DashboardTab, label: 'Alerts & Events', icon: Bell, badge: activeAlertsCount },
    { id: 'ml' as DashboardTab, label: 'Machine Learning', icon: BrainCircuit },
    { id: 'historical' as DashboardTab, label: 'Historical Trends', icon: History },
    { id: 'settings' as DashboardTab, label: 'System & Thresholds', icon: Settings },
  ];

  const handleSelect = (tab: DashboardTab) => {
    onSelectTab(tab);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 bg-panel-900 border-r border-panel-750 flex flex-col justify-between transition-all duration-300 ease-in-out ${
          isCollapsed ? 'w-16' : 'w-64'
        } ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Navigation Items */}
        <div className="py-4 px-2.5 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group relative ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-950 to-panel-800 text-cyan-300 border border-cyan-500/40 shadow-glow-cyan'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-panel-800/80 border border-transparent'
                } ${isCollapsed ? 'justify-center' : 'justify-start'}`}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                  isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-slate-200'
                }`} />

                {!isCollapsed && (
                  <span className="truncate">{item.label}</span>
                )}

                {/* Badge for alerts */}
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className={`ml-auto font-mono text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-rose-600 text-white ${
                    isCollapsed ? 'absolute -top-1 -right-1' : ''
                  }`}>
                    {item.badge}
                  </span>
                )}

                {/* Active indicator bar */}
                {isActive && (
                  <div className="absolute left-0 top-2 bottom-2 w-1 bg-cyan-400 rounded-r" />
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Panel Status Widget */}
        <div className="p-3 border-t border-panel-750 bg-panel-950/40">
          {!isCollapsed ? (
            <div className="space-y-2">
              <div className="p-2.5 rounded-lg bg-panel-850 border border-panel-750">
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="text-slate-400 font-medium">Panel Health:</span>
                  <span className={`font-mono font-bold ${
                    telemetry.status === 'critical' ? 'text-rose-400' :
                    telemetry.status === 'warning' ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    {telemetry.status.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                  <span>ESP32: Wi-Fi RSSI -64dBm</span>
                </div>
              </div>

              {/* Collapse button */}
              <button
                onClick={onToggleCollapse}
                className="w-full hidden lg:flex items-center justify-center gap-2 p-1.5 text-xs text-slate-400 hover:text-slate-200 hover:bg-panel-800 rounded-lg transition"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Collapse Sidebar</span>
              </button>
            </div>
          ) : (
            <button
              onClick={onToggleCollapse}
              className="w-full hidden lg:flex items-center justify-center p-2 text-slate-400 hover:text-slate-200 hover:bg-panel-800 rounded-lg transition"
              title="Expand Sidebar"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>
    </>
  );
};
