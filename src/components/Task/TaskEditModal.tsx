import React, { useState, useEffect } from 'react';
import {
  Modal,
  TextInput,
  Textarea,
  Select,
  MultiSelect,
  NumberInput,
  Button,
  Group,
  Stack,
  Text,
  Badge,
  ActionIcon,
  Divider,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { IconX, IconTrash, IconCalendar } from '@tabler/icons-react';
import { useAppStore } from '../../store';
import type { Task, TaskStatus, TaskPriority } from '../../types';

interface TaskEditModalProps {
  task: Task | null;
  opened: boolean;
  onClose: () => void;
}

export function TaskEditModal({ task, opened, onClose }: TaskEditModalProps) {
  const { updateTask, deleteTask, folders, tasks } = useAppStore();
  
  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [folderId, setFolderId] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [estimatedHours, setEstimatedHours] = useState<number | null>(null);
  const [dependsOn, setDependsOn] = useState<string[]>([]);

  // Reset form when task changes
  useEffect(() => {
    if (task && task.id && task.title) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setStatus(task.status || 'todo');
      setPriority(task.priority || 'medium');
      setDueDate(task.dueDate ? new Date(task.dueDate) : null);
      setFolderId(task.folderId || null);
      setTags(Array.isArray(task.tags) ? task.tags : []);
      setEstimatedHours(task.estimatedHours || null);
      setDependsOn(Array.isArray(task.dependsOn) ? task.dependsOn : []);
    } else {
      // Reset form
      setTitle('');
      setDescription('');
      setStatus('todo');
      setPriority('medium');
      setDueDate(null);
      setFolderId(null);
      setTags([]);
      setEstimatedHours(null);
      setDependsOn([]);
    }
  }, [task]);

  // Create task options (exclude current task and completed tasks for dependencies)
  const taskOptions = (tasks || [])
    .filter(t => t && t.id && t.title && t.id !== task?.id) // Filter out invalid tasks and current task
    .map(t => ({
      value: t.id,
      label: t.title,
      group: t.status === 'done' ? 'Completed Tasks' : 'Incomplete Tasks',
    }))
    .filter(option => option.value && option.label); // Ensure no undefined values

  const handleSave = () => {
    if (!task || !title.trim()) return;

    updateTask(task.id, {
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      dueDate,
      folderId,
      tags,
      estimatedHours,
      dependsOn,
    });

    onClose();
  };

  const handleDelete = () => {
    if (!task) return;
    
    if (confirm('Are you sure you want to delete this task?')) {
      deleteTask(task.id);
      onClose();
    }
  };

  const statusOptions = [
    { value: 'todo', label: 'To Do' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'done', label: 'Done' },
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

  // Get available tags from existing tasks
  const availableTags = Array.from(
    new Set((tasks || [])
      .filter(t => t && t.tags) // Filter out tasks without tags
      .flatMap(t => t.tags || [])
      .filter(tag => tag && typeof tag === 'string') // Filter out invalid tags
    )
  )
    .map(tag => ({ value: tag, label: tag }))
    .filter(option => option.value && option.label); // Ensure no undefined values

  if (!task) return null;

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="sm">
          <Text fw={600}>Edit Task</Text>
          <Badge variant="light" color="gray">
            {task.id.slice(0, 8)}
          </Badge>
        </Group>
      }
      size="lg"
      scrollAreaComponent={Modal.NativeScrollArea}
    >
      <Stack gap="md">
        {/* Title */}
        <TextInput
          label="Title"
          placeholder="Enter task title"
          value={title}
          onChange={(event) => setTitle(event.currentTarget.value)}
          required
          error={!title.trim() ? 'Title is required' : null}
        />

        {/* Description */}
        <Textarea
          label="Description"
          placeholder="Enter task description"
          value={description}
          onChange={(event) => setDescription(event.currentTarget.value)}
          rows={4}
          autosize
          minRows={3}
          maxRows={8}
        />

        {/* Status and Priority */}
        <Group grow>
          <Select
            label="Status"
            value={status}
            onChange={(value) => setStatus(value as TaskStatus)}
            data={statusOptions}
            required
          />
          <Select
            label="Priority"
            value={priority}
            onChange={(value) => setPriority(value as TaskPriority)}
            data={priorityOptions}
            required
          />
        </Group>

        {/* Due Date and Estimated Hours */}
        <Group grow>
          <DateInput
            label="Due Date"
            placeholder="Pick a due date"
            value={dueDate}
            onChange={setDueDate}
            leftSection={<IconCalendar size={16} />}
            clearable
          />
          <NumberInput
            label="Estimated Hours"
            placeholder="Enter estimated hours"
            value={estimatedHours}
            onChange={setEstimatedHours}
            min={0}
            step={0.5}
            decimalScale={1}
          />
        </Group>

        {/* Folder */}
        <Select
          label="Folder"
          placeholder="Select a folder"
          value={folderId || ''}
          onChange={(value) => setFolderId(value || null)}
          data={folderOptions}
          clearable
        />

        {/* Tags */}
        {(() => {
          try {
            const safeTagOptions = availableTags.length > 0 ? availableTags.map(opt => ({ 
              value: String(opt.value || ''), 
              label: String(opt.label || '') 
            })).filter(opt => opt.value && opt.label) : [];
            
            return (
              <MultiSelect
                label="Tags"
                placeholder="Add or select tags"
                value={tags || []}
                onChange={(values) => setTags(values || [])}
                data={safeTagOptions}
                searchable
              />
            );
          } catch (error) {
            console.error('Error rendering Tags MultiSelect:', error);
            return (
              <div>
                <Text fw={500} size="sm" mb="xs">Tags</Text>
                <Text size="xs" c="red">Error loading tags selector</Text>
                <Text size="xs" c="dimmed">Selected: {(tags || []).join(', ') || 'None'}</Text>
              </div>
            );
          }
        })()}

        {/* Dependencies */}
        {(() => {
          try {
            const safeTaskOptions = taskOptions.length > 0 ? taskOptions.map(opt => ({ 
              value: String(opt.value || ''), 
              label: String(opt.label || '') 
            })).filter(opt => opt.value && opt.label) : [];
            
            return (
              <MultiSelect
                label="Dependencies"
                placeholder="Select tasks that must be completed first"
                value={dependsOn || []}
                onChange={(values) => setDependsOn(values || [])}
                data={safeTaskOptions}
                searchable
                description="This task will be blocked until all selected dependencies are completed"
              />
            );
          } catch (error) {
            console.error('Error rendering Dependencies MultiSelect:', error);
            return (
              <div>
                <Text fw={500} size="sm" mb="xs">Dependencies</Text>
                <Text size="xs" c="red">Error loading dependencies selector</Text>
                <Text size="xs" c="dimmed">Selected: {(dependsOn || []).join(', ') || 'None'}</Text>
              </div>
            );
          }
        })()}

        <Divider />

        {/* Action Buttons */}
        <Group justify="space-between">
          <ActionIcon
            color="red"
            variant="light"
            onClick={handleDelete}
            size="lg"
          >
            <IconTrash size={18} />
          </ActionIcon>

          <Group gap="sm">
            <Button variant="default" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={!title.trim()}
            >
              Save Changes
            </Button>
          </Group>
        </Group>

        {/* Task Metadata */}
        <Stack gap="xs" mt="md">
          <Text size="sm" c="dimmed" fw={500}>Task Information</Text>
          <Group gap="md">
            <Text size="xs" c="dimmed">
              Created: {new Date(task.createdAt).toLocaleDateString()}
            </Text>
            <Text size="xs" c="dimmed">
              Updated: {new Date(task.updatedAt).toLocaleDateString()}
            </Text>
          </Group>
        </Stack>
      </Stack>
    </Modal>
  );
}
