import React, { useState } from 'react';
import { 
  Box,
  Stack,
  Group,
  Text,
  Button,
  SimpleGrid,
  Breadcrumbs,
  Anchor
} from '@mantine/core';
import { IconPlus, IconList, IconFolder, IconSquare, IconSquareCheck, IconSquareMinus, IconLayoutKanban, IconLayoutList } from '@tabler/icons-react';
import type { Task } from '../../types';
import { useAppStore } from '../../store';
import { TaskCard } from './TaskCard';
import { SwipeableTaskCard } from './SwipeableTaskCard';
import { TaskEditModal } from './TaskEditModal';
import { TaskDetailsModal } from './TaskDetailsModal';
import { BulkActions } from './BulkActions';
import { FilterSort } from './FilterSort';
import { TimeLogger } from '../Activity/TimeLogger';
import { useResponsive } from '../../hooks/useResponsive';
import { KanbanBoard } from './KanbanBoard';
import { filterTasks, sortTasks, getSmartViewTasks } from '../../lib/utils';

interface TaskListProps {}

export function TaskList({}: TaskListProps) {
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [detailsTask, setDetailsTask] = useState<Task | null>(null);
  const [timeLoggerOpen, setTimeLoggerOpen] = useState(false);
  const [taskForTimeLog, setTaskForTimeLog] = useState<Task | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  
  const { isMobile } = useResponsive();
  
  const selectedFolder = useAppStore((state) => state.selectedFolder);
  const currentView = useAppStore((state) => state.currentView);
  const searchQuery = useAppStore((state) => state.searchQuery);
  
  const {
    tasks,
    folders,
    selectedTasks,
    filters,
    sort,
    selectTask,
    clearSelectedTasks,
    addTask,
    selectFolder,
    setCurrentView
  } = useAppStore();



  // Get tasks for current context
  let contextTasks = tasks;

  if (currentView !== 'all') {
    contextTasks = getSmartViewTasks(tasks, currentView);
  } else if (selectedFolder) {
    // Filter by selected folder
    contextTasks = tasks.filter(task => task.folderId === selectedFolder);
  }

  // Apply filters and search
  const filteredTasks = filterTasks(contextTasks, searchQuery, filters);
  
  // Apply sorting
  const sortedTasks = sortTasks(filteredTasks, sort);

  const handleAddTask = () => {
    addTask({
      folderId: selectedFolder,
      title: 'New Task',
      description: '',
      status: 'todo',
      priority: 'medium',
      dueDate: null,
      tags: [],
      estimatedHours: null,
    });
  };

  const handleSelectAll = () => {
    const allTaskIds = sortedTasks.map(task => task.id);
    allTaskIds.forEach(id => selectTask(id, true));
  };

  const handleDeselectAll = () => {
    clearSelectedTasks();
  };

  const handleTaskSelect = (taskId: string, multi?: boolean) => {
    if (multi) {
      // Multi-select mode: add if not selected, remove if selected
      const isCurrentlySelected = selectedTasks.includes(taskId);
      selectTask(taskId, !isCurrentlySelected);
    } else {
      // Single select mode: toggle selection
      const isCurrentlySelected = selectedTasks.includes(taskId);
      selectTask(taskId, !isCurrentlySelected);
    }
  };

  const getSelectionState = () => {
    const visibleTaskIds = sortedTasks.map(task => task.id);
    const selectedVisibleTasks = selectedTasks.filter(id => visibleTaskIds.includes(id));
    
    if (selectedVisibleTasks.length === 0) return 'none';
    if (selectedVisibleTasks.length === visibleTaskIds.length) return 'all';
    return 'some';
  };

  const handleTimeLog = (task: Task) => {
    setTaskForTimeLog(task);
    setTimeLoggerOpen(true);
  };

  const getViewTitle = () => {
    if (currentView !== 'all') {
      const viewTitles = {
        today: 'Today',
        upcoming: 'Upcoming',
        overdue: 'Overdue',
        completed: 'Completed'
      };
      return viewTitles[currentView as keyof typeof viewTitles] || 'Tasks';
    }
    
    if (selectedFolder) {
      const folder = folders.find(f => f.id === selectedFolder);
      return folder?.name || 'Tasks';
    }
    
    return 'All Tasks';
  };

  // Generate breadcrumb path for folders
  const getBreadcrumbs = () => {
    if (!selectedFolder) return [];
    
    const breadcrumbs = [];
    let currentFolder = folders.find(f => f.id === selectedFolder);
    
    while (currentFolder) {
      breadcrumbs.unshift(currentFolder);
      currentFolder = currentFolder.parentId ? folders.find(f => f.id === currentFolder!.parentId) : null;
    }
    
    return breadcrumbs;
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <Box mt="xl" px="md">
      <Stack gap="md" mb="xl">

        {/* Breadcrumbs for folder navigation */}
        {breadcrumbs.length > 0 && (
          <Breadcrumbs>
            <Anchor 
              onClick={() => {
                selectFolder(null);
                setCurrentView('all');
              }}
              size="sm"
              c="dimmed"
            >
              All Tasks
            </Anchor>
            {breadcrumbs.map((folder, index) => (
              <Anchor
                key={folder.id}
                onClick={() => selectFolder(folder.id)}
                size="sm"
                c={index === breadcrumbs.length - 1 ? undefined : "dimmed"}
                fw={index === breadcrumbs.length - 1 ? 600 : 400}
              >
                {folder.name}
              </Anchor>
            ))}
          </Breadcrumbs>
        )}
        <Group justify="space-between">
          <Stack gap="xs">
            <Group gap="sm">
              {selectedFolder && <IconFolder size={20} />}
              <Text size="xl" fw={700}>{getViewTitle()}</Text>
            </Group>
            <Text c="dimmed">
              {sortedTasks.length} task{sortedTasks.length !== 1 ? 's' : ''}
              {searchQuery && ` matching "${searchQuery}"`}
              {contextTasks.length !== sortedTasks.length && ` (filtered from ${contextTasks.length})`}
            </Text>
          </Stack>
          <Group gap="sm">
            {/* View Toggle */}
            <Group gap={0}>
              <Button
                variant={viewMode === 'list' ? 'filled' : 'default'}
                size="sm"
                onClick={() => setViewMode('list')}
                style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }}
              >
                <IconLayoutList size={16} />
              </Button>
              <Button
                variant={viewMode === 'kanban' ? 'filled' : 'default'}
                size="sm"
                onClick={() => setViewMode('kanban')}
                style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0, borderLeft: 'none' }}
              >
                <IconLayoutKanban size={16} />
              </Button>
            </Group>

            {viewMode === 'list' && sortedTasks.length > 0 && (
              <Button
                variant="default"
                size="sm"
                leftSection={
                  getSelectionState() === 'all' ? <IconSquareCheck size={16} /> :
                  getSelectionState() === 'some' ? <IconSquareMinus size={16} /> :
                  <IconSquare size={16} />
                }
                onClick={getSelectionState() === 'none' ? handleSelectAll : handleDeselectAll}
              >
                {getSelectionState() === 'all' ? 'Deselect All' : 'Select All'}
              </Button>
            )}
            
            {viewMode === 'list' && <FilterSort />}
            
            <Button 
              leftSection={<IconPlus size={16} />}
              onClick={handleAddTask}
            >
              New Task
            </Button>
          </Group>
        </Group>
      </Stack>

      {/* Bulk Actions - only in list view */}
      {viewMode === 'list' && selectedTasks.length > 0 && (
        <BulkActions
          selectedTasks={selectedTasks}
          onClearSelection={handleDeselectAll}
        />
      )}

      {/* Render based on view mode */}
      {viewMode === 'kanban' ? (
        <KanbanBoard />
      ) : (
        // List view
        sortedTasks.length === 0 ? (
          <Stack align="center" gap="md" py={60}>
            <IconList size={48} color="var(--mantine-color-gray-5)" />
            <Text size="lg" fw={500}>No tasks found</Text>
            <Text c="dimmed" ta="center">
              {searchQuery 
                ? `No tasks match "${searchQuery}"`
                : currentView !== 'all'
                  ? `No tasks in ${getViewTitle().toLowerCase()}`
                  : selectedFolder
                    ? 'This folder is empty'
                    : 'Get started by creating your first task'
              }
            </Text>
            <Button 
              leftSection={<IconPlus size={16} />}
              onClick={handleAddTask} 
              variant="outline"
            >
              Create Task
            </Button>
          </Stack>
        ) : (
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
            {sortedTasks.map((task) => (
              <SwipeableTaskCard
                key={task.id}
                task={task}
                isSelected={selectedTasks.includes(task.id)}
                onSelect={handleTaskSelect}
                onEdit={setEditingTask}
                onTimeLog={handleTimeLog}
                onViewDetails={setDetailsTask}
                isMobile={isMobile}
              />
            ))}
          </SimpleGrid>
        )
      )}

      {/* Task Edit Modal */}
      <TaskEditModal
        task={editingTask}
        opened={!!editingTask}
        onClose={() => setEditingTask(null)}
      />

      {/* Task Details Modal */}
      <TaskDetailsModal
        task={detailsTask}
        opened={!!detailsTask}
        onClose={() => setDetailsTask(null)}
      />

      {/* Time Logger Modal */}
      {taskForTimeLog && (
        <TimeLogger
          taskId={taskForTimeLog.id}
          opened={timeLoggerOpen}
          onClose={() => {
            setTimeLoggerOpen(false);
            setTaskForTimeLog(null);
          }}
        />
      )}
    </Box>
  );
}