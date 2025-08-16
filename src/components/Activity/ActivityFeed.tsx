import React from 'react';
import {
  Stack,
  Group,
  Text,
  Badge,
  Box,
  ScrollArea,
  Divider,
  ActionIcon,
  Tooltip,
} from '@mantine/core';
import {
  IconClockPlus,
  IconEdit,
  IconFlag,
  IconArrowRight,
  IconFolder,
  IconCalendar,
  IconPlus,
  IconClock,
} from '@tabler/icons-react';
import { formatDistanceToNow } from 'date-fns';
import { useAppStore } from '../../store';
import type { Activity, ActivityType } from '../../types';

interface ActivityFeedProps {
  taskId?: string;
  limit?: number;
  showTaskNames?: boolean;
}

const getActivityIcon = (type: ActivityType) => {
  switch (type) {
    case 'task-created':
      return <IconPlus size={16} color="green" />;
    case 'task-updated':
      return <IconEdit size={16} color="blue" />;
    case 'status-changed':
      return <IconArrowRight size={16} color="orange" />;
    case 'priority-changed':
      return <IconFlag size={16} color="red" />;
    case 'folder-moved':
      return <IconFolder size={16} color="purple" />;
    case 'due-date-changed':
      return <IconCalendar size={16} color="cyan" />;
    case 'time-logged':
      return <IconClock size={16} color="green" />;
    case 'comment-added':
      return <IconClockPlus size={16} color="blue" />;
    default:
      return <IconEdit size={16} color="gray" />;
  }
};

const getActivityColor = (type: ActivityType) => {
  switch (type) {
    case 'task-created':
      return 'green';
    case 'task-updated':
      return 'blue';
    case 'status-changed':
      return 'orange';
    case 'priority-changed':
      return 'red';
    case 'folder-moved':
      return 'purple';
    case 'due-date-changed':
      return 'cyan';
    case 'time-logged':
      return 'teal';
    case 'comment-added':
      return 'blue';
    default:
      return 'gray';
  }
};

export function ActivityFeed({ taskId, limit, showTaskNames = false }: ActivityFeedProps) {
  const { activities, tasks } = useAppStore();

  // Filter activities
  let filteredActivities = taskId 
    ? activities.filter(activity => activity.taskId === taskId)
    : activities;

  // Sort by most recent first
  filteredActivities = filteredActivities.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  // Apply limit if specified
  if (limit) {
    filteredActivities = filteredActivities.slice(0, limit);
  }

  if (filteredActivities.length === 0) {
    return (
      <Box p="md" style={{ textAlign: 'center' }}>
        <Text size="sm" c="dimmed">
          No activity to show
        </Text>
      </Box>
    );
  }

  return (
    <ScrollArea h={taskId ? 300 : 400}>
      <Stack gap="sm" p="md">
        {filteredActivities.map((activity, index) => {
          const task = tasks.find(t => t.id === activity.taskId);
          const isLast = index === filteredActivities.length - 1;

          return (
            <Box key={activity.id}>
              <Group gap="sm" align="flex-start">
                <Box mt={2}>
                  {getActivityIcon(activity.type)}
                </Box>
                
                <Stack gap="xs" style={{ flex: 1 }}>
                  <Group justify="space-between" align="flex-start">
                    <Stack gap={2} style={{ flex: 1 }}>
                      {showTaskNames && task && (
                        <Text size="xs" fw={500} c="dimmed">
                          {task.title}
                        </Text>
                      )}
                      
                      <Text size="sm">
                        {activity.content}
                      </Text>
                      
                      {activity.durationMinutes && (
                        <Badge 
                          variant="light" 
                          color={getActivityColor(activity.type)}
                          size="xs"
                        >
                          {activity.durationMinutes}m
                        </Badge>
                      )}
                    </Stack>
                    
                    <Tooltip label={new Date(activity.createdAt).toLocaleString()}>
                      <Text size="xs" c="dimmed" style={{ whiteSpace: 'nowrap' }}>
                        {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                      </Text>
                    </Tooltip>
                  </Group>
                  
                  {(activity.oldValue || activity.newValue) && (
                    <Group gap="xs" align="center">
                      {activity.oldValue && (
                        <Badge variant="light" color="gray" size="xs">
                          {activity.oldValue}
                        </Badge>
                      )}
                      {activity.oldValue && activity.newValue && (
                        <IconArrowRight size={12} color="gray" />
                      )}
                      {activity.newValue && (
                        <Badge variant="light" color={getActivityColor(activity.type)} size="xs">
                          {activity.newValue}
                        </Badge>
                      )}
                    </Group>
                  )}
                </Stack>
              </Group>
              
              {!isLast && <Divider mt="sm" />}
            </Box>
          );
        })}
      </Stack>
    </ScrollArea>
  );
}
