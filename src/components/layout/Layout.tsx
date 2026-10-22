import React, { useState } from 'react';
import { Header } from './Header';
import { Sidebar, DashboardTab } from './Sidebar';

interface LayoutProps {
  currentTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ currentTab, onSelectTab, children }) => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);

  return (
    <div className="min-h-screen bg-panel-950 text-slate-100 flex flex-col font-sans">
      {/* Top Header */}
      <Header 
        onToggleSidebar={() => setIsMobileOpen(!isMobileOpen)} 
        isSidebarOpen={isMobileOpen}
      />

      {/* Main Container with Sidebar + Content */}
      <div className="flex-1 flex">
        <Sidebar
          currentTab={currentTab}
          onSelectTab={onSelectTab}
          isCollapsed={isCollapsed}
          onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
          isMobileOpen={isMobileOpen}
          onCloseMobile={() => setIsMobileOpen(false)}
        />

        {/* Dynamic Main Page Content Area */}
        <main
          className={`flex-1 transition-all duration-300 ease-in-out p-4 md:p-6 lg:p-8 max-w-full overflow-x-hidden ${
            isCollapsed ? 'lg:ml-16' : 'lg:ml-64'
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  );
};
