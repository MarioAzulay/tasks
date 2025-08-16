import React from 'react';
import {
  Group,
  Button,
  Menu,
  Select,
  Badge,
  Text,
  ActionIcon,
  Divider,
} from '@mantine/core';
import {
  IconX,
  IconTrash,
  IconFolder,
  IconCheck,
  IconPlayerPlay,
  IconCircle,
  IconChevronDown,
} from '@tabler/icons-react';
import { useAppStore } from '../../store';
import type { TaskStatus, TaskPriority } from '../../types';

interface BulkActionsProps {
  selectedTasks: string[];
  onClearSelection: () => void;
}

export function BulkActions({ selectedTasks, onClearSelection }: BulkActionsProps) {
  const { updateTask, deleteTask, folders } = useAppStore();

  const handleBulkStatusChange = (status: TaskStatus) => {
    selectedTasks.forEach(taskId => {
      updateTask(taskId, { status });
    });
    onClearSelection();
  };

  const handleBulkPriorityChange = (priority: TaskPriority) => {
    selectedTasks.forEach(taskId => {
      updateTask(taskId, { priority });
    });
    onClearSelection();
  };

  const handleBulkFolderChange = (folderId: string | null) => {
    selectedTasks.forEach(taskId => {
      updateTask(taskId, { folderId });
    });
    onClearSelection();
  };

  const handleBulkDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedTasks.length} task(s)?`)) {
      selectedTasks.forEach(taskId => {
        deleteTask(taskId);
      });
      onClearSelection();
    }
  };

  const statusOptions = [
    { value: 'todo', label: 'To Do', icon: IconCircle },
    { value: 'in-progress', label: 'In Progress', icon: IconPlayerPlay },
    { value: 'done', label: 'Done', icon: IconCheck },
  ];

  const priorityOptions = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
  ];

  const folderOptions = [
    { value: '', label: 'No Folder' },
    ...folders.map(folder => ({
      value: folder.id,
      label: folder.name,
    })),
  ];

  if (selectedTasks.length === 0) {
    return null;
  }

  return (
    <Group
      gap="sm"
      p="md"
      style={{
        backgroundColor: 'var(--mantine-color-blue-light)',
        borderRadius: 'var(--mantine-radius-md)',
        border: '1px solid var(--mantine-color-blue-3)',
      }}
    >
      {/* Selection info */}
      <Group gap="xs">
        <Badge variant="filled" size="lg">
          {selectedTasks.length} selected
        </Badge>
        <ActionIcon
          variant="subtle"
          size="sm"
          onClick={onClearSelection}
        >
          <IconX size={16} />
        </ActionIcon>
      </Group>

      <Divider orientation="vertical" />

      {/* Bulk actions */}
      <Group gap="xs">
        {/* Status Change */}
        <Menu shadow="md" width={200}>
          <Menu.Target>
            <Button
              variant="light"
              size="sm"
              rightSection={<IconChevronDown size={14} />}
            >
              Change Status
            </Button>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>Set status for all selected tasks</Menu.Label>
            {statusOptions.map(status => {
              const Icon = status.icon;
              return (
                <Menu.Item
                  key={status.value}
                  leftSection={<Icon size={16} />}
                  onClick={() => handleBulkStatusChange(status.value as TaskStatus)}
                >
                  {status.label}
                </Menu.Item>
              );
            })}
          </Menu.Dropdown>
        </Menu>

        {/* Priority Change */}
        <Menu shadow="md" width={200}>
          <Menu.Target>
            <Button
              variant="light"
              size="sm"
              rightSection={<IconChevronDown size={14} />}
            >
              Change Priority
            </Button>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>Set priority for all selected tasks</Menu.Label>
            {priorityOptions.map(priority => (
              <Menu.Item
                key={priority.value}
                onClick={() => handleBulkPriorityChange(priority.value as TaskPriority)}
              >
                {priority.label}
              </Menu.Item>
            ))}
          </Menu.Dropdown>
        </Menu>

        {/* Move to Folder */}
        <Menu shadow="md" width={200}>
          <Menu.Target>
            <Button
              variant="light"
              size="sm"
              leftSection={<IconFolder size={16} />}
              rightSection={<IconChevronDown size={14} />}
            >
              Move to Folder
            </Button>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>Move all selected tasks to</Menu.Label>
            {folderOptions.map(folder => (
              <Menu.Item
                key={folder.value}
                onClick={() => handleBulkFolderChange(folder.value || null)}
              >
                {folder.label}
              </Menu.Item>
            ))}
          </Menu.Dropdown>
        </Menu>

        <Divider orientation="vertical" />

        {/* Delete */}
        <Button
          variant="light"
          color="red"
          size="sm"
          leftSection={<IconTrash size={16} />}
          onClick={handleBulkDelete}
        >
          Delete
        </Button>
      </Group>
    </Group>
  );
}
