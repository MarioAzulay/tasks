import React, { useEffect, useState } from 'react';
import {
  Group,
  Text,
  ActionIcon,
  Tooltip,
  Badge,
  Progress,
  Box,
} from '@mantine/core';
import {
  IconPlayerPlay,
  IconPlayerPause,
  IconPlayerStop,
  IconCheck,
} from '@tabler/icons-react';
import { useAppStore } from '../../store';

export function TimerWidget() {
  const {
    activeTimerSession,
    timerIsRunning,
    timerElapsed,
    pomodoroSettings,
    pauseTimer,
    resumeTimer,
    stopTimer,
    completeTimerSession,
    updateTimerElapsed,
    tasks,
  } = useAppStore();

  const [localElapsed, setLocalElapsed] = useState(0);

  useEffect(() => {
    if (!timerIsRunning || !activeTimerSession) return;

    const interval = setInterval(() => {
      setLocalElapsed(prev => {
        const newElapsed = prev + 1;
        updateTimerElapsed(newElapsed);
        return newElapsed;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timerIsRunning, activeTimerSession, updateTimerElapsed]);

  useEffect(() => {
    setLocalElapsed(timerElapsed);
  }, [timerElapsed]);

  if (!activeTimerSession) return null;

  const task = tasks.find(t => t.id === activeTimerSession.taskId);
  const elapsedMinutes = Math.floor(localElapsed / 60);
  const elapsedSeconds = localElapsed % 60;
  const plannedSeconds = activeTimerSession.plannedMinutes * 60;
  const progress = Math.min((localElapsed / plannedSeconds) * 100, 100);
  const isOvertime = localElapsed > plannedSeconds;

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerColor = () => {
    if (activeTimerSession.type === 'work') return 'blue';
    if (activeTimerSession.type === 'short-break') return 'green';
    if (activeTimerSession.type === 'long-break') return 'orange';
    return 'gray';
  };

  const getTimerLabel = () => {
    if (activeTimerSession.type === 'work') return 'Work';
    if (activeTimerSession.type === 'short-break') return 'Short Break';
    if (activeTimerSession.type === 'long-break') return 'Long Break';
    return 'Timer';
  };

  return (
    <Group gap="xs" style={{ minWidth: 200 }}>
      <Badge
        size="sm"
        color={getTimerColor()}
        variant="light"
      >
        {getTimerLabel()}
      </Badge>
      
      <Box style={{ flex: 1, minWidth: 60 }}>
        <Progress
          value={progress}
          size="xs"
          color={isOvertime ? 'red' : getTimerColor()}
          mb={2}
        />
        <Text
          size="sm"
          fw={600}
          c={isOvertime ? 'red' : undefined}
          style={{ fontFamily: 'monospace' }}
        >
          {formatTime(localElapsed)}
        </Text>
      </Box>

      <Group gap={4}>
        <Tooltip label={timerIsRunning ? 'Pause' : 'Resume'}>
          <ActionIcon
            size="sm"
            variant="subtle"
            onClick={timerIsRunning ? pauseTimer : resumeTimer}
          >
            {timerIsRunning ? <IconPlayerPause size={14} /> : <IconPlayerPlay size={14} />}
          </ActionIcon>
        </Tooltip>

        <Tooltip label="Complete session">
          <ActionIcon
            size="sm"
            variant="subtle"
            color="green"
            onClick={() => completeTimerSession()}
          >
            <IconCheck size={14} />
          </ActionIcon>
        </Tooltip>

        <Tooltip label="Stop timer">
          <ActionIcon
            size="sm"
            variant="subtle"
            color="red"
            onClick={stopTimer}
          >
            <IconPlayerStop size={14} />
          </ActionIcon>
        </Tooltip>
      </Group>
    </Group>
  );
}
