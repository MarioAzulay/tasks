import React, { useState } from 'react';
import {
  Modal,
  TextInput,
  NumberInput,
  Button,
  Group,
  Stack,
  Text,
  Textarea,
} from '@mantine/core';
import { IconClock } from '@tabler/icons-react';
import { useAppStore } from '../../store';

interface TimeLoggerProps {
  taskId: string;
  opened: boolean;
  onClose: () => void;
}

export function TimeLogger({ taskId, opened, onClose }: TimeLoggerProps) {
  const { logTimeEntry, tasks } = useAppStore();
  const [minutes, setMinutes] = useState<number | string>(30);
  const [description, setDescription] = useState('');

  const task = tasks.find(t => t.id === taskId);

  const handleSubmit = () => {
    const timeInMinutes = typeof minutes === 'string' ? parseInt(minutes) : minutes;
    
    if (!timeInMinutes || timeInMinutes <= 0) {
      return;
    }

    logTimeEntry(taskId, timeInMinutes, description || undefined);
    
    // Reset form
    setMinutes(30);
    setDescription('');
    onClose();
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && event.ctrlKey) {
      handleSubmit();
    }
  };

  // Quick time buttons
  const quickTimes = [15, 30, 45, 60, 90, 120];

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="sm">
          <IconClock size={20} />
          <Text fw={600} size="lg">
            Log Time
          </Text>
        </Group>
      }
      size="md"
    >
      <Stack gap="md">
        {task && (
          <Text size="sm" c="dimmed">
            Logging time for: <strong>{task.title}</strong>
          </Text>
        )}

        <NumberInput
          label="Time (minutes)"
          placeholder="Enter minutes worked"
          value={minutes}
          onChange={setMinutes}
          min={1}
          max={999}
          required
          autoFocus
        />

        <Group gap="xs">
          <Text size="sm" c="dimmed">Quick select:</Text>
          {quickTimes.map(time => (
            <Button
              key={time}
              variant="light"
              size="xs"
              onClick={() => setMinutes(time)}
            >
              {time}m
            </Button>
          ))}
        </Group>

        <Textarea
          label="Description (optional)"
          placeholder="What did you work on?"
          value={description}
          onChange={(event) => setDescription(event.currentTarget.value)}
          onKeyDown={handleKeyDown}
          minRows={3}
          maxRows={5}
        />

        <Group justify="flex-end" gap="sm">
          <Button variant="default" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={!minutes || minutes <= 0}
            leftSection={<IconClock size={16} />}
          >
            Log Time
          </Button>
        </Group>

        <Text size="xs" c="dimmed" style={{ textAlign: 'center' }}>
          Tip: Press Ctrl+Enter to quickly log time
        </Text>
      </Stack>
    </Modal>
  );
}
