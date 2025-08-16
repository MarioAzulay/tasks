import React, { useState } from 'react';
import {
  Box,
  Stack,
  Group,
  Text,
  Badge,
  Card,
  ScrollArea,
  ActionIcon,
  Tooltip,
} from '@mantine/core';
import {
  IconPlus,
  IconGripVertical,
  IconClock,
  IconPlayerPlay,
  IconPlayerPause,
  IconCircleCheck,
  IconTrash,
} from '@tabler/icons-react';
import { useAppStore } from '../../store';
import { TaskCard } from './TaskCard';
import { TaskEditModal } from './TaskEditModal';
import { TaskDetailsModal } from './TaskDetailsModal';
import { TimeLogger } from '../Activity/TimeLogger';
import { filterTasks, sortTasks } from '../../lib/utils';
import type { Task, TaskStatus } from '../../types';

interface KanbanBoardProps {}

interface KanbanColumnProps {
  title: string;
  status: TaskStatus;
  tasks: Task[];
  color: string;
  icon: React.ComponentType<{ size?: number }>;
  onTaskStatusChange: (taskId: string, newStatus: TaskStatus) => void;
  onTaskEdit: (task: Task) => void;
  onTaskDetails: (task: Task) => void;
  onTaskTimeLog: (task: Task) => void;
  onAddTask: (status: TaskStatus) => void;
}

function KanbanColumn({ 
  title, 
  status, 
  tasks, 
  color, 
  icon: Icon, 
  onTaskStatusChange,
  onTaskEdit,
  onTaskDetails,
  onTaskTimeLog,
  onAddTask
}: KanbanColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      onTaskStatusChange(taskId, status);
    }
  };

  return (
    <Box
      style={{
        flex: '1',
        minWidth: 250,
        backgroundColor: isDragOver 
          ? 'var(--mantine-color-blue-light)' 
          : 'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-6))',
        borderRadius: 8,
        border: isDragOver 
          ? '2px dashed var(--mantine-color-blue-6)' 
          : '1px solid light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-4))',
        transition: 'all 0.2s ease',
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      p="md"
    >
      <Stack gap="md">
        {/* Column Header */}
        <Group justify="space-between" align="center">
          <Group gap="sm">
            <Icon size={20} color={`var(--mantine-color-${color}-6)`} />
            <Text fw={600} size="sm">
              {title}
            </Text>
            <Badge 
              variant="light" 
              color={color} 
              size="sm"
            >
              {tasks.length}
            </Badge>
          </Group>
          
          <Tooltip label={`Add ${title.toLowerCase()} task`}>
            <ActionIcon
              variant="light"
              color={color}
              size="sm"
              onClick={() => onAddTask(status)}
            >
              <IconPlus size={16} />
            </ActionIcon>
          </Tooltip>
        </Group>

        {/* Tasks */}
        <ScrollArea style={{ height: 'calc(100vh - 200px)' }}>
          <Stack gap="sm">
            {tasks.length === 0 ? (
              <Card 
                p="md" 
                style={{ 
                  border: '2px dashed light-dark(var(--mantine-color-gray-4), var(--mantine-color-dark-3))',
                  backgroundColor: 'light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-7))',
                  textAlign: 'center' 
                }}
              >
                <Text size="sm" c="dimmed">
                  No {title.toLowerCase()} tasks
                </Text>
                <Text size="xs" c="dimmed" mt="xs">
                  Drop tasks here or click + to add
                </Text>
              </Card>
            ) : (
              tasks.map((task) => (
                <DraggableTaskCard
                  key={task.id}
                  task={task}
                  onEdit={onTaskEdit}
                  onViewDetails={onTaskDetails}
                  onTimeLog={onTaskTimeLog}
                />
              ))
            )}
          </Stack>
        </ScrollArea>
      </Stack>
    </Box>
  );
}

interface DraggableTaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onViewDetails: (task: Task) => void;
  onTimeLog: (task: Task) => void;
}

function DraggableTaskCard({ task, onEdit, onViewDetails, onTimeLog }: DraggableTaskCardProps) {
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', task.id);
  };

  return (
    <Box
      draggable
      onDragStart={handleDragStart}
      style={{ cursor: 'grab' }}
    >
      <Card
        padding="md"
        style={{
          border: '1px solid light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-4))',
          backgroundColor: 'light-dark(var(--mantine-color-white), var(--mantine-color-dark-7))',
          transition: 'all 0.2s ease',
        }}
        styles={{
          root: {
            '&:hover': {
              boxShadow: 'var(--mantine-shadow-sm)',
              transform: 'translateY(-1px)',
            }
          }
        }}
      >
        <Group justify="space-between" mb="xs">
          <Group gap="xs">
            <IconGripVertical size={12} color="light-dark(var(--mantine-color-gray-5), var(--mantine-color-dark-2))" />
            <Text fw={500} size="sm" style={{ flex: 1 }} lineClamp={2}>
              {task.title}
            </Text>
          </Group>
        </Group>

        {task.description && (
          <Text size="xs" c="dimmed" lineClamp={2} mb="xs">
            {task.description}
          </Text>
        )}

        <Group justify="space-between" align="center">
          <Group gap="xs">
            {task.priority && (
              <Badge size="xs" variant="light" color={
                task.priority === 'high' ? 'red' : 
                task.priority === 'medium' ? 'orange' : 'blue'
              }>
                {task.priority}
              </Badge>
            )}
            
            {task.tags.slice(0, 2).map(tag => (
              <Badge key={tag} size="xs" variant="outline">
                {tag}
              </Badge>
            ))}
            
            {task.tags.length > 2 && (
              <Badge size="xs" variant="outline" c="dimmed">
                +{task.tags.length - 2}
              </Badge>
            )}
          </Group>

          <Group gap="xs">
            <Tooltip label="Log time">
              <ActionIcon
                size="xs"
                variant="subtle"
                onClick={(e) => {
                  e.stopPropagation();
                  onTimeLog(task);
                }}
              >
                <IconClock size={12} />
              </ActionIcon>
            </Tooltip>
            
            <Tooltip label="Edit task">
              <ActionIcon
                size="xs"
                variant="subtle"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(task);
                }}
              >
                <IconPlus size={12} />
              </ActionIcon>
            </Tooltip>
            
            <Tooltip label="Delete task">
              <ActionIcon
                size="xs"
                variant="subtle"
                color="red"
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm(`Delete task "${task.title}"?`)) {
                    deleteTask(task.id);
                  }
                }}
              >
                <IconTrash size={12} />
              </ActionIcon>
            </Tooltip>
          </Group>
        </Group>

        {/* Due date indicator */}
        {task.dueDate && (
          <Text size="xs" c="dimmed" mt="xs">
            Due: {new Date(task.dueDate).toLocaleDateString()}
          </Text>
        )}
      </Card>
    </Box>
  );
}

export function KanbanBoard({}: KanbanBoardProps) {
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [detailsTask, setDetailsTask] = useState<Task | null>(null);
  const [timeLoggerOpen, setTimeLoggerOpen] = useState(false);
  const [taskForTimeLog, setTaskForTimeLog] = useState<Task | null>(null);

  const {
    tasks,
    selectedFolder,
    searchQuery,
    filters,
    sort,
    updateTask,
    addTask,
    deleteTask,
  } = useAppStore();

  // Filter tasks based on current context
  let contextTasks = tasks;

  // Apply folder filter
  if (selectedFolder) {
    contextTasks = contextTasks.filter(task => task.folderId === selectedFolder);
  }

  // Apply search and filters
  const filteredTasks = filterTasks(contextTasks, searchQuery, filters);
  const sortedTasks = sortTasks(filteredTasks, sort);

  // Group tasks by status
  const tasksByStatus = {
    todo: sortedTasks.filter(task => task.status === 'todo'),
    'in-progress': sortedTasks.filter(task => task.status === 'in-progress'),
    'on-hold': sortedTasks.filter(task => task.status === 'on-hold'),
    done: sortedTasks.filter(task => task.status === 'done'),
  };

  const handleTaskStatusChange = (taskId: string, newStatus: TaskStatus) => {
    updateTask(taskId, { status: newStatus });
  };

  const handleAddTask = (status: TaskStatus) => {
    const statusLabels = {
      todo: 'Todo',
      'in-progress': 'In Progress',
      'on-hold': 'On Hold',
      done: 'Completed',
    };

    addTask({
      folderId: selectedFolder,
      title: `New ${statusLabels[status]} Task`,
      description: '',
      status: status,
      priority: 'medium',
      dueDate: null,
      tags: [],
      estimatedHours: null,
    });
  };

  const handleTimeLog = (task: Task) => {
    setTaskForTimeLog(task);
    setTimeLoggerOpen(true);
  };

  const columns = [
    {
      title: 'To Do',
      status: 'todo' as TaskStatus,
      color: 'blue',
      icon: IconClock,
      tasks: tasksByStatus.todo,
    },
    {
      title: 'In Progress',
      status: 'in-progress' as TaskStatus,
      color: 'orange',
      icon: IconPlayerPlay,
      tasks: tasksByStatus['in-progress'],
    },
    {
      title: 'On Hold',
      status: 'on-hold' as TaskStatus,
      color: 'yellow',
      icon: IconPlayerPause,
      tasks: tasksByStatus['on-hold'],
    },
    {
      title: 'Completed',
      status: 'done' as TaskStatus,
      color: 'green',
      icon: IconCircleCheck,
      tasks: tasksByStatus.done,
    },
  ];

  return (
    <>
      <Box p="md" style={{ width: '100%' }}>
        <Box 
          style={{ 
            display: 'flex',
            gap: '1rem',
            alignItems: 'flex-start',
            width: '100%',
            minHeight: 'calc(100vh - 250px)',
          }}
        >
          {columns.map((column) => (
            <KanbanColumn
              key={column.status}
              title={column.title}
              status={column.status}
              tasks={column.tasks}
              color={column.color}
              icon={column.icon}
              onTaskStatusChange={handleTaskStatusChange}
              onTaskEdit={setEditingTask}
              onTaskDetails={setDetailsTask}
              onTaskTimeLog={handleTimeLog}
              onAddTask={handleAddTask}
            />
          ))}
        </Box>
      </Box>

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
    </>
  );
}
