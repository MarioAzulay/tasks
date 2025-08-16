import { useState, useEffect } from 'react';
import {
  Group,
  ActionIcon,
  TextInput,
  Box,
  Tooltip
} from '@mantine/core';
import {
  IconSearch,
  IconAdjustments,
  IconMenu2,
  IconSun,
  IconMoon,
  IconHelp,
  IconActivity,
  IconTemplate,
  IconDatabase,
  IconClock,
  IconRepeat,
  IconLink,
  IconTrendingUp,
  IconPalette
} from '@tabler/icons-react';
import { useAppStore } from '../../store';
import { useTheme } from '../../hooks/useTheme';
import { KeyboardShortcutsModal } from '../Help/KeyboardShortcutsModal';
import { TaskTemplates } from '../Task/TaskTemplates';
import { DataManager } from '../Data/DataManager';
import { AdvancedSearchModal } from '../Search/AdvancedSearchModal';
import { TimerWidget } from '../Timer/TimerWidget';
import { PomodoroModal } from '../Timer/PomodoroModal';
import { RecurringTaskModal } from '../Task/RecurringTaskModal';
import { TaskDependenciesModal } from '../Task/TaskDependenciesModal';
import { ProgressDashboard } from '../Progress/ProgressDashboard';
import { CustomizationSettings } from '../Customization/CustomizationSettings';

interface HeaderProps {
  onActivityToggle: () => void;
  activityPanelOpen: boolean;
  isMobile?: boolean;
}

export function Header({ onActivityToggle, activityPanelOpen, isMobile = false }: HeaderProps) {
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [templatesModalOpen, setTemplatesModalOpen] = useState(false);
  const [dataManagerOpen, setDataManagerOpen] = useState(false);
  const [advancedSearchOpen, setAdvancedSearchOpen] = useState(false);
  const [pomodoroModalOpen, setPomodoroModalOpen] = useState(false);
  const [recurringTaskModalOpen, setRecurringTaskModalOpen] = useState(false);
  const [dependenciesModalOpen, setDependenciesModalOpen] = useState(false);
  const [progressDashboardOpen, setProgressDashboardOpen] = useState(false);
  const [customizationOpen, setCustomizationOpen] = useState(false);
  
  const {
    searchQuery,
    setSearchQuery,
    toggleSidebar,
    selectedFolder,
    exportData,
    importData
  } = useAppStore();
  
  const { colorScheme, toggleColorScheme } = useTheme();

  useEffect(() => {
    const handleOpenShortcuts = () => {
      setShortcutsModalOpen(true);
    };

    const handleOpenTemplates = () => {
      setTemplatesModalOpen(true);
    };

    const handleOpenAdvancedSearch = () => {
      setAdvancedSearchOpen(true);
    };

    const handleOpenRecurringTasks = () => {
      setRecurringTaskModalOpen(true);
    };

    const handleOpenCustomization = () => {
      setCustomizationOpen(true);
    };

    window.addEventListener('openKeyboardShortcuts', handleOpenShortcuts);
    window.addEventListener('openTaskTemplates', handleOpenTemplates);
    window.addEventListener('openAdvancedSearch', handleOpenAdvancedSearch);
    window.addEventListener('openRecurringTasks', handleOpenRecurringTasks);
    window.addEventListener('openCustomization', handleOpenCustomization);
    
    return () => {
      window.removeEventListener('openKeyboardShortcuts', handleOpenShortcuts);
      window.removeEventListener('openTaskTemplates', handleOpenTemplates);
      window.removeEventListener('openAdvancedSearch', handleOpenAdvancedSearch);
      window.removeEventListener('openRecurringTasks', handleOpenRecurringTasks);
      window.removeEventListener('openCustomization', handleOpenCustomization);
    };
  }, []);

  const handleImport = (file: File | null) => {
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        if (content) {
          try {
            importData(content);
            console.log('Data imported successfully');
          } catch (error) {
            console.error('Import failed:', error);
          }
        }
      };
      reader.readAsText(file);
    }
  };

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `planner-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    console.log('Data exported successfully');
  };

  return (
    <Box px="md" h="100%" style={{ display: 'flex', alignItems: 'center' }}>
      <Group justify="space-between" w="100%">
        <Group>
          <Tooltip label="Toggle sidebar (Ctrl+B)" position="bottom">
            <ActionIcon
              variant="subtle"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
            >
              <IconMenu2 size={18} />
            </ActionIcon>
          </Tooltip>

          {!isMobile && (
            <Group gap="xs">
              <TextInput
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftSection={<IconSearch size={16} />}
                style={{ minWidth: isMobile ? 150 : 250 }}
              />
              <Tooltip label="Advanced search" position="bottom">
                <ActionIcon
                  variant="subtle"
                  onClick={() => setAdvancedSearchOpen(true)}
                  aria-label="Advanced search"
                >
                  <IconAdjustments size={18} />
                </ActionIcon>
              </Tooltip>
            </Group>
          )}

          {isMobile && (
            <Tooltip label="Search" position="bottom">
              <ActionIcon
                variant="subtle"
                onClick={() => setAdvancedSearchOpen(true)}
                aria-label="Search"
              >
                <IconSearch size={18} />
              </ActionIcon>
            </Tooltip>
          )}


        </Group>

        {/* Timer Widget - Hidden on mobile */}
        {!isMobile && <TimerWidget />}

        <Group>
          {isMobile ? (
            // Mobile: Show only essential buttons
            <>
              <Tooltip label="Progress dashboard" position="bottom">
                <ActionIcon
                  variant="subtle"
                  onClick={() => setProgressDashboardOpen(true)}
                  aria-label="Progress dashboard"
                >
                  <IconTrendingUp size={18} />
                </ActionIcon>
              </Tooltip>

              <Tooltip label="Activity panel" position="bottom">
                <ActionIcon
                  variant={activityPanelOpen ? 'filled' : 'subtle'}
                  onClick={onActivityToggle}
                  aria-label="Activity panel"
                >
                  <IconActivity size={18} />
                </ActionIcon>
              </Tooltip>
            </>
          ) : (
            // Desktop: Show all buttons
            <>
              <Tooltip label="Pomodoro timer" position="bottom">
                <ActionIcon
                  variant="subtle"
                  onClick={() => setPomodoroModalOpen(true)}
                  aria-label="Pomodoro timer"
                >
                  <IconClock size={18} />
                </ActionIcon>
              </Tooltip>

              <Tooltip label="Task templates" position="bottom">
                <ActionIcon
                  variant="subtle"
                  onClick={() => setTemplatesModalOpen(true)}
                  aria-label="Task templates"
                >
                  <IconTemplate size={18} />
                </ActionIcon>
              </Tooltip>

              <Tooltip label="Recurring tasks" position="bottom">
                <ActionIcon
                  variant="subtle"
                  onClick={() => setRecurringTaskModalOpen(true)}
                  aria-label="Recurring tasks"
                >
                  <IconRepeat size={18} />
                </ActionIcon>
              </Tooltip>

              <Tooltip label="Task dependencies" position="bottom">
                <ActionIcon
                  variant="subtle"
                  onClick={() => setDependenciesModalOpen(true)}
                  aria-label="Task dependencies"
                >
                  <IconLink size={18} />
                </ActionIcon>
              </Tooltip>

              <Tooltip label="Progress dashboard" position="bottom">
                <ActionIcon
                  variant="subtle"
                  onClick={() => setProgressDashboardOpen(true)}
                  aria-label="Progress dashboard"
                >
                  <IconTrendingUp size={18} />
                </ActionIcon>
              </Tooltip>

              <Tooltip label="Export & import data" position="bottom">
                <ActionIcon
                  variant="subtle"
                  onClick={() => setDataManagerOpen(true)}
                  aria-label="Data management"
                >
                  <IconDatabase size={18} />
                </ActionIcon>
              </Tooltip>

              <Tooltip label="Keyboard shortcuts (?)" position="bottom">
                <ActionIcon
                  variant="subtle"
                  onClick={() => setShortcutsModalOpen(true)}
                  aria-label="Keyboard shortcuts"
                >
                  <IconHelp size={18} />
                </ActionIcon>
              </Tooltip>

              <Tooltip label="Activity panel" position="bottom">
                <ActionIcon
                  variant={activityPanelOpen ? 'filled' : 'subtle'}
                  onClick={onActivityToggle}
                  aria-label="Activity panel"
                >
                  <IconActivity size={18} />
                </ActionIcon>
              </Tooltip>

              <Tooltip label="Customization & themes" position="bottom">
                <ActionIcon
                  variant="subtle"
                  onClick={() => setCustomizationOpen(true)}
                  aria-label="Customization settings"
                >
                  <IconPalette size={18} />
                </ActionIcon>
              </Tooltip>
            </>
          )}

          <Tooltip label={`Switch to ${colorScheme === 'dark' ? 'light' : 'dark'} mode`} position="bottom">
            <ActionIcon
              variant="subtle"
              onClick={toggleColorScheme}
              aria-label={`Switch to ${colorScheme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {colorScheme === 'dark' ? <IconSun size={18} /> : <IconMoon size={18} />}
            </ActionIcon>
          </Tooltip>
        </Group>
      </Group>

      {/* Keyboard Shortcuts Modal */}
      <KeyboardShortcutsModal
        opened={shortcutsModalOpen}
        onClose={() => setShortcutsModalOpen(false)}
      />

      <TaskTemplates
        opened={templatesModalOpen}
        onClose={() => setTemplatesModalOpen(false)}
        selectedFolder={selectedFolder}
      />

      <DataManager
        opened={dataManagerOpen}
        onClose={() => setDataManagerOpen(false)}
      />

      <AdvancedSearchModal
        opened={advancedSearchOpen}
        onClose={() => setAdvancedSearchOpen(false)}
      />

      <PomodoroModal
        opened={pomodoroModalOpen}
        onClose={() => setPomodoroModalOpen(false)}
      />

      <RecurringTaskModal
        opened={recurringTaskModalOpen}
        onClose={() => setRecurringTaskModalOpen(false)}
      />

      <TaskDependenciesModal
        opened={dependenciesModalOpen}
        onClose={() => setDependenciesModalOpen(false)}
      />

      <ProgressDashboard
        opened={progressDashboardOpen}
        onClose={() => setProgressDashboardOpen(false)}
      />

      <CustomizationSettings
        opened={customizationOpen}
        onClose={() => setCustomizationOpen(false)}
      />
    </Box>
  );
}