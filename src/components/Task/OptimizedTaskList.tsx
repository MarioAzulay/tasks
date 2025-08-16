import React, { useMemo, useState, useCallback, memo } from 'react';
import { 
  Box,
  Stack,
  Group,
  Text,
  Button,
  Badge,
  Loader,
  Alert,
  ActionIcon,
  Tooltip,
} from '@mantine/core';
import { 
  IconPlus, 
  IconLayoutKanban, 
  IconLayoutList,
  IconBolt,
  IconEye,
  IconEyeOff,
} from '@tabler/icons-react';
import type { Task } from '../../types';
import { useAppStore } from '../../store';
import { SwipeableTaskCard } from './SwipeableTaskCard';
import { TaskEditModal } from './TaskEditModal';
import { TaskDetailsModal } from './TaskDetailsModal';
import { BulkActions } from './BulkActions';
import { FilterSort } from './FilterSort';
import { TimeLogger } from '../Activity/TimeLogger';
import { VirtualizedGrid, useResponsiveColumns } from '../Common/VirtualizedGrid';
import { useResponsive } from '../../hooks/useResponsive';
import { 
  useOptimizedTaskFiltering, 
  usePerformanceMonitor,
  useLazyLoading 
} from '../../hooks/usePerformance';
import { KanbanBoard } from './KanbanBoard';
import { getSmartViewTasks } from '../../lib/utils';

// Memoized task card to prevent unnecessary re-renders
const MemoizedSwipeableTaskCard = memo(SwipeableTaskCard, (prevProps, nextProps) => {
  return (
    prevProps.task.id === nextProps.task.id &&
    prevProps.task.updatedAt === nextProps.task.updatedAt &&
    prevProps.isSelected === nextProps.isSelected &&
    prevProps.isMobile === nextProps.isMobile
  );
});

interface OptimizedTaskListProps {
  enableVirtualization?: boolean;
  enableLazyLoading?: boolean;
  pageSize?: number;
  itemHeight?: number;
}

export function OptimizedTaskList({
  enableVirtualization = true,
  enableLazyLoading = false,
  pageSize = 50,
  itemHeight = 180,
}: OptimizedTaskListProps) {
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [detailsTask, setDetailsTask] = useState<Task | null>(null);
  const [timeLoggerOpen, setTimeLoggerOpen] = useState(false);
  const [taskForTimeLog, setTaskForTimeLog] = useState<Task | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [showPerformanceStats, setShowPerformanceStats] = useState(false);
  
  const { isMobile } = useResponsive();
  const itemsPerRow = useResponsiveColumns(300);
  const { renderCount, logPerformance } = usePerformanceMonitor('OptimizedTaskList');
  
  const {
    tasks,
    folders,
    selectedTasks,
    filters,
    sort,
    selectTask,
    clearSelectedTasks,
    addTask,
    selectedFolder,
    currentView,
    searchQuery,
  } = useAppStore();

  // Get context tasks with memoization
  const contextTasks = useMemo(() => {
    const start = performance.now();
    
    let result = tasks;
    
    if (currentView !== 'all') {
      result = getSmartViewTasks(tasks, currentView);
    } else if (selectedFolder) {
      result = tasks.filter(task => task.folderId === selectedFolder);
    }
    
    logPerformance('context filtering', performance.now() - start);
    return result;
  }, [tasks, currentView, selectedFolder, logPerformance]);

  // Optimized filtering and sorting
  const { sortedTasks, stats } = useOptimizedTaskFiltering(
    contextTasks,
    searchQuery,
    filters,
    sort
  );

  // Lazy loading for large datasets
  const { visibleItems, hasMore, sentinelRef, stats: lazyStats } = useLazyLoading(
    sortedTasks,
    pageSize
  );

  // Use appropriate task list based on settings
  const tasksToRender = enableLazyLoading ? visibleItems : sortedTasks;

  const handleAddTask = useCallback(() => {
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
  }, [addTask, selectedFolder]);

  const handleSelectAll = useCallback(() => {
    const allTaskIds = tasksToRender.map(task => task.id);
    allTaskIds.forEach(id => selectTask(id, true));
  }, [tasksToRender, selectTask]);

  const handleDeselectAll = useCallback(() => {
    clearSelectedTasks();
  }, [clearSelectedTasks]);

  const handleTaskSelect = useCallback((taskId: string, multi?: boolean) => {
    selectTask(taskId, multi);
  }, [selectTask]);

  const handleTimeLog = useCallback((task: Task) => {
    setTaskForTimeLog(task);
    setTimeLoggerOpen(true);
  }, []);

  // Render task card with memoization
  const renderTaskCard = useCallback((task: Task, index: number) => {
    return (
      <MemoizedSwipeableTaskCard
        key={task.id}
        task={task}
        isSelected={selectedTasks.includes(task.id)}
        onSelect={handleTaskSelect}
        onEdit={setEditingTask}
        onTimeLog={handleTimeLog}
        onViewDetails={setDetailsTask}
        isMobile={isMobile}
      />
    );
  }, [selectedTasks, handleTaskSelect, handleTimeLog, isMobile]);

  // Performance stats component
  const performanceStats = useMemo(() => {
    if (!showPerformanceStats) return null;
    
    return (
      <Alert variant="light" color="blue" mb="md">
        <Group justify="space-between">
          <Text size="sm">
            <strong>Performance:</strong> {stats.total} total, {stats.filtered} filtered, {stats.sorted} displayed
            {enableLazyLoading && ` (${lazyStats.loaded}/${lazyStats.total} loaded)`}
          </Text>
          <Badge color="blue">Render #{renderCount}</Badge>
        </Group>
      </Alert>
    );
  }, [showPerformanceStats, stats, lazyStats, renderCount, enableLazyLoading]);

  if (viewMode === 'kanban') {
    return <KanbanBoard />;
  }

  return (
    <Box p="md" style={{ height: '100%', overflow: 'hidden' }}>
      <Stack gap="md" style={{ height: '100%' }}>
        {/* Header */}
        <Group justify="space-between" align="center">
          <Group>
            <Text size="lg" fw={600}>
              {currentView === 'all' 
                ? (selectedFolder ? folders.find(f => f.id === selectedFolder)?.name : 'All Tasks')
                : currentView.charAt(0).toUpperCase() + currentView.slice(1)
              }
            </Text>
            <Badge variant="light">
              {tasksToRender.length}
              {enableLazyLoading && hasMore && '+'}
            </Badge>
          </Group>
          
          <Group>
            <Tooltip label="Show performance stats">
              <ActionIcon
                variant={showPerformanceStats ? 'filled' : 'light'}
                color="blue"
                onClick={() => setShowPerformanceStats(!showPerformanceStats)}
              >
                {showPerformanceStats ? <IconEyeOff size={16} /> : <IconEye size={16} />}
              </ActionIcon>
            </Tooltip>
            
            <Tooltip label="List view">
              <ActionIcon
                variant={viewMode === 'list' ? 'filled' : 'light'}
                onClick={() => setViewMode('list')}
              >
                <IconLayoutList size={16} />
              </ActionIcon>
            </Tooltip>
            
            <Tooltip label="Kanban view">
              <ActionIcon
                variant={viewMode === 'kanban' ? 'filled' : 'light'}
                onClick={() => setViewMode('kanban')}
              >
                <IconLayoutKanban size={16} />
              </ActionIcon>
            </Tooltip>
            
            <Button leftSection={<IconPlus size={16} />} onClick={handleAddTask}>
              Add Task
            </Button>
          </Group>
        </Group>

        {/* Performance Stats */}
        {performanceStats}

        {/* Filter and Sort */}
        <FilterSort />

        {/* Bulk Actions */}
        {selectedTasks.length > 0 && (
          <BulkActions
            selectedTasks={selectedTasks}
            onSelectAll={handleSelectAll}
            onDeselectAll={handleDeselectAll}
            totalTasks={tasksToRender.length}
          />
        )}

        {/* Task List */}
        <Box style={{ flex: 1, overflow: 'hidden' }}>
          {tasksToRender.length === 0 ? (
            <Stack align="center" justify="center" h={300}>
              <Text c="dimmed" ta="center">
                No tasks found. 
                {searchQuery && ' Try adjusting your search or filters.'}
              </Text>
              <Button 
                onClick={handleAddTask} 
                variant="outline"
                leftSection={<IconPlus size={16} />}
              >
                Create Task
              </Button>
            </Stack>
          ) : enableVirtualization && tasksToRender.length > 20 ? (
            <VirtualizedGrid
              items={tasksToRender}
              renderItem={renderTaskCard}
              itemHeight={itemHeight}
              itemsPerRow={itemsPerRow}
              containerHeight={600}
              overscan={3}
            />
          ) : (
            <Box style={{ height: '100%', overflow: 'auto' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${itemsPerRow}, 1fr)`,
                  gap: '16px',
                }}
              >
                {tasksToRender.map((task, index) => renderTaskCard(task, index))}
              </div>
              
              {/* Lazy loading sentinel */}
              {enableLazyLoading && hasMore && (
                <Box ref={sentinelRef} ta="center" py="md">
                  <Loader size="sm" />
                  <Text size="sm" c="dimmed">Loading more tasks...</Text>
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Stack>

      {/* Modals */}
      <TaskEditModal
        task={editingTask}
        opened={!!editingTask}
        onClose={() => setEditingTask(null)}
      />

      <TaskDetailsModal
        task={detailsTask}
        opened={!!detailsTask}
        onClose={() => setDetailsTask(null)}
      />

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
