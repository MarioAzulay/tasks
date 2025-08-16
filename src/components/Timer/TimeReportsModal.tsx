import React, { useState } from 'react';
import {
  Modal,
  Stack,
  Group,
  Text,
  Card,
  SimpleGrid,
  Progress,
  Badge,
  Select,
  Divider,
  ScrollArea,
  Tabs,
  Table,
  ActionIcon,
  Tooltip,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import {
  IconClock,
  IconTarget,
  IconTrendingUp,
  IconCalendar,
  IconChartBar,
  IconList,
  IconEye,
} from '@tabler/icons-react';
import { useAppStore } from '../../store';
import { formatDate } from '../../lib/utils';

interface TimeReportsModalProps {
  opened: boolean;
  onClose: () => void;
}

export function TimeReportsModal({ opened, onClose }: TimeReportsModalProps) {
  const { tasks, activities, timerSessions, timeEntries } = useAppStore();
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [selectedTaskId, setSelectedTaskId] = useState<string>('all');
  const [dateRange, setDateRange] = useState<{ start: Date | null; end: Date | null }>({
    start: null,
    end: null,
  });

  const taskOptions = [
    { value: 'all', label: 'All Tasks' },
    ...tasks.map(task => ({ value: task.id, label: task.title }))
  ];

  const periodOptions = [
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'custom', label: 'Custom Range' },
  ];

  const getDateRangeForPeriod = (period: string) => {
    const now = new Date();
    const start = new Date();
    const end = new Date();

    switch (period) {
      case 'today':
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        break;
      case 'week':
        const dayOfWeek = now.getDay();
        start.setDate(now.getDate() - dayOfWeek);
        start.setHours(0, 0, 0, 0);
        end.setDate(start.getDate() + 6);
        end.setHours(23, 59, 59, 999);
        break;
      case 'month':
        start.setDate(1);
        start.setHours(0, 0, 0, 0);
        end.setMonth(start.getMonth() + 1, 0);
        end.setHours(23, 59, 59, 999);
        break;
      case 'custom':
        return { start: dateRange.start, end: dateRange.end };
      default:
        return { start, end };
    }
    return { start, end };
  };

  const { start: periodStart, end: periodEnd } = getDateRangeForPeriod(selectedPeriod);

  const getFilteredData = () => {
    if (!periodStart || !periodEnd) return { activities: [], sessions: [], timeEntries: [] };

    const filteredActivities = activities.filter(activity => {
      const activityDate = new Date(activity.createdAt);
      const matchesDate = activityDate >= periodStart && activityDate <= periodEnd;
      const matchesTask = selectedTaskId === 'all' || activity.taskId === selectedTaskId;
      const isTimeLog = activity.type === 'time-logged';
      return matchesDate && matchesTask && isTimeLog;
    });

    const filteredSessions = timerSessions.filter(session => {
      const sessionDate = new Date(session.startTime);
      const matchesDate = sessionDate >= periodStart && sessionDate <= periodEnd;
      const matchesTask = selectedTaskId === 'all' || session.taskId === selectedTaskId;
      return matchesDate && matchesTask && session.completed;
    });

    const filteredTimeEntries = timeEntries.filter(entry => {
      const entryDate = new Date(entry.startTime);
      const matchesDate = entryDate >= periodStart && entryDate <= periodEnd;
      const matchesTask = selectedTaskId === 'all' || entry.taskId === selectedTaskId;
      return matchesDate && matchesTask;
    });

    return { 
      activities: filteredActivities, 
      sessions: filteredSessions, 
      timeEntries: filteredTimeEntries 
    };
  };

  const { activities: filteredActivities, sessions: filteredSessions } = getFilteredData();

  const getTotalTimeLogged = () => {
    return filteredActivities.reduce((total, activity) => 
      total + (activity.durationMinutes || 0), 0);
  };

  const getTotalPomodoroTime = () => {
    return filteredSessions
      .filter(session => session.type === 'work')
      .reduce((total, session) => total + (session.actualMinutes || 0), 0);
  };

  const getCompletedPomodoros = () => {
    return filteredSessions.filter(session => session.type === 'work').length;
  };

  const getTaskBreakdown = () => {
    const taskTime: Record<string, number> = {};
    
    filteredActivities.forEach(activity => {
      if (!taskTime[activity.taskId]) {
        taskTime[activity.taskId] = 0;
      }
      taskTime[activity.taskId] += activity.durationMinutes || 0;
    });

    return Object.entries(taskTime)
      .map(([taskId, minutes]) => ({
        task: tasks.find(t => t.id === taskId),
        minutes,
        hours: Math.round((minutes / 60) * 10) / 10,
      }))
      .filter(item => item.task)
      .sort((a, b) => b.minutes - a.minutes);
  };

  const getEstimateAccuracy = () => {
    const tasksWithEstimates = tasks.filter(task => task.estimatedHours);
    if (tasksWithEstimates.length === 0) return null;

    const accuracy = tasksWithEstimates.map(task => {
      const actualMinutes = filteredActivities
        .filter(activity => activity.taskId === task.id)
        .reduce((total, activity) => total + (activity.durationMinutes || 0), 0);
      
      const estimatedMinutes = (task.estimatedHours || 0) * 60;
      const accuracy = estimatedMinutes > 0 ? (actualMinutes / estimatedMinutes) * 100 : 0;
      
      return {
        task,
        estimated: estimatedMinutes,
        actual: actualMinutes,
        accuracy,
      };
    });

    return accuracy;
  };

  const formatHours = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
  };

  const totalTime = getTotalTimeLogged();
  const pomodoroTime = getTotalPomodoroTime();
  const completedPomodoros = getCompletedPomodoros();
  const taskBreakdown = getTaskBreakdown();
  const estimateAccuracy = getEstimateAccuracy();

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="sm">
          <IconChartBar size={20} />
          <Text fw={600} size="lg">Time Reports</Text>
        </Group>
      }
      size="xl"
      scrollAreaComponent={ScrollArea.Autosize}
    >
      <Stack gap="lg">
        {/* Filters */}
        <Group gap="md">
          <Select
            label="Period"
            data={periodOptions}
            value={selectedPeriod}
            onChange={(value) => setSelectedPeriod(value || 'week')}
            style={{ flex: 1 }}
          />
          <Select
            label="Task"
            data={taskOptions}
            value={selectedTaskId}
            onChange={(value) => setSelectedTaskId(value || 'all')}
            style={{ flex: 1 }}
            searchable
          />
        </Group>

        {selectedPeriod === 'custom' && (
          <Group gap="md">
            <DateInput
              label="Start Date"
              value={dateRange.start}
              onChange={(date) => setDateRange(prev => ({ ...prev, start: date }))}
              style={{ flex: 1 }}
            />
            <DateInput
              label="End Date"
              value={dateRange.end}
              onChange={(date) => setDateRange(prev => ({ ...prev, end: date }))}
              style={{ flex: 1 }}
            />
          </Group>
        )}

        <Tabs defaultValue="overview" keepMounted={false}>
          <Tabs.List>
            <Tabs.Tab value="overview" leftSection={<IconChartBar size={16} />}>
              Overview
            </Tabs.Tab>
            <Tabs.Tab value="breakdown" leftSection={<IconList size={16} />}>
              Task Breakdown
            </Tabs.Tab>
            <Tabs.Tab value="accuracy" leftSection={<IconTarget size={16} />}>
              Estimate Accuracy
            </Tabs.Tab>
          </Tabs.List>

          {/* Overview Tab */}
          <Tabs.Panel value="overview" pt="lg">
            <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="md">
              <Card withBorder p="md">
                <Stack gap="xs">
                  <Group gap="xs">
                    <IconClock size={16} color="var(--mantine-color-blue-6)" />
                    <Text size="sm" fw={500}>Total Time</Text>
                  </Group>
                  <Text size="xl" fw={700} c="blue">
                    {formatHours(totalTime)}
                  </Text>
                  <Text size="xs" c="dimmed">
                    All logged time
                  </Text>
                </Stack>
              </Card>

              <Card withBorder p="md">
                <Stack gap="xs">
                  <Group gap="xs">
                    <IconTarget size={16} color="var(--mantine-color-green-6)" />
                    <Text size="sm" fw={500}>Pomodoro Time</Text>
                  </Group>
                  <Text size="xl" fw={700} c="green">
                    {formatHours(pomodoroTime)}
                  </Text>
                  <Text size="xs" c="dimmed">
                    Focused work time
                  </Text>
                </Stack>
              </Card>

              <Card withBorder p="md">
                <Stack gap="xs">
                  <Group gap="xs">
                    <IconTrendingUp size={16} color="var(--mantine-color-orange-6)" />
                    <Text size="sm" fw={500}>Pomodoros</Text>
                  </Group>
                  <Text size="xl" fw={700} c="orange">
                    {completedPomodoros}
                  </Text>
                  <Text size="xs" c="dimmed">
                    Completed sessions
                  </Text>
                </Stack>
              </Card>

              <Card withBorder p="md">
                <Stack gap="xs">
                  <Group gap="xs">
                    <IconCalendar size={16} color="var(--mantine-color-purple-6)" />
                    <Text size="sm" fw={500}>Daily Average</Text>
                  </Group>
                  <Text size="xl" fw={700} c="purple">
                    {formatHours(Math.round(totalTime / 7))}
                  </Text>
                  <Text size="xs" c="dimmed">
                    Per day average
                  </Text>
                </Stack>
              </Card>
            </SimpleGrid>

            {filteredActivities.length > 0 && (
              <Card withBorder p="md">
                <Stack gap="md">
                  <Text fw={600} size="md">Recent Activity</Text>
                  <Stack gap="xs">
                    {filteredActivities.slice(0, 10).map((activity) => {
                      const task = tasks.find(t => t.id === activity.taskId);
                      return (
                        <Group key={activity.id} justify="space-between">
                          <Group gap="sm">
                            <IconClock size={14} />
                            <Text size="sm">{task?.title || 'Unknown Task'}</Text>
                          </Group>
                          <Group gap="sm">
                            <Text size="sm" fw={500}>
                              {formatHours(activity.durationMinutes || 0)}
                            </Text>
                            <Text size="xs" c="dimmed">
                              {formatDate(activity.createdAt)}
                            </Text>
                          </Group>
                        </Group>
                      );
                    })}
                  </Stack>
                </Stack>
              </Card>
            )}
          </Tabs.Panel>

          {/* Task Breakdown Tab */}
          <Tabs.Panel value="breakdown" pt="lg">
            {taskBreakdown.length === 0 ? (
              <Card p="xl" ta="center">
                <Stack gap="sm">
                  <IconClock size={48} style={{ margin: '0 auto', opacity: 0.5 }} />
                  <Text c="dimmed">No time logged for the selected period</Text>
                </Stack>
              </Card>
            ) : (
              <Stack gap="md">
                {taskBreakdown.map((item, index) => (
                  <Card key={item.task?.id} withBorder p="md">
                    <Group justify="space-between" mb="sm">
                      <Group gap="sm">
                        <Badge variant="light" size="sm">#{index + 1}</Badge>
                        <Text fw={500}>{item.task?.title}</Text>
                      </Group>
                      <Text fw={600} size="lg" c="blue">
                        {formatHours(item.minutes)}
                      </Text>
                    </Group>
                    <Progress
                      value={(item.minutes / totalTime) * 100}
                      size="sm"
                      color="blue"
                    />
                    <Group justify="space-between" mt="xs">
                      <Text size="xs" c="dimmed">
                        {Math.round((item.minutes / totalTime) * 100)}% of total time
                      </Text>
                      {item.task?.estimatedHours && (
                        <Text size="xs" c="dimmed">
                          Est: {item.task.estimatedHours}h
                        </Text>
                      )}
                    </Group>
                  </Card>
                ))}
              </Stack>
            )}
          </Tabs.Panel>

          {/* Estimate Accuracy Tab */}
          <Tabs.Panel value="accuracy" pt="lg">
            {!estimateAccuracy || estimateAccuracy.length === 0 ? (
              <Card p="xl" ta="center">
                <Stack gap="sm">
                  <IconTarget size={48} style={{ margin: '0 auto', opacity: 0.5 }} />
                  <Text c="dimmed">No tasks with time estimates found</Text>
                  <Text size="sm" c="dimmed">
                    Add estimated hours to your tasks to track accuracy
                  </Text>
                </Stack>
              </Card>
            ) : (
              <Stack gap="md">
                {estimateAccuracy.map((item) => (
                  <Card key={item.task.id} withBorder p="md">
                    <Group justify="space-between" mb="sm">
                      <Text fw={500}>{item.task.title}</Text>
                      <Badge
                        color={
                          item.accuracy < 80 ? 'red' :
                          item.accuracy > 120 ? 'orange' :
                          'green'
                        }
                        variant="light"
                      >
                        {Math.round(item.accuracy)}%
                      </Badge>
                    </Group>
                    <Group justify="space-between" mb="xs">
                      <Text size="sm" c="dimmed">
                        Estimated: {formatHours(item.estimated)}
                      </Text>
                      <Text size="sm" c="dimmed">
                        Actual: {formatHours(item.actual)}
                      </Text>
                    </Group>
                    <Progress
                      value={Math.min(item.accuracy, 200)}
                      size="sm"
                      color={
                        item.accuracy < 80 ? 'red' :
                        item.accuracy > 120 ? 'orange' :
                        'green'
                      }
                    />
                  </Card>
                ))}
              </Stack>
            )}
          </Tabs.Panel>
        </Tabs>
      </Stack>
    </Modal>
  );
}
