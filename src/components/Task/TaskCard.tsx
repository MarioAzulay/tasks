import React from 'react';
import { 
  Card,
  Group,
  Stack,
  Text,
  Badge,
  ActionIcon
} from '@mantine/core';
import { 
  IconClock, 
  IconCalendar, 
  IconAlertCircle, 
  IconCircleCheck, 
  IconCircle,
  IconPlayerPlay,
  IconPlayerPause,
  IconTag,
  IconClockPlus,
  IconLink
} from '@tabler/icons-react';
import type { Task } from '../../types';
import { useAppStore } from '../../store';
import { formatDate, getTaskPriorityColor, getTaskStatusColor, isTaskOverdue } from '../../lib/utils';
import { isTaskBlocked, getDependencyDescription } from '../../lib/dependencies';

interface TaskCardProps {
  task: Task;
  isSelected?: boolean;
  onSelect?: (id: string, multi?: boolean) => void;
  onEdit?: (task: Task) => void;
  onTimeLog?: (task: Task) => void;
  onViewDetails?: (task: Task) => void;
}

export function TaskCard({ task, isSelected, onSelect, onEdit, onTimeLog, onViewDetails }: TaskCardProps) {
  const { updateTask, tasks } = useAppStore();
  const isOverdue = isTaskOverdue(task);
  const isBlocked = isTaskBlocked(task, tasks);
  const dependencyDesc = getDependencyDescription(task, tasks);

  const handleStatusChange = (status: Task['status']) => {
    updateTask(task.id, { status });
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // Prevent click if clicking on action buttons
    if ((e.target as HTMLElement).closest('.task-action-button')) {
      return;
    }

    if (e.ctrlKey || e.metaKey) {
      // Multi-select mode with modifier key
      onSelect?.(task.id, true);
    } else if (e.shiftKey && onSelect) {
      // TODO: Implement range selection
      onSelect(task.id);
    } else if (onSelect && (isSelected || e.detail > 1)) {
      // Single select mode or double-click
      if (e.detail > 1) {
        // Double-click opens details modal
        onViewDetails?.(task);
      } else {
        // Single click toggles selection
        onSelect(task.id);
      }
    } else if (e.detail > 1) {
      // Double-click opens details modal
      onViewDetails?.(task);
    } else {
      // Default behavior: open edit modal on single click when no selection mode
      onEdit?.(task);
    }
  };

  const getStatusIcon = () => {
    switch (task.status) {
      case 'done':
        return <IconCircleCheck size={16} style={{ color: 'var(--mantine-color-green-6)' }} />;
      case 'in-progress':
        return <IconPlayerPlay size={16} style={{ color: 'var(--mantine-color-orange-6)' }} />;
      case 'on-hold':
        return <IconPlayerPause size={16} style={{ color: 'var(--mantine-color-yellow-6)' }} />;
      case 'todo':
        return <IconCircle size={16} style={{ color: 'var(--mantine-color-blue-6)' }} />;
      default:
        return <IconCircle size={16} style={{ color: 'var(--mantine-color-gray-6)' }} />;
    }
  };

  return (
    <Card
      shadow="sm"
      padding="md"
      radius="md"
      withBorder
      style={{ 
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        backgroundColor: isSelected 
          ? 'var(--mantine-color-blue-light)' 
          : isOverdue 
            ? 'var(--mantine-color-red-light)' 
            : undefined,
        borderColor: isOverdue ? 'var(--mantine-color-red-3)' : undefined
      }}
      onClick={handleCardClick}
    >
      <Stack gap="sm">
        {/* Header */}
        <Group justify="space-between" align="flex-start">
          <Group gap="sm" style={{ flex: 1, minWidth: 0 }}>
            <ActionIcon
              variant="subtle"
              size="sm"
              className="task-action-button"
              onClick={(e) => {
                e.stopPropagation();
                const nextStatus = task.status === 'todo' ? 'in-progress' : 
                                task.status === 'in-progress' ? 'on-hold' :
                                task.status === 'on-hold' ? 'done' : 'todo';
                handleStatusChange(nextStatus);
              }}
            >
              {getStatusIcon()}
            </ActionIcon>
            <Text 
              fw={500} 
              size="sm" 
              lineClamp={2}
              td={task.status === 'done' ? 'line-through' : undefined}
              c={task.status === 'done' ? 'dimmed' : undefined}
              style={{ flex: 1 }}
            >
              {task.title}
            </Text>
          </Group>
          
          <Group gap="xs">
            <Badge 
              color={getTaskPriorityColor(task.priority)}
              size="sm"
              variant="light"
            >
              {task.priority}
            </Badge>
            
            {onTimeLog && (
              <ActionIcon
                variant="subtle"
                size="xs"
                className="task-action-button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTimeLog(task);
                }}
                title="Log time"
              >
                <IconClockPlus size={12} />
              </ActionIcon>
            )}
          </Group>
        </Group>

        {/* Description */}
        {task.description && (
          <Text size="xs" c="dimmed" lineClamp={2}>
            {task.description}
          </Text>
        )}

        {/* Tags */}
        {task.tags.length > 0 && (
          <Group gap="xs">
            <IconTag size={12} style={{ color: 'var(--mantine-color-gray-5)' }} />
            <Group gap="xs">
              {task.tags.slice(0, 3).map(tag => (
                <Badge key={tag} variant="outline" size="xs">
                  {tag}
                </Badge>
              ))}
              {task.tags.length > 3 && (
                <Text size="xs" c="dimmed">
                  +{task.tags.length - 3}
                </Text>
              )}
            </Group>
          </Group>
        )}

        {/* Dependencies */}
        {(task.dependsOn && task.dependsOn.length > 0) && (
          <Group gap="xs" align="center">
            <IconLink size={12} style={{ color: isBlocked ? 'var(--mantine-color-orange-6)' : 'var(--mantine-color-green-6)' }} />
            <Text size="xs" c={isBlocked ? 'orange' : 'dimmed'}>
              {dependencyDesc}
            </Text>
            {isBlocked && (
              <Badge size="xs" color="orange" variant="light">
                Blocked
              </Badge>
            )}
          </Group>
        )}

        {/* Footer */}
        <Group justify="space-between" align="center">
          <Group gap="sm">
            {task.dueDate && (
              <Group 
                gap="xs"
                c={isOverdue ? 'red' : 'dimmed'}
                style={{ fontWeight: isOverdue ? 500 : undefined }}
              >
                <IconCalendar size={12} />
                <Text size="xs">{formatDate(task.dueDate)}</Text>
                {isOverdue && <IconAlertCircle size={12} />}
              </Group>
            )}
            
            {task.estimatedHours && (
              <Group gap="xs" c="dimmed">
                <IconClock size={12} />
                <Text size="xs">{task.estimatedHours}h</Text>
              </Group>
            )}
          </Group>

          <Badge 
            color={getTaskStatusColor(task.status)}
            size="sm"
            variant="light"
            tt="capitalize"
          >
            {task.status.replace('-', ' ')}
          </Badge>
        </Group>
      </Stack>
    </Card>
  );
}