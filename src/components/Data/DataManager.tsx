import React, { useState } from 'react';
import {
  Modal,
  Stack,
  Group,
  Text,
  Button,
  Tabs,
  Alert,
  Badge,
  Code,
  FileInput,
  Checkbox,
  Textarea,
  Select,
  Card,
  Progress,
  ActionIcon,
  Tooltip,
  NumberInput,
  Switch,
  Divider,
} from '@mantine/core';
import {
  IconDownload,
  IconUpload,
  IconFileText,
  IconAlertCircle,
  IconCheck,
  IconDatabase,
  IconCalendar,
  IconArchive,
  IconRestore,
  IconTrash,
  IconClock,
  IconSettings,
} from '@tabler/icons-react';
import { useAppStore } from '../../store';

interface DataManagerProps {
  opened: boolean;
  onClose: () => void;
}

interface ExportOptions {
  includeFolders: boolean;
  includeTasks: boolean;
  includeActivities: boolean;
  includeSettings: boolean;
  includeTemplates: boolean;
  includeRecurringTasks: boolean;
  includeTimerData: boolean;
  includeProgressData: boolean;
  format: 'json' | 'csv' | 'markdown';
  dateRange: 'all' | 'month' | 'week' | 'year';
}

interface BackupSettings {
  autoBackupEnabled: boolean;
  backupFrequency: 'daily' | 'weekly' | 'monthly';
  maxBackups: number;
  includeArchived: boolean;
}

interface ArchiveSettings {
  archiveCompletedAfterDays: number;
  archiveInactiveAfterDays: number;
  autoArchiveEnabled: boolean;
}

export function DataManager({ opened, onClose }: DataManagerProps) {
  const { 
    folders, 
    tasks, 
    activities, 
    templates,
    recurringTaskSeries,
    timerSessions,
    completionStreaks,
    dailyGoals,
    exportData, 
    importData,
    deleteTask,
    updateTask
  } = useAppStore();
  
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importResult, setImportResult] = useState<string | null>(null);
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    includeFolders: true,
    includeTasks: true,
    includeActivities: true,
    includeSettings: true,
    includeTemplates: true,
    includeRecurringTasks: true,
    includeTimerData: true,
    includeProgressData: true,
    format: 'json',
    dateRange: 'all',
  });
  
  const [backupSettings, setBackupSettings] = useState<BackupSettings>({
    autoBackupEnabled: false,
    backupFrequency: 'weekly',
    maxBackups: 5,
    includeArchived: false,
  });
  
  const [archiveSettings, setArchiveSettings] = useState<ArchiveSettings>({
    archiveCompletedAfterDays: 30,
    archiveInactiveAfterDays: 90,
    autoArchiveEnabled: false,
  });
  
  const [archiveOperation, setArchiveOperation] = useState<{
    inProgress: boolean;
    tasksToArchive: string[];
    progress: number;
  }>({
    inProgress: false,
    tasksToArchive: [],
    progress: 0,
  });

  const handleExport = () => {
    try {
      let data: any = {};
      
      if (exportOptions.includeFolders) {
        data.folders = folders;
      }
      
      if (exportOptions.includeTasks) {
        let tasksToExport = tasks;
        
        // Filter by date range if specified
        if (exportOptions.dateRange !== 'all') {
          const now = new Date();
          const cutoffDate = new Date();
          
          if (exportOptions.dateRange === 'week') {
            cutoffDate.setDate(now.getDate() - 7);
          } else if (exportOptions.dateRange === 'month') {
            cutoffDate.setDate(now.getDate() - 30);
          } else if (exportOptions.dateRange === 'year') {
            cutoffDate.setFullYear(now.getFullYear() - 1);
          }
          
          tasksToExport = tasks.filter(task => 
            new Date(task.updatedAt) >= cutoffDate
          );
        }
        
        data.tasks = tasksToExport;
      }
      
      if (exportOptions.includeActivities) {
        let activitiesToExport = activities;
        
        // Filter activities by date range
        if (exportOptions.dateRange !== 'all') {
          const now = new Date();
          const cutoffDate = new Date();
          
          if (exportOptions.dateRange === 'week') {
            cutoffDate.setDate(now.getDate() - 7);
          } else if (exportOptions.dateRange === 'month') {
            cutoffDate.setDate(now.getDate() - 30);
          } else if (exportOptions.dateRange === 'year') {
            cutoffDate.setFullYear(now.getFullYear() - 1);
          }
          
          activitiesToExport = activities.filter(activity => 
            new Date(activity.createdAt) >= cutoffDate
          );
        }
        
        data.activities = activitiesToExport;
      }
      
      if (exportOptions.includeTemplates) {
        data.templates = templates;
      }
      
      if (exportOptions.includeRecurringTasks) {
        data.recurringTaskSeries = recurringTaskSeries;
      }
      
      if (exportOptions.includeTimerData) {
        data.timerSessions = timerSessions;
      }
      
      if (exportOptions.includeProgressData) {
        data.completionStreaks = completionStreaks;
        data.dailyGoals = dailyGoals;
      }
      
      if (exportOptions.includeSettings) {
        data.metadata = {
          exportDate: new Date().toISOString(),
          version: '2.0',
          totalFolders: folders.length,
          totalTasks: tasks.length,
          totalActivities: activities.length,
          totalTemplates: templates?.length || 0,
          totalRecurringSeries: recurringTaskSeries?.length || 0,
          totalTimerSessions: timerSessions?.length || 0,
          totalStreaks: completionStreaks?.length || 0,
          totalGoals: dailyGoals?.length || 0,
        };
      }
      
      const exportString = JSON.stringify(data, null, 2);
      
      if (exportOptions.format === 'json') {
        // JSON Export
        const blob = new Blob([exportString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `planner-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else if (exportOptions.format === 'csv') {
        // CSV Export (tasks only)
        if (data.tasks) {
          const csvContent = [
            'Title,Description,Status,Priority,Due Date,Folder,Tags,Estimated Hours,Created,Updated',
            ...data.tasks.map((task: any) => [
              `"${task.title}"`,
              `"${task.description}"`,
              task.status,
              task.priority,
              task.dueDate || '',
              folders.find(f => f.id === task.folderId)?.name || '',
              task.tags.join(';'),
              task.estimatedHours || '',
              task.createdAt,
              task.updatedAt,
            ].join(','))
          ].join('\n');
          
          const blob = new Blob([csvContent], { type: 'text/csv' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `planner-tasks-${new Date().toISOString().split('T')[0]}.csv`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }
      } else if (exportOptions.format === 'markdown') {
        // Markdown Export
        let markdown = `# Planner Export\n\n`;
        markdown += `**Export Date:** ${new Date().toLocaleDateString()}\n\n`;
        
        if (data.folders) {
          markdown += `## Folders\n\n`;
          data.folders.forEach((folder: any) => {
            markdown += `- **${folder.name}**\n`;
          });
          markdown += '\n';
        }
        
        if (data.tasks) {
          markdown += `## Tasks\n\n`;
          data.tasks.forEach((task: any) => {
            const folder = folders.find(f => f.id === task.folderId);
            markdown += `### ${task.title}\n\n`;
            markdown += `- **Status:** ${task.status}\n`;
            markdown += `- **Priority:** ${task.priority}\n`;
            if (folder) markdown += `- **Folder:** ${folder.name}\n`;
            if (task.dueDate) markdown += `- **Due:** ${new Date(task.dueDate).toLocaleDateString()}\n`;
            if (task.tags.length > 0) markdown += `- **Tags:** ${task.tags.join(', ')}\n`;
            if (task.description) markdown += `\n${task.description}\n`;
            markdown += '\n---\n\n';
          });
        }
        
        const blob = new Blob([markdown], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `planner-export-${new Date().toISOString().split('T')[0]}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
      
      setImportResult('Export completed successfully!');
    } catch (error) {
      setImportResult(`Export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleImport = () => {
    if (!importFile) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        importData(content);
        setImportResult('Import completed successfully!');
        setImportFile(null);
      } catch (error) {
        setImportResult(`Import failed: ${error instanceof Error ? error.message : 'Invalid file format'}`);
      }
    };
    reader.readAsText(importFile);
  };

  // Archive functionality
  const getTasksToArchive = () => {
    const now = new Date();
    const tasksToArchive: string[] = [];
    
    tasks.forEach(task => {
      const updatedAt = new Date(task.updatedAt);
      const daysDiff = Math.floor((now.getTime() - updatedAt.getTime()) / (1000 * 60 * 60 * 24));
      
      // Check if completed tasks should be archived
      if (task.status === 'done' && daysDiff >= archiveSettings.archiveCompletedAfterDays) {
        tasksToArchive.push(task.id);
      }
      
      // Check if inactive tasks should be archived
      if (task.status !== 'done' && daysDiff >= archiveSettings.archiveInactiveAfterDays) {
        tasksToArchive.push(task.id);
      }
    });
    
    return tasksToArchive;
  };

  const handleArchiveTasks = async () => {
    const tasksToArchive = getTasksToArchive();
    
    setArchiveOperation({
      inProgress: true,
      tasksToArchive,
      progress: 0,
    });

    // Simulate progress for better UX
    for (let i = 0; i < tasksToArchive.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 100)); // Small delay for progress animation
      
      const taskId = tasksToArchive[i];
      updateTask(taskId, { 
        status: 'archived' as any, // Add archived status to task
        archivedAt: new Date()
      });
      
      setArchiveOperation(prev => ({
        ...prev,
        progress: ((i + 1) / tasksToArchive.length) * 100,
      }));
    }

    setArchiveOperation({
      inProgress: false,
      tasksToArchive: [],
      progress: 0,
    });

    setImportResult(`Successfully archived ${tasksToArchive.length} tasks`);
  };

  const handleRestoreArchivedTasks = () => {
    const archivedTasks = tasks.filter(task => (task as any).status === 'archived');
    
    archivedTasks.forEach(task => {
      updateTask(task.id, { 
        status: 'todo',
        archivedAt: undefined
      });
    });

    setImportResult(`Restored ${archivedTasks.length} archived tasks`);
  };

  const handleDeleteArchivedTasks = () => {
    if (!confirm('Are you sure you want to permanently delete all archived tasks? This cannot be undone.')) {
      return;
    }

    const archivedTasks = tasks.filter(task => (task as any).status === 'archived');
    
    archivedTasks.forEach(task => {
      deleteTask(task.id);
    });

    setImportResult(`Permanently deleted ${archivedTasks.length} archived tasks`);
  };

  const getDataStats = () => {
    const archivedTasks = tasks.filter(task => (task as any).status === 'archived');
    const tasksToArchive = getTasksToArchive();
    
    return {
      folders: folders.length,
      tasks: tasks.length,
      activities: activities.length,
      templates: templates?.length || 0,
      recurringTaskSeries: recurringTaskSeries?.length || 0,
      completedTasks: tasks.filter(t => t.status === 'done').length,
      overdueTasks: tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length,
      archivedTasks: archivedTasks.length,
      tasksToArchive: tasksToArchive.length,
    };
  };

  const stats = getDataStats();

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      size="lg"
      title={
        <Group gap="sm">
          <IconDatabase size={20} />
          <Text fw={600} size="lg">
            Data Management
          </Text>
        </Group>
      }
    >
      <Tabs defaultValue="export">
        <Tabs.List>
          <Tabs.Tab value="export" leftSection={<IconDownload size={16} />}>
            Export Data
          </Tabs.Tab>
          <Tabs.Tab value="import" leftSection={<IconUpload size={16} />}>
            Import Data
          </Tabs.Tab>
          <Tabs.Tab value="archive" leftSection={<IconArchive size={16} />}>
            Archive Tasks
          </Tabs.Tab>
          <Tabs.Tab value="backup" leftSection={<IconClock size={16} />}>
            Backup Settings
          </Tabs.Tab>
          <Tabs.Tab value="stats" leftSection={<IconFileText size={16} />}>
            Statistics
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="export" pt="lg">
          <Stack gap="md">
            <Alert variant="light" color="blue" icon={<IconDownload size={16} />}>
              Export your planner data for backup or sharing. Choose what to include and the format.
            </Alert>

            <Text fw={500}>Export Options</Text>
            
            <Stack gap="sm">
              <Checkbox
                label="Include Folders"
                checked={exportOptions.includeFolders}
                onChange={(event) => setExportOptions(prev => ({ 
                  ...prev, 
                  includeFolders: event.currentTarget.checked 
                }))}
              />
              <Checkbox
                label="Include Tasks"
                checked={exportOptions.includeTasks}
                onChange={(event) => setExportOptions(prev => ({ 
                  ...prev, 
                  includeTasks: event.currentTarget.checked 
                }))}
              />
              <Checkbox
                label="Include Activity History"
                checked={exportOptions.includeActivities}
                onChange={(event) => setExportOptions(prev => ({ 
                  ...prev, 
                  includeActivities: event.currentTarget.checked 
                }))}
              />
              <Checkbox
                label="Include Task Templates"
                checked={exportOptions.includeTemplates}
                onChange={(event) => setExportOptions(prev => ({ 
                  ...prev, 
                  includeTemplates: event.currentTarget.checked 
                }))}
              />
              <Checkbox
                label="Include Recurring Tasks"
                checked={exportOptions.includeRecurringTasks}
                onChange={(event) => setExportOptions(prev => ({ 
                  ...prev, 
                  includeRecurringTasks: event.currentTarget.checked 
                }))}
              />
              <Checkbox
                label="Include Timer Data"
                checked={exportOptions.includeTimerData}
                onChange={(event) => setExportOptions(prev => ({ 
                  ...prev, 
                  includeTimerData: event.currentTarget.checked 
                }))}
              />
              <Checkbox
                label="Include Progress Tracking"
                checked={exportOptions.includeProgressData}
                onChange={(event) => setExportOptions(prev => ({ 
                  ...prev, 
                  includeProgressData: event.currentTarget.checked 
                }))}
              />
              <Checkbox
                label="Include Metadata"
                checked={exportOptions.includeSettings}
                onChange={(event) => setExportOptions(prev => ({ 
                  ...prev, 
                  includeSettings: event.currentTarget.checked 
                }))}
              />
            </Stack>

            <Group grow>
              <Select
                label="Export Format"
                value={exportOptions.format}
                onChange={(value) => setExportOptions(prev => ({ 
                  ...prev, 
                  format: value as 'json' | 'csv' | 'markdown'
                }))}
                data={[
                  { value: 'json', label: 'JSON (Complete)' },
                  { value: 'csv', label: 'CSV (Tasks Only)' },
                  { value: 'markdown', label: 'Markdown (Readable)' },
                ]}
              />
              
              <Select
                label="Date Range"
                value={exportOptions.dateRange}
                onChange={(value) => setExportOptions(prev => ({ 
                  ...prev, 
                  dateRange: value as 'all' | 'month' | 'week' | 'year'
                }))}
                data={[
                  { value: 'all', label: 'All Time' },
                  { value: 'year', label: 'Last Year' },
                  { value: 'month', label: 'Last 30 Days' },
                  { value: 'week', label: 'Last 7 Days' },
                ]}
              />
            </Group>

            <Button 
              onClick={handleExport}
              leftSection={<IconDownload size={16} />}
              disabled={!exportOptions.includeFolders && !exportOptions.includeTasks && !exportOptions.includeActivities}
            >
              Export Data
            </Button>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="import" pt="lg">
          <Stack gap="md">
            <Alert variant="light" color="orange" icon={<IconAlertCircle size={16} />}>
              <strong>Warning:</strong> Importing will merge with existing data. Duplicate items may be created.
            </Alert>

            <FileInput
              label="Choose backup file"
              placeholder="Select JSON backup file"
              accept=".json"
              value={importFile}
              onChange={setImportFile}
              leftSection={<IconUpload size={16} />}
            />

            {importFile && (
              <Alert variant="light" color="blue">
                <Text size="sm">
                  Ready to import: <Code>{importFile.name}</Code>
                </Text>
              </Alert>
            )}

            <Button 
              onClick={handleImport}
              disabled={!importFile}
              leftSection={<IconUpload size={16} />}
            >
              Import Data
            </Button>

            {importResult && (
              <Alert 
                variant="light" 
                color={importResult.includes('failed') ? 'red' : 'green'}
                icon={importResult.includes('failed') ? <IconAlertCircle size={16} /> : <IconCheck size={16} />}
              >
                {importResult}
              </Alert>
            )}
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="archive" pt="lg">
          <Stack gap="md">
            <Alert variant="light" color="orange" icon={<IconArchive size={16} />}>
              Archive old tasks to improve performance. Archived tasks can be restored or permanently deleted.
            </Alert>

            <Card withBorder p="md">
              <Stack gap="md">
                <Text fw={500}>Archive Settings</Text>
                
                <Group grow>
                  <NumberInput
                    label="Archive completed tasks after (days)"
                    value={archiveSettings.archiveCompletedAfterDays}
                    onChange={(value) => setArchiveSettings(prev => ({
                      ...prev,
                      archiveCompletedAfterDays: value as number
                    }))}
                    min={1}
                    max={365}
                  />
                  
                  <NumberInput
                    label="Archive inactive tasks after (days)"
                    value={archiveSettings.archiveInactiveAfterDays}
                    onChange={(value) => setArchiveSettings(prev => ({
                      ...prev,
                      archiveInactiveAfterDays: value as number
                    }))}
                    min={1}
                    max={365}
                  />
                </Group>

                <Switch
                  label="Enable automatic archiving"
                  checked={archiveSettings.autoArchiveEnabled}
                  onChange={(event) => setArchiveSettings(prev => ({
                    ...prev,
                    autoArchiveEnabled: event.currentTarget.checked
                  }))}
                />
              </Stack>
            </Card>

            <Divider label="Archive Operations" labelPosition="center" />

            <Group grow>
              <div>
                <Text size="xl" fw={700} c="orange">{stats.tasksToArchive}</Text>
                <Text size="sm" c="dimmed">Tasks ready to archive</Text>
              </div>
              <div>
                <Text size="xl" fw={700} c="gray">{stats.archivedTasks}</Text>
                <Text size="sm" c="dimmed">Currently archived</Text>
              </div>
            </Group>

            {archiveOperation.inProgress && (
              <Card withBorder p="md">
                <Stack gap="sm">
                  <Text size="sm">Archiving tasks...</Text>
                  <Progress value={archiveOperation.progress} animated />
                </Stack>
              </Card>
            )}

            <Group>
              <Button
                onClick={handleArchiveTasks}
                disabled={stats.tasksToArchive === 0 || archiveOperation.inProgress}
                leftSection={<IconArchive size={16} />}
                color="orange"
              >
                Archive {stats.tasksToArchive} Tasks
              </Button>
              
              <Button
                onClick={handleRestoreArchivedTasks}
                disabled={stats.archivedTasks === 0}
                leftSection={<IconRestore size={16} />}
                variant="light"
              >
                Restore All ({stats.archivedTasks})
              </Button>
              
              <Button
                onClick={handleDeleteArchivedTasks}
                disabled={stats.archivedTasks === 0}
                leftSection={<IconTrash size={16} />}
                color="red"
                variant="light"
              >
                Delete Archived
              </Button>
            </Group>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="backup" pt="lg">
          <Stack gap="md">
            <Alert variant="light" color="blue" icon={<IconClock size={16} />}>
              Configure automatic backups to keep your data safe. Backups are stored locally in your browser.
            </Alert>

            <Card withBorder p="md">
              <Stack gap="md">
                <Text fw={500}>Backup Settings</Text>
                
                <Switch
                  label="Enable automatic backups"
                  description="Automatically create backups on a schedule"
                  checked={backupSettings.autoBackupEnabled}
                  onChange={(event) => setBackupSettings(prev => ({
                    ...prev,
                    autoBackupEnabled: event.currentTarget.checked
                  }))}
                />

                <Group grow>
                  <Select
                    label="Backup Frequency"
                    value={backupSettings.backupFrequency}
                    onChange={(value) => setBackupSettings(prev => ({
                      ...prev,
                      backupFrequency: value as 'daily' | 'weekly' | 'monthly'
                    }))}
                    data={[
                      { value: 'daily', label: 'Daily' },
                      { value: 'weekly', label: 'Weekly' },
                      { value: 'monthly', label: 'Monthly' },
                    ]}
                    disabled={!backupSettings.autoBackupEnabled}
                  />
                  
                  <NumberInput
                    label="Maximum Backups"
                    description="Older backups will be deleted"
                    value={backupSettings.maxBackups}
                    onChange={(value) => setBackupSettings(prev => ({
                      ...prev,
                      maxBackups: value as number
                    }))}
                    min={1}
                    max={20}
                    disabled={!backupSettings.autoBackupEnabled}
                  />
                </Group>

                <Switch
                  label="Include archived tasks in backups"
                  checked={backupSettings.includeArchived}
                  onChange={(event) => setBackupSettings(prev => ({
                    ...prev,
                    includeArchived: event.currentTarget.checked
                  }))}
                  disabled={!backupSettings.autoBackupEnabled}
                />
              </Stack>
            </Card>

            <Alert variant="light" color="yellow">
              <Text size="sm">
                <strong>Note:</strong> Automatic backups are scheduled but require the app to be open. 
                For complete data safety, also export manual backups regularly.
              </Text>
            </Alert>

            <Button
              onClick={handleExport}
              leftSection={<IconDownload size={16} />}
              fullWidth
            >
              Create Manual Backup Now
            </Button>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="stats" pt="lg">
          <Stack gap="md">
            <Text fw={500}>Current Data Overview</Text>
            
            <Group grow>
              <div>
                <Text size="xl" fw={700} c="blue">{stats.folders}</Text>
                <Text size="sm" c="dimmed">Folders</Text>
              </div>
              <div>
                <Text size="xl" fw={700} c="green">{stats.tasks}</Text>
                <Text size="sm" c="dimmed">Total Tasks</Text>
              </div>
              <div>
                <Text size="xl" fw={700} c="purple">{stats.activities}</Text>
                <Text size="sm" c="dimmed">Activities</Text>
              </div>
              <div>
                <Text size="xl" fw={700} c="indigo">{stats.templates}</Text>
                <Text size="sm" c="dimmed">Templates</Text>
              </div>
            </Group>

            <Group grow>
              <div>
                <Text size="xl" fw={700} c="teal">{stats.completedTasks}</Text>
                <Text size="sm" c="dimmed">Completed</Text>
              </div>
              <div>
                <Text size="xl" fw={700} c="red">{stats.overdueTasks}</Text>
                <Text size="sm" c="dimmed">Overdue</Text>
              </div>
              <div>
                <Text size="xl" fw={700} c="gray">{stats.archivedTasks}</Text>
                <Text size="sm" c="dimmed">Archived</Text>
              </div>
              <div>
                <Text size="xl" fw={700} c="orange">{Math.round((stats.completedTasks / Math.max(stats.tasks, 1)) * 100)}%</Text>
                <Text size="sm" c="dimmed">Completion Rate</Text>
              </div>
            </Group>

            <Group grow>
              <div>
                <Text size="xl" fw={700} c="cyan">{stats.recurringTaskSeries}</Text>
                <Text size="sm" c="dimmed">Recurring Series</Text>
              </div>
              <div>
                <Text size="xl" fw={700} c="pink">{stats.tasksToArchive}</Text>
                <Text size="sm" c="dimmed">Ready to Archive</Text>
              </div>
              <div>
                <Text size="xl" fw={700} c="lime">
                  {Math.round((localStorage.getItem('plannerData')?.length || 0) / 1024)}KB
                </Text>
                <Text size="sm" c="dimmed">Storage Used</Text>
              </div>
              <div>
                <Text size="xl" fw={700} c="violet">
                  {new Date().toLocaleDateString()}
                </Text>
                <Text size="sm" c="dimmed">Last Updated</Text>
              </div>
            </Group>

            <Alert variant="light" color="blue">
              <Text size="sm">
                Your planner contains <strong>{stats.tasks}</strong> tasks across <strong>{stats.folders}</strong> folders, 
                <strong>{stats.templates}</strong> templates, <strong>{stats.recurringTaskSeries}</strong> recurring series, 
                and <strong>{stats.activities}</strong> logged activities.
                {stats.archivedTasks > 0 && (
                  <> There are <strong>{stats.archivedTasks}</strong> archived tasks.</>
                )}
                {stats.tasksToArchive > 0 && (
                  <> <strong>{stats.tasksToArchive}</strong> tasks are ready for archiving.</>
                )}
              </Text>
            </Alert>
          </Stack>
        </Tabs.Panel>
      </Tabs>

      <Group justify="flex-end" mt="lg">
        <Button variant="default" onClick={onClose}>
          Close
        </Button>
      </Group>
    </Modal>
  );
}
