import React, { useState } from 'react';
import {
  Modal,
  Stack,
  Group,
  Text,
  Badge,
  Button,
  Tabs,
  ActionIcon,
  Divider,
  Box,
  Textarea,
  Alert,
} from '@mantine/core';
import {
  IconEdit,
  IconClock,
  IconActivity,
  IconCalendar,
  IconFlag,
  IconFolder,
  IconTag,
  IconX,
  IconClockPlus,
  IconInfoCircle,
} from '@tabler/icons-react';
import { formatDistanceToNow } from 'date-fns';
import { useAppStore } from '../../store';
import { ActivityFeed } from '../Activity/ActivityFeed';
import { TimeLogger } from '../Activity/TimeLogger';
import { TaskEditModal } from './TaskEditModal';
import { formatDate, getTaskPriorityColor, getTaskStatusColor, isTaskOverdue } from '../../lib/utils';
import type { Task } from '../../types';

interface TaskDetailsModalProps {
  task: Task | null;
  opened: boolean;
  onClose: () => void;
}

export function TaskDetailsModal({ task, opened, onClose }: TaskDetailsModalProps) {
  const { folders, activities, updateTask } = useAppStore();
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [timeLoggerOpen, setTimeLoggerOpen] = useState(false);
  const [newComment, setNewComment] = useState('');

  if (!task) return null;

  const folder = folders.find(f => f.id === task.folderId);
  const taskActivities = activities
    .filter(activity => activity.taskId === task.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Calculate total time logged
  const totalTimeLogged = taskActivities
    .filter(activity => activity.type === 'time-logged')
    .reduce((total, activity) => total + (activity.durationMinutes || 0), 0);

  const isOverdue = isTaskOverdue(task);

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    
    // Add comment as activity
    // Note: In a real app, you'd have a proper comment system
    // For now, we'll simulate it as an activity
    setNewComment('');
  };

  return (
    <>
      <Modal
        opened={opened}
        onClose={onClose}
        size="xl"
        title={
          <Group justify="space-between" w="100%">
            <Text fw={600} size="lg" style={{ flex: 1 }}>
              Task Details
            </Text>
            <Group gap="sm">
              <ActionIcon
                variant="light"
                onClick={() => setEditModalOpen(true)}
                title="Edit task"
              >
                <IconEdit size={16} />
              </ActionIcon>
              <ActionIcon
                variant="light"
                onClick={() => setTimeLoggerOpen(true)}
                title="Log time"
              >
                <IconClockPlus size={16} />
              </ActionIcon>
            </Group>
          </Group>
        }
      >
        <Stack gap="lg">
          {/* Task Header */}
          <Box>
            <Group justify="space-between" align="flex-start" mb="md">
              <Stack gap="xs" style={{ flex: 1 }}>
                <Text size="xl" fw={600}>
                  {task.title}
                </Text>
                
                <Group gap="sm">
                  <Badge 
                    color={getTaskStatusColor(task.status)}
                    variant="light"
                  >
                    {task.status}
                  </Badge>
                  
                  <Badge 
                    color={getTaskPriorityColor(task.priority)}
                    variant="light"
                  >
                    {task.priority} priority
                  </Badge>
                  
                  {isOverdue && (
                    <Badge color="red" variant="filled">
                      Overdue
                    </Badge>
                  )}
                </Group>
              </Stack>
            </Group>

            {/* Key Information */}
            <Stack gap="sm">
              <Group gap="lg">
                <Group gap="xs">
                  <IconFolder size={16} color="gray" />
                  <Text size="sm" c="dimmed">
                    {folder?.name || 'No Folder'}
                  </Text>
                </Group>
                
                {task.dueDate && (
                  <Group gap="xs">
                    <IconCalendar size={16} color="gray" />
                    <Text size="sm" c={isOverdue ? 'red' : 'dimmed'}>
                      Due {formatDate(task.dueDate)}
                    </Text>
                  </Group>
                )}
                
                <Group gap="xs">
                  <IconClock size={16} color="gray" />
                  <Text size="sm" c="dimmed">
                    {Math.floor(totalTimeLogged / 60)}h {totalTimeLogged % 60}m logged
                  </Text>
                </Group>
              </Group>

              {task.tags.length > 0 && (
                <Group gap="xs">
                  <IconTag size={16} color="gray" />
                  <Group gap="xs">
                    {task.tags.map(tag => (
                      <Badge key={tag} variant="outline" size="sm">
                        {tag}
                      </Badge>
                    ))}
                  </Group>
                </Group>
              )}

              {task.estimatedHours && (
                <Group gap="xs">
                  <IconClock size={16} color="gray" />
                  <Text size="sm" c="dimmed">
                    Estimated: {task.estimatedHours}h
                    {totalTimeLogged > 0 && (
                      <Text span c={totalTimeLogged > task.estimatedHours * 60 ? 'red' : 'green'}>
                        {' '}({totalTimeLogged > task.estimatedHours * 60 ? '+' : ''}{Math.round((totalTimeLogged - task.estimatedHours * 60) / 60 * 10) / 10}h)
                      </Text>
                    )}
                  </Text>
                </Group>
              )}
            </Stack>
          </Box>

          <Divider />

          {/* Description */}
          {task.description && (
            <Box>
              <Text fw={500} mb="sm">Description</Text>
              <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>
                {task.description}
              </Text>
            </Box>
          )}

          {/* Tabs for Activity and Details */}
          <Tabs defaultValue="activity">
            <Tabs.List>
              <Tabs.Tab value="activity" leftSection={<IconActivity size={16} />}>
                Activity
                <Badge size="xs" variant="light" ml="xs">
                  {taskActivities.length}
                </Badge>
              </Tabs.Tab>
              <Tabs.Tab value="details" leftSection={<IconInfoCircle size={16} />}>
                Details
              </Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="activity" pt="lg">
              <Stack gap="md">
                {/* Quick Time Log */}
                <Group justify="space-between">
                  <Text fw={500}>Recent Activity</Text>
                  <Button
                    size="xs"
                    variant="light"
                    leftSection={<IconClockPlus size={14} />}
                    onClick={() => setTimeLoggerOpen(true)}
                  >
                    Log Time
                  </Button>
                </Group>

                {/* Activity Feed */}
                <Box style={{ maxHeight: 300, overflow: 'hidden' }}>
                  <ActivityFeed taskId={task.id} limit={20} />
                </Box>
              </Stack>
            </Tabs.Panel>

            <Tabs.Panel value="details" pt="lg">
              <Stack gap="md">
                <Group justify="space-between">
                  <Text fw={500}>Task Metadata</Text>
                </Group>
                
                <Stack gap="sm">
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">Created</Text>
                    <Text size="sm">{formatDistanceToNow(new Date(task.createdAt), { addSuffix: true })}</Text>
                  </Group>
                  
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">Last Updated</Text>
                    <Text size="sm">{formatDistanceToNow(new Date(task.updatedAt), { addSuffix: true })}</Text>
                  </Group>
                  
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">Task ID</Text>
                    <Text size="sm" ff="monospace">{task.id}</Text>
                  </Group>

                  {task.estimatedHours && totalTimeLogged > 0 && (
                    <>
                      <Divider />
                      <Text fw={500} size="sm">Time Tracking Summary</Text>
                      
                      <Group justify="space-between">
                        <Text size="sm" c="dimmed">Estimated</Text>
                        <Text size="sm">{task.estimatedHours}h</Text>
                      </Group>
                      
                      <Group justify="space-between">
                        <Text size="sm" c="dimmed">Logged</Text>
                        <Text size="sm">{Math.floor(totalTimeLogged / 60)}h {totalTimeLogged % 60}m</Text>
                      </Group>
                      
                      <Group justify="space-between">
                        <Text size="sm" c="dimmed">Variance</Text>
                        <Text 
                          size="sm" 
                          c={totalTimeLogged > task.estimatedHours * 60 ? 'red' : 'green'}
                        >
                          {totalTimeLogged > task.estimatedHours * 60 ? '+' : ''}
                          {Math.round((totalTimeLogged - task.estimatedHours * 60) / 60 * 10) / 10}h
                        </Text>
                      </Group>

                      {totalTimeLogged > task.estimatedHours * 60 && (
                        <Alert variant="light" color="orange" mt="sm">
                          <Text size="sm">
                            This task has exceeded its estimated time by {Math.round((totalTimeLogged - task.estimatedHours * 60) / 60 * 10) / 10} hours.
                          </Text>
                        </Alert>
                      )}
                    </>
                  )}
                </Stack>
              </Stack>
            </Tabs.Panel>
          </Tabs>

          {/* Action Buttons */}
          <Group justify="flex-end" mt="lg">
            <Button variant="default" onClick={onClose}>
              Close
            </Button>
            <Button 
              onClick={() => setEditModalOpen(true)}
              leftSection={<IconEdit size={16} />}
            >
              Edit Task
            </Button>
          </Group>
        </Stack>
      </Modal>

      {/* Edit Modal */}
      <TaskEditModal
        task={task}
        opened={editModalOpen}
        onClose={() => setEditModalOpen(false)}
      />

      {/* Time Logger */}
      <TimeLogger
        taskId={task.id}
        opened={timeLoggerOpen}
        onClose={() => setTimeLoggerOpen(false)}
      />
    </>
  );
}
