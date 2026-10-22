import React, { useState, useEffect } from 'react';
import { SensorProvider } from './context/SensorContext';
import { Layout } from './components/layout/Layout';
import { DashboardTab } from './components/layout/Sidebar';
import { OverviewPage } from './pages/OverviewPage';
import { DigitalTwinPage } from './pages/DigitalTwinPage';
import { ElectricalMonitoringPage } from './pages/ElectricalMonitoringPage';
import { ThermalEnvironmentalPage } from './pages/ThermalEnvironmentalPage';
import { AlertsPage } from './pages/AlertsPage';
import { MachineLearningPage } from './pages/MachineLearningPage';
import { HistoricalDataPage } from './pages/HistoricalDataPage';
import { SettingsPage } from './pages/SettingsPage';

const VALID_TABS: DashboardTab[] = [
  'overview',
  'digital_twin',
  'electrical',
  'thermal',
  'alerts',
  'ml',
  'historical',
  'settings',
];

const getTabFromHash = (): DashboardTab => {
  if (typeof window === 'undefined') return 'overview';
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase() as DashboardTab;
  return VALID_TABS.includes(hash) ? hash : 'overview';
};

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<DashboardTab>(getTabFromHash);

  // Sync state when URL hash changes (e.g. browser back/forward buttons or direct deep links)
  useEffect(() => {
    const handleHashChange = () => {
      setCurrentTab(getTabFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleSelectTab = (tab: DashboardTab) => {
    setCurrentTab(tab);
    if (window.location.hash !== `#/${tab}`) {
      window.location.hash = `#/${tab}`;
    }
  };

  const renderActivePage = () => {
    switch (currentTab) {
      case 'overview':
        return <OverviewPage onNavigateTab={handleSelectTab} />;
      case 'digital_twin':
        return <DigitalTwinPage />;
      case 'electrical':
        return <ElectricalMonitoringPage />;
      case 'thermal':
        return <ThermalEnvironmentalPage />;
      case 'alerts':
        return <AlertsPage />;
      case 'ml':
        return <MachineLearningPage />;
      case 'historical':
        return <HistoricalDataPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <OverviewPage onNavigateTab={handleSelectTab} />;
    }
  };

  return (
    <SensorProvider>
      <Layout currentTab={currentTab} onSelectTab={handleSelectTab}>
        {renderActivePage()}
      </Layout>
    </SensorProvider>
  );
};

export default App;
