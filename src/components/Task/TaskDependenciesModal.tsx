import React, { useState, useEffect } from 'react';
import {
  Modal,
  Stack,
  Group,
  Text,
  Card,
  Badge,
  ActionIcon,
  Tooltip,
  Select,
  Button,
  Alert,
  Tabs,
  ScrollArea,
  Progress,
  Divider,
  SimpleGrid,
} from '@mantine/core';
import {
  IconLink,
  IconLinkOff,
  IconAlertTriangle,
  IconCheck,
  IconClock,
  IconArrowRight,
  IconBlockquote,
  IconTrendingUp,
  IconTarget,
  IconX,
  IconPlus,
} from '@tabler/icons-react';
import { useAppStore } from '../../store';
import { 
  isTaskBlocked, 
  getTaskDependencies, 
  getTaskDependents, 
  getIncompleteDependencies,
  getDependencyDescription,
  calculateDependencyProgress,
  getAvailableTasks,
  getBlockedTasks,
  getNextRecommendedTask
} from '../../lib/dependencies';
import type { Task } from '../../types';

interface TaskDependenciesModalProps {
  opened: boolean;
  onClose: () => void;
  initialTaskId?: string;
}

export function TaskDependenciesModal({ opened, onClose, initialTaskId }: TaskDependenciesModalProps) {
  const {
    tasks,
    addTaskDependency,
    removeTaskDependency,
    validateTaskDependency,
    getTaskDependencyInfo,
    autoUnblockTasks,
  } = useAppStore();

  const [selectedTaskId, setSelectedTaskId] = useState(initialTaskId || '');
  const [newDependencyId, setNewDependencyId] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'manage' | 'overview' | 'recommendations'>('manage');

  const selectedTask = tasks.find(t => t.id === selectedTaskId);
  const taskOptions = tasks.map(task => ({
    value: task.id,
    label: task.title,
    disabled: task.id === selectedTaskId,
  }));

  const dependencyInfo = selectedTask ? getTaskDependencyInfo(selectedTaskId) : null;
  const blockedTasks = getBlockedTasks(tasks);
  const availableTasks = getAvailableTasks(tasks);
  const nextRecommended = getNextRecommendedTask(tasks);

  // Available tasks that can be dependencies (not the selected task and not already dependencies)
  const availableDependencyOptions = tasks
    .filter(task => 
      task.id !== selectedTaskId && 
      !selectedTask?.dependsOn?.includes(task.id)
    )
    .map(task => ({
      value: task.id,
      label: task.title,
      group: task.status === 'done' ? 'Completed Tasks' : 'Incomplete Tasks',
    }));

  useEffect(() => {
    if (initialTaskId) {
      setSelectedTaskId(initialTaskId);
    }
  }, [initialTaskId]);

  useEffect(() => {
    setValidationError(null);
    setNewDependencyId('');
  }, [selectedTaskId]);

  const handleAddDependency = () => {
    if (!selectedTaskId || !newDependencyId) return;

    const validation = validateTaskDependency(selectedTaskId, newDependencyId);
    if (!validation.isValid) {
      setValidationError(validation.error || 'Invalid dependency');
      return;
    }

    addTaskDependency(selectedTaskId, newDependencyId);
    setNewDependencyId('');
    setValidationError(null);
  };

  const handleRemoveDependency = (dependencyTaskId: string) => {
    if (!selectedTaskId) return;
    removeTaskDependency(selectedTaskId, dependencyTaskId);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'red';
      case 'medium': return 'yellow';
      case 'low': return 'blue';
      default: return 'gray';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'done': return 'green';
      case 'in-progress': return 'blue';
      case 'on-hold': return 'orange';
      case 'todo': return 'gray';
      default: return 'gray';
    }
  };

  const TaskCard = ({ task, showActions = false, onRemove }: { 
    task: Task; 
    showActions?: boolean; 
    onRemove?: () => void;
  }) => (
    <Card withBorder p="sm">
      <Group justify="space-between" align="flex-start">
        <Stack gap="xs" style={{ flex: 1 }}>
          <Group gap="sm">
            <Text fw={500} size="sm" lineClamp={1}>{task.title}</Text>
            {isTaskBlocked(task, tasks) && (
              <Tooltip label="Blocked by dependencies">
                <IconAlertTriangle size={16} color="orange" />
              </Tooltip>
            )}
          </Group>
          
          <Group gap="xs">
            <Badge size="xs" color={getStatusColor(task.status)} variant="light">
              {task.status.replace('-', ' ')}
            </Badge>
            <Badge size="xs" color={getPriorityColor(task.priority)} variant="outline">
              {task.priority}
            </Badge>
            {task.dueDate && (
              <Group gap={4}>
                <IconClock size={12} />
                <Text size="xs" c="dimmed">
                  {new Date(task.dueDate).toLocaleDateString()}
                </Text>
              </Group>
            )}
          </Group>
        </Stack>

        {showActions && onRemove && (
          <Tooltip label="Remove dependency">
            <ActionIcon
              size="sm"
              variant="subtle"
              color="red"
              onClick={onRemove}
            >
              <IconX size={14} />
            </ActionIcon>
          </Tooltip>
        )}
      </Group>
    </Card>
  );

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="sm">
          <IconLink size={20} />
          <Text fw={600} size="lg">Task Dependencies</Text>
        </Group>
      }
      size="xl"
      scrollAreaComponent={ScrollArea.Autosize}
    >
      <Tabs value={activeTab} onChange={(value) => setActiveTab(value as any)} keepMounted={false}>
        <Tabs.List>
          <Tabs.Tab value="manage" leftSection={<IconLink size={16} />}>
            Manage Dependencies
          </Tabs.Tab>
          <Tabs.Tab value="overview" leftSection={<IconTrendingUp size={16} />}>
            Overview
          </Tabs.Tab>
          <Tabs.Tab value="recommendations" leftSection={<IconTarget size={16} />}>
            Recommendations
          </Tabs.Tab>
        </Tabs.List>

        {/* Manage Dependencies Tab */}
        <Tabs.Panel value="manage" pt="lg">
          <Stack gap="lg">
            {/* Task Selection */}
            <Card withBorder p="md">
              <Stack gap="md">
                <Text fw={600} size="md">Select Task</Text>
                <Select
                  placeholder="Choose a task to manage dependencies for"
                  data={taskOptions}
                  value={selectedTaskId}
                  onChange={(value) => setSelectedTaskId(value || '')}
                  searchable
                />
              </Stack>
            </Card>

            {selectedTask && (
              <>
                {/* Task Info */}
                <Card withBorder p="md">
                  <Stack gap="sm">
                    <Group justify="space-between">
                      <Text fw={600} size="md">{selectedTask.title}</Text>
                      <Group gap="xs">
                        <Badge color={getStatusColor(selectedTask.status)} variant="light">
                          {selectedTask.status.replace('-', ' ')}
                        </Badge>
                        {dependencyInfo?.isBlocked && (
                          <Badge color="orange" variant="light" leftSection={<IconAlertTriangle size={12} />}>
                            Blocked
                          </Badge>
                        )}
                      </Group>
                    </Group>
                    
                    {dependencyInfo && (
                      <Text size="sm" c="dimmed">
                        {getDependencyDescription(selectedTask, tasks)}
                      </Text>
                    )}

                    {dependencyInfo && dependencyInfo.dependencies.length > 0 && (
                      <Progress
                        value={calculateDependencyProgress(selectedTask, tasks)}
                        size="sm"
                        color={dependencyInfo.isBlocked ? 'orange' : 'green'}
                        label={`${calculateDependencyProgress(selectedTask, tasks)}% dependencies completed`}
                      />
                    )}
                  </Stack>
                </Card>

                {/* Add New Dependency */}
                <Card withBorder p="md">
                  <Stack gap="md">
                    <Text fw={600} size="md">Add Dependency</Text>
                    <Text size="sm" c="dimmed">
                      Select a task that must be completed before "{selectedTask.title}" can be started.
                    </Text>
                    
                    {validationError && (
                      <Alert color="red" icon={<IconX size={16} />}>
                        {validationError}
                      </Alert>
                    )}

                    <Group gap="sm">
                      <Select
                        placeholder="Choose a dependency task"
                        data={availableDependencyOptions}
                        value={newDependencyId}
                        onChange={(value) => setNewDependencyId(value || '')}
                        searchable
                        style={{ flex: 1 }}
                      />
                      <Button
                        onClick={handleAddDependency}
                        disabled={!newDependencyId}
                        leftSection={<IconPlus size={16} />}
                      >
                        Add
                      </Button>
                    </Group>
                  </Stack>
                </Card>

                {/* Current Dependencies */}
                {dependencyInfo && dependencyInfo.dependencies.length > 0 && (
                  <Card withBorder p="md">
                    <Stack gap="md">
                      <Text fw={600} size="md">Current Dependencies</Text>
                      <Text size="sm" c="dimmed">
                        These tasks must be completed before "{selectedTask.title}" can be started.
                      </Text>
                      
                      <Stack gap="sm">
                        {dependencyInfo.dependencies.map((dep) => (
                          <TaskCard
                            key={dep.id}
                            task={dep}
                            showActions
                            onRemove={() => handleRemoveDependency(dep.id)}
                          />
                        ))}
                      </Stack>
                    </Stack>
                  </Card>
                )}

                {/* Tasks Depending on This */}
                {dependencyInfo && dependencyInfo.dependents.length > 0 && (
                  <Card withBorder p="md">
                    <Stack gap="md">
                      <Text fw={600} size="md">Tasks Waiting on This</Text>
                      <Text size="sm" c="dimmed">
                        These tasks are blocked until "{selectedTask.title}" is completed.
                      </Text>
                      
                      <Stack gap="sm">
                        {dependencyInfo.dependents.map((dependent) => (
                          <TaskCard key={dependent.id} task={dependent} />
                        ))}
                      </Stack>
                    </Stack>
                  </Card>
                )}
              </>
            )}
          </Stack>
        </Tabs.Panel>

        {/* Overview Tab */}
        <Tabs.Panel value="overview" pt="lg">
          <Stack gap="lg">
            {/* Statistics */}
            <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
              <Card withBorder p="md" ta="center">
                <Stack gap="xs">
                  <IconCheck size={32} color="green" style={{ margin: '0 auto' }} />
                  <Text size="xl" fw={700} c="green">{availableTasks.length}</Text>
                  <Text size="sm" c="dimmed">Available Tasks</Text>
                </Stack>
              </Card>

              <Card withBorder p="md" ta="center">
                <Stack gap="xs">
                  <IconAlertTriangle size={32} color="orange" style={{ margin: '0 auto' }} />
                  <Text size="xl" fw={700} c="orange">{blockedTasks.length}</Text>
                  <Text size="sm" c="dimmed">Blocked Tasks</Text>
                </Stack>
              </Card>

              <Card withBorder p="md" ta="center">
                <Stack gap="xs">
                  <IconLink size={32} color="blue" style={{ margin: '0 auto' }} />
                  <Text size="xl" fw={700} c="blue">
                    {tasks.filter(t => t.dependsOn && t.dependsOn.length > 0).length}
                  </Text>
                  <Text size="sm" c="dimmed">Tasks with Dependencies</Text>
                </Stack>
              </Card>
            </SimpleGrid>

            {/* Blocked Tasks */}
            {blockedTasks.length > 0 && (
              <Card withBorder p="md">
                <Stack gap="md">
                  <Group justify="space-between">
                    <Text fw={600} size="md">Blocked Tasks</Text>
                    <Button
                      size="sm"
                      variant="light"
                      onClick={autoUnblockTasks}
                      leftSection={<IconLinkOff size={16} />}
                    >
                      Auto-Unblock
                    </Button>
                  </Group>
                  
                  <Stack gap="sm">
                    {blockedTasks.slice(0, 5).map((task) => (
                      <Card key={task.id} withBorder p="sm" bg="orange.0">
                        <Group justify="space-between">
                          <Stack gap="xs" style={{ flex: 1 }}>
                            <Text fw={500} size="sm">{task.title}</Text>
                            <Text size="xs" c="dimmed">
                              {getDependencyDescription(task, tasks)}
                            </Text>
                          </Stack>
                          <Button
                            size="xs"
                            variant="light"
                            onClick={() => setSelectedTaskId(task.id)}
                          >
                            Manage
                          </Button>
                        </Group>
                      </Card>
                    ))}
                    
                    {blockedTasks.length > 5 && (
                      <Text size="sm" c="dimmed" ta="center">
                        ... and {blockedTasks.length - 5} more blocked tasks
                      </Text>
                    )}
                  </Stack>
                </Stack>
              </Card>
            )}

            {/* Available Tasks */}
            {availableTasks.length > 0 && (
              <Card withBorder p="md">
                <Stack gap="md">
                  <Text fw={600} size="md">Available Tasks (Ready to Start)</Text>
                  
                  <Stack gap="sm">
                    {availableTasks.slice(0, 5).map((task) => (
                      <TaskCard key={task.id} task={task} />
                    ))}
                    
                    {availableTasks.length > 5 && (
                      <Text size="sm" c="dimmed" ta="center">
                        ... and {availableTasks.length - 5} more available tasks
                      </Text>
                    )}
                  </Stack>
                </Stack>
              </Card>
            )}
          </Stack>
        </Tabs.Panel>

        {/* Recommendations Tab */}
        <Tabs.Panel value="recommendations" pt="lg">
          <Stack gap="lg">
            {/* Next Recommended Task */}
            {nextRecommended && (
              <Card withBorder p="md" bg="blue.0">
                <Stack gap="md">
                  <Group gap="sm">
                    <IconTarget size={20} color="blue" />
                    <Text fw={600} size="md" c="blue">Recommended Next Task</Text>
                  </Group>
                  
                  <TaskCard task={nextRecommended} />
                  
                  <Text size="sm" c="dimmed">
                    This task is recommended based on priority, due date, and how many other tasks depend on it.
                  </Text>
                </Stack>
              </Card>
            )}

            {/* Dependency Tips */}
            <Card withBorder p="md">
              <Stack gap="md">
                <Text fw={600} size="md">Dependency Management Tips</Text>
                
                <Stack gap="sm">
                  <Group gap="sm" align="flex-start">
                    <IconCheck size={16} color="green" style={{ marginTop: 2 }} />
                    <Text size="sm">
                      <strong>Break down large tasks:</strong> Create smaller, specific tasks that can be completed independently.
                    </Text>
                  </Group>
                  
                  <Group gap="sm" align="flex-start">
                    <IconCheck size={16} color="green" style={{ marginTop: 2 }} />
                    <Text size="sm">
                      <strong>Minimize dependencies:</strong> Only add dependencies that are truly necessary to avoid bottlenecks.
                    </Text>
                  </Group>
                  
                  <Group gap="sm" align="flex-start">
                    <IconCheck size={16} color="green" style={{ marginTop: 2 }} />
                    <Text size="sm">
                      <strong>Parallel work:</strong> Look for tasks that can be worked on simultaneously by different people.
                    </Text>
                  </Group>
                  
                  <Group gap="sm" align="flex-start">
                    <IconCheck size={16} color="green" style={{ marginTop: 2 }} />
                    <Text size="sm">
                      <strong>Regular review:</strong> Periodically review and remove dependencies that are no longer needed.
                    </Text>
                  </Group>
                </Stack>
              </Stack>
            </Card>

            {/* Quick Actions */}
            <Card withBorder p="md">
              <Stack gap="md">
                <Text fw={600} size="md">Quick Actions</Text>
                
                <Group gap="sm">
                  <Button
                    variant="light"
                    leftSection={<IconLinkOff size={16} />}
                    onClick={autoUnblockTasks}
                  >
                    Auto-Unblock Tasks
                  </Button>
                  
                  <Button
                    variant="outline"
                    leftSection={<IconTrendingUp size={16} />}
                    onClick={() => setActiveTab('overview')}
                  >
                    View Overview
                  </Button>
                </Group>
              </Stack>
            </Card>
          </Stack>
        </Tabs.Panel>
      </Tabs>
    </Modal>
  );
}
