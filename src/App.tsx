import { useState, useEffect } from 'react';
import { AppShell } from '@mantine/core';
import { useViewportSize } from '@mantine/hooks';
import { Header } from './components/Layout/Header';
import { Sidebar } from './components/Layout/Sidebar';
import { TaskList } from './components/Task/TaskList';
import { ActivityPanel } from './components/Activity/ActivityPanel';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useTheme } from './hooks/useTheme';
import { useAppStore } from './store';

function App() {
  const { sidebarOpen, toggleSidebar } = useAppStore();
  const [activityPanelOpen, setActivityPanelOpen] = useState(false);
  const { width } = useViewportSize();
  
  // Initialize keyboard shortcuts and theme
  useKeyboardShortcuts();
  useTheme();

  // Responsive breakpoints
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;

  // Auto-close sidebar on mobile when opening activity panel
  useEffect(() => {
    if (isMobile && activityPanelOpen && sidebarOpen) {
      toggleSidebar();
    }
  }, [isMobile, activityPanelOpen, sidebarOpen, toggleSidebar]);

  // Determine sidebar behavior based on screen size
  const sidebarConfig = {
    width: sidebarOpen ? (isMobile ? '100%' : isTablet ? 240 : 280) : (isMobile ? 0 : 60),
    breakpoint: 'sm' as const,
    collapsed: { mobile: !sidebarOpen, desktop: false },
  };

  return (
    <>
      <AppShell
        header={{ height: 60 }}
        navbar={sidebarConfig}
        style={{
          paddingRight: isMobile ? 0 : (activityPanelOpen ? 350 : 0),
          transition: 'padding-right 0.2s ease',
        }}
      >
        <AppShell.Header>
          <Header 
            onActivityToggle={() => setActivityPanelOpen(!activityPanelOpen)}
            activityPanelOpen={activityPanelOpen}
            isMobile={isMobile}
          />
        </AppShell.Header>
        
        <AppShell.Navbar p="md">
          <Sidebar />
        </AppShell.Navbar>
        
        <AppShell.Main>
          <TaskList />
        </AppShell.Main>
      </AppShell>

      <ActivityPanel 
        opened={activityPanelOpen}
        onClose={() => setActivityPanelOpen(false)}
        isMobile={isMobile}
      />
    </>
  );
}

export default App;