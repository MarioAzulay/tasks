import React, { useState } from 'react';
import {
  Stack,
  Group,
  Text,
  Button,
  Tabs,
  ActionIcon,
  Badge,
  Box,
  Divider,
} from '@mantine/core';
import {
  IconActivity,
  IconClock,
  IconX,
  IconClockPlus,
  IconFilter,
} from '@tabler/icons-react';
import { ActivityFeed } from './ActivityFeed';
import { TimeLogger } from './TimeLogger';
import { useAppStore } from '../../store';
import type { ActivityType } from '../../types';

interface ActivityPanelProps {
  opened: boolean;
  onClose: () => void;
  isMobile?: boolean;
}

export function ActivityPanel({ opened, onClose, isMobile = false }: ActivityPanelProps) {
  const { activities, selectedTasks, tasks } = useAppStore();
  const [timeLoggerOpen, setTimeLoggerOpen] = useState(false);
  const [selectedTaskForTimer, setSelectedTaskForTimer] = useState<string | null>(null);
  const [activityFilter, setActivityFilter] = useState<ActivityType | 'all'>('all');

  if (!opened) return null;

  // Get recent activities (last 50)
  const recentActivities = activities
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 50);

  // Get activities for selected tasks
  const selectedTaskActivities = selectedTasks.length > 0 
    ? activities.filter(activity => selectedTasks.includes(activity.taskId))
    : [];

  // Calculate total time logged today
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const timeLoggedToday = activities
    .filter(activity => 
      activity.type === 'time-logged' && 
      new Date(activity.createdAt) >= today
    )
    .reduce((total, activity) => total + (activity.durationMinutes || 0), 0);

  const handleLogTime = (taskId?: string) => {
    if (taskId) {
      setSelectedTaskForTimer(taskId);
    } else if (selectedTasks.length === 1) {
      setSelectedTaskForTimer(selectedTasks[0]);
    } else {
      // Show selection modal or use first task
      setSelectedTaskForTimer(selectedTasks[0] || null);
    }
    setTimeLoggerOpen(true);
  };

  return (
    <Box
      style={{
        position: 'fixed',
        top: isMobile ? 0 : 60,
        right: 0,
        width: isMobile ? '100%' : 350,
        height: isMobile ? '100vh' : 'calc(100vh - 60px)',
        backgroundColor: 'var(--mantine-color-body)',
        borderLeft: isMobile ? 'none' : '1px solid var(--mantine-color-default-border)',
        zIndex: isMobile ? 200 : 100, // Higher z-index on mobile to overlay everything
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <Group justify="space-between" p="md" style={{ borderBottom: '1px solid var(--mantine-color-default-border)' }}>
        <Group gap="sm">
          <IconActivity size={20} />
          <Text fw={600} size="lg">
            Activity
          </Text>
        </Group>
        <ActionIcon variant="subtle" onClick={onClose}>
          <IconX size={16} />
        </ActionIcon>
      </Group>

      {/* Quick Stats */}
      <Box p="md" style={{ borderBottom: '1px solid var(--mantine-color-default-border)' }}>
        <Group justify="space-between" mb="sm">
          <Text size="sm" fw={500}>Today's Activity</Text>
          {selectedTasks.length > 0 && (
            <Button 
              size="xs" 
              variant="light"
              leftSection={<IconClockPlus size={14} />}
              onClick={() => handleLogTime()}
            >
              Log Time
            </Button>
          )}
        </Group>
        
        <Group gap="md">
          <Badge variant="light" color="teal" size="lg">
            <Group gap={4}>
              <IconClock size={12} />
              {Math.floor(timeLoggedToday / 60)}h {timeLoggedToday % 60}m
            </Group>
          </Badge>
          
          <Badge variant="light" color="blue" size="lg">
            {recentActivities.length} activities
          </Badge>
        </Group>
      </Box>

      {/* Tabs */}
      <Tabs defaultValue="all" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Tabs.List grow px="md">
          <Tabs.Tab value="all">
            All Activity
            <Badge size="xs" variant="light" ml="xs">
              {recentActivities.length}
            </Badge>
          </Tabs.Tab>
          {selectedTasks.length > 0 && (
            <Tabs.Tab value="selected">
              Selected
              <Badge size="xs" variant="light" ml="xs">
                {selectedTaskActivities.length}
              </Badge>
            </Tabs.Tab>
          )}
        </Tabs.List>

        <Box style={{ flex: 1, overflow: 'hidden' }}>
          <Tabs.Panel value="all" style={{ height: '100%' }}>
            <ActivityFeed 
              limit={50} 
              showTaskNames={true}
            />
          </Tabs.Panel>

          {selectedTasks.length > 0 && (
            <Tabs.Panel value="selected" style={{ height: '100%' }}>
              <Stack gap="sm" p="md">
                <Text size="sm" c="dimmed">
                  Activities for {selectedTasks.length} selected task{selectedTasks.length !== 1 ? 's' : ''}
                </Text>
                <Divider />
              </Stack>
              <ActivityFeed 
                taskId={selectedTasks.length === 1 ? selectedTasks[0] : undefined}
                showTaskNames={selectedTasks.length > 1}
              />
            </Tabs.Panel>
          )}
        </Box>
      </Tabs>

      {/* Time Logger Modal */}
      {selectedTaskForTimer && (
        <TimeLogger
          taskId={selectedTaskForTimer}
          opened={timeLoggerOpen}
          onClose={() => {
            setTimeLoggerOpen(false);
            setSelectedTaskForTimer(null);
          }}
        />
      )}
    </Box>
  );
}
