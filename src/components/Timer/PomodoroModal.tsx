import React, { useState, useEffect } from 'react';
import {
  Modal,
  Stack,
  Group,
  Text,
  Button,
  Select,
  NumberInput,
  Switch,
  Divider,
  Progress,
  Badge,
  Card,
  ActionIcon,
  Tooltip,
  SimpleGrid,
  Textarea,
} from '@mantine/core';
import {
  IconClock,
  IconPlayerPlay,
  IconPlayerPause,
  IconPlayerStop,
  IconCheck,
  IconSettings,
  IconRefresh,
  IconBell,
} from '@tabler/icons-react';
import { useAppStore } from '../../store';

interface PomodoroModalProps {
  opened: boolean;
  onClose: () => void;
  initialTaskId?: string;
}

export function PomodoroModal({ opened, onClose, initialTaskId }: PomodoroModalProps) {
  const {
    tasks,
    activeTimerSession,
    timerIsRunning,
    timerElapsed,
    pomodoroSettings,
    timerSessions,
    startPomodoroSession,
    pauseTimer,
    resumeTimer,
    stopTimer,
    completeTimerSession,
    nextPomodoroPhase,
    updatePomodoroSettings,
  } = useAppStore();

  const [selectedTaskId, setSelectedTaskId] = useState(initialTaskId || '');
  const [showSettings, setShowSettings] = useState(false);
  const [localSettings, setLocalSettings] = useState(pomodoroSettings);
  const [sessionNotes, setSessionNotes] = useState('');

  useEffect(() => {
    if (initialTaskId) {
      setSelectedTaskId(initialTaskId);
    }
  }, [initialTaskId]);

  useEffect(() => {
    setLocalSettings(pomodoroSettings);
  }, [pomodoroSettings]);

  const taskOptions = tasks.map(task => ({
    value: task.id,
    label: task.title,
  }));

  const handleStartPomodoro = () => {
    if (selectedTaskId) {
      startPomodoroSession(selectedTaskId);
    }
  };

  const handleCompleteSession = () => {
    completeTimerSession(sessionNotes);
    setSessionNotes('');
  };

  const handleSaveSettings = () => {
    updatePomodoroSettings(localSettings);
    setShowSettings(false);
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgress = () => {
    if (!activeTimerSession) return 0;
    const plannedSeconds = activeTimerSession.plannedMinutes * 60;
    return Math.min((timerElapsed / plannedSeconds) * 100, 100);
  };

  const getTimeRemaining = () => {
    if (!activeTimerSession) return 0;
    const plannedSeconds = activeTimerSession.plannedMinutes * 60;
    return Math.max(plannedSeconds - timerElapsed, 0);
  };

  const isOvertime = activeTimerSession && timerElapsed > (activeTimerSession.plannedMinutes * 60);

  const getTimerColor = () => {
    if (!activeTimerSession) return 'blue';
    if (activeTimerSession.type === 'work') return 'blue';
    if (activeTimerSession.type === 'short-break') return 'green';
    if (activeTimerSession.type === 'long-break') return 'orange';
    return 'gray';
  };

  const getPhaseLabel = () => {
    if (!activeTimerSession) return 'Ready to start';
    if (activeTimerSession.type === 'work') return 'Work Session';
    if (activeTimerSession.type === 'short-break') return 'Short Break';
    if (activeTimerSession.type === 'long-break') return 'Long Break';
    return 'Timer Session';
  };

  const getCompletedSessions = () => {
    if (!selectedTaskId) return 0;
    return timerSessions.filter(
      session => session.taskId === selectedTaskId && 
                 session.type === 'work' && 
                 session.completed
    ).length;
  };

  const getSessionsUntilBreak = () => {
    const completed = getCompletedSessions();
    return pomodoroSettings.sessionsUntilLongBreak - (completed % pomodoroSettings.sessionsUntilLongBreak);
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="sm" justify="space-between" style={{ width: '100%' }}>
          <Group gap="sm">
            <IconClock size={20} />
            <Text fw={600} size="lg">Pomodoro Timer</Text>
          </Group>
          <ActionIcon
            variant="subtle"
            onClick={() => setShowSettings(!showSettings)}
          >
            <IconSettings size={16} />
          </ActionIcon>
        </Group>
      }
      size="md"
    >
      <Stack gap="lg">
        {showSettings ? (
          // Settings Panel
          <Stack gap="md">
            <Text fw={600} size="md">Pomodoro Settings</Text>
            
            <SimpleGrid cols={2} spacing="md">
              <NumberInput
                label="Work Duration (minutes)"
                value={localSettings.workMinutes}
                onChange={(value) => setLocalSettings(prev => ({ 
                  ...prev, 
                  workMinutes: typeof value === 'number' ? value : 25 
                }))}
                min={5}
                max={60}
              />
              <NumberInput
                label="Short Break (minutes)"
                value={localSettings.shortBreakMinutes}
                onChange={(value) => setLocalSettings(prev => ({ 
                  ...prev, 
                  shortBreakMinutes: typeof value === 'number' ? value : 5 
                }))}
                min={1}
                max={30}
              />
              <NumberInput
                label="Long Break (minutes)"
                value={localSettings.longBreakMinutes}
                onChange={(value) => setLocalSettings(prev => ({ 
                  ...prev, 
                  longBreakMinutes: typeof value === 'number' ? value : 15 
                }))}
                min={5}
                max={60}
              />
              <NumberInput
                label="Sessions until Long Break"
                value={localSettings.sessionsUntilLongBreak}
                onChange={(value) => setLocalSettings(prev => ({ 
                  ...prev, 
                  sessionsUntilLongBreak: typeof value === 'number' ? value : 4 
                }))}
                min={2}
                max={10}
              />
            </SimpleGrid>

            <Stack gap="sm">
              <Switch
                label="Auto-start breaks"
                description="Automatically start break timers"
                checked={localSettings.autoStartBreaks}
                onChange={(event) => setLocalSettings(prev => ({ 
                  ...prev, 
                  autoStartBreaks: event.currentTarget.checked 
                }))}
              />
              <Switch
                label="Auto-start work sessions"
                description="Automatically start work after breaks"
                checked={localSettings.autoStartWork}
                onChange={(event) => setLocalSettings(prev => ({ 
                  ...prev, 
                  autoStartWork: event.currentTarget.checked 
                }))}
              />
              <Switch
                label="Sound notifications"
                description="Play sound when sessions complete"
                checked={localSettings.soundEnabled}
                onChange={(event) => setLocalSettings(prev => ({ 
                  ...prev, 
                  soundEnabled: event.currentTarget.checked 
                }))}
                leftSection={<IconBell size={16} />}
              />
            </Stack>

            <Group justify="flex-end" gap="sm">
              <Button variant="default" onClick={() => setShowSettings(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveSettings}>
                Save Settings
              </Button>
            </Group>
          </Stack>
        ) : (
          // Timer Panel
          <Stack gap="md">
            {/* Task Selection */}
            {!activeTimerSession && (
              <Select
                label="Select Task"
                placeholder="Choose a task to work on"
                data={taskOptions}
                value={selectedTaskId}
                onChange={(value) => setSelectedTaskId(value || '')}
                searchable
                required
              />
            )}

            {/* Active Session Display */}
            {activeTimerSession && (
              <Card withBorder p="md">
                <Stack gap="sm">
                  <Group justify="space-between">
                    <Badge size="lg" color={getTimerColor()} variant="light">
                      {getPhaseLabel()}
                    </Badge>
                    <Text size="sm" c="dimmed">
                      {tasks.find(t => t.id === activeTimerSession.taskId)?.title}
                    </Text>
                  </Group>

                  <Progress
                    value={getProgress()}
                    size="lg"
                    color={isOvertime ? 'red' : getTimerColor()}
                    striped={timerIsRunning}
                    animated={timerIsRunning}
                  />

                  <Group justify="space-between">
                    <Text
                      size="xl"
                      fw={700}
                      c={isOvertime ? 'red' : undefined}
                      style={{ fontFamily: 'monospace' }}
                    >
                      {formatTime(timerElapsed)}
                    </Text>
                    <Text size="sm" c="dimmed">
                      {isOvertime ? 'Overtime' : `${formatTime(getTimeRemaining())} remaining`}
                    </Text>
                  </Group>

                  <Group justify="center" gap="sm">
                    <Tooltip label={timerIsRunning ? 'Pause' : 'Resume'}>
                      <ActionIcon
                        size="lg"
                        variant="filled"
                        color={getTimerColor()}
                        onClick={timerIsRunning ? pauseTimer : resumeTimer}
                      >
                        {timerIsRunning ? <IconPlayerPause size={20} /> : <IconPlayerPlay size={20} />}
                      </ActionIcon>
                    </Tooltip>

                    <Tooltip label="Complete session">
                      <ActionIcon
                        size="lg"
                        variant="filled"
                        color="green"
                        onClick={handleCompleteSession}
                      >
                        <IconCheck size={20} />
                      </ActionIcon>
                    </Tooltip>

                    <Tooltip label="Stop timer">
                      <ActionIcon
                        size="lg"
                        variant="filled"
                        color="red"
                        onClick={stopTimer}
                      >
                        <IconPlayerStop size={20} />
                      </ActionIcon>
                    </Tooltip>

                    {activeTimerSession.type !== 'work' && (
                      <Tooltip label="Skip to next phase">
                        <ActionIcon
                          size="lg"
                          variant="filled"
                          color="orange"
                          onClick={nextPomodoroPhase}
                        >
                          <IconRefresh size={20} />
                        </ActionIcon>
                      </Tooltip>
                    )}
                  </Group>

                  {activeTimerSession.type === 'work' && (
                    <Textarea
                      label="Session Notes (optional)"
                      placeholder="What are you working on?"
                      value={sessionNotes}
                      onChange={(event) => setSessionNotes(event.currentTarget.value)}
                      autosize
                      minRows={2}
                      maxRows={4}
                    />
                  )}
                </Stack>
              </Card>
            )}

            {/* Session Stats */}
            {selectedTaskId && (
              <Card withBorder p="md">
                <Stack gap="sm">
                  <Text fw={600} size="sm">Today's Progress</Text>
                  <Group gap="md">
                    <Group gap="xs">
                      <Text size="xl" fw={700} c="blue">
                        {getCompletedSessions()}
                      </Text>
                      <Text size="sm" c="dimmed">
                        completed sessions
                      </Text>
                    </Group>
                    <Group gap="xs">
                      <Text size="xl" fw={700} c="orange">
                        {getSessionsUntilBreak()}
                      </Text>
                      <Text size="sm" c="dimmed">
                        until long break
                      </Text>
                    </Group>
                  </Group>
                </Stack>
              </Card>
            )}

            {/* Start Button */}
            {!activeTimerSession && (
              <Button
                size="lg"
                onClick={handleStartPomodoro}
                disabled={!selectedTaskId}
                leftSection={<IconPlayerPlay size={20} />}
                fullWidth
              >
                Start Pomodoro Session
              </Button>
            )}

            {/* Quick Actions */}
            <Group justify="flex-end" gap="sm">
              <Button variant="default" onClick={onClose}>
                Close
              </Button>
            </Group>
          </Stack>
        )}
      </Stack>
    </Modal>
  );
}
