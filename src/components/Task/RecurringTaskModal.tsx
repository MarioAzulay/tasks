import React, { useState, useEffect } from 'react';
import {
  Modal,
  Stack,
  Group,
  Text,
  Button,
  TextInput,
  Textarea,
  Select,
  NumberInput,
  Switch,
  Card,
  Badge,
  ActionIcon,
  Tooltip,
  SimpleGrid,
  Divider,
  Tabs,
  MultiSelect,
  Alert,
  ScrollArea,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import {
  IconRepeat,
  IconPlus,
  IconEdit,
  IconTrash,
  IconEye,
  IconCalendar,
  IconClock,
  IconSettings,
  IconAlertCircle,
} from '@tabler/icons-react';
import { useAppStore } from '../../store';
import { getRecurrenceDescription, generateOccurrencePreview, validateRecurrenceRule } from '../../lib/recurrence';
import type { RecurrenceRule, RecurrenceFrequency, TaskPriority, TaskStatus } from '../../types';

interface RecurringTaskModalProps {
  opened: boolean;
  onClose: () => void;
}

interface RecurrenceFormData {
  name: string;
  description: string;
  templateTask: {
    title: string;
    description: string;
    folderId: string;
    priority: TaskPriority;
    status: TaskStatus;
    tags: string[];
    estimatedHours: number | null;
  };
  recurrenceRule: RecurrenceRule;
  isActive: boolean;
  nextDueDate: Date;
}

const initialFormData: RecurrenceFormData = {
  name: '',
  description: '',
  templateTask: {
    title: '',
    description: '',
    folderId: '',
    priority: 'medium',
    status: 'todo',
    tags: [],
    estimatedHours: null,
  },
  recurrenceRule: {
    frequency: 'daily',
    interval: 1,
  },
  isActive: true,
  nextDueDate: new Date(),
};

export function RecurringTaskModal({ opened, onClose }: RecurringTaskModalProps) {
  const {
    folders,
    tasks,
    recurringTaskSeries,
    createRecurringSeries,
    updateRecurringSeries,
    deleteRecurringSeries,
    editRecurringSeries,
    generateRecurringTasks,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<'browse' | 'create' | 'edit'>('browse');
  const [formData, setFormData] = useState<RecurrenceFormData>(initialFormData);
  const [editingSeriesId, setEditingSeriesId] = useState<string | null>(null);
  const [previewDates, setPreviewDates] = useState<Date[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const folderOptions = [
    { value: '', label: 'No Folder' },
    ...folders.map(folder => ({ value: folder.id, label: folder.name }))
  ];

  const frequencyOptions = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' },
  ];

  const dayOptions = [
    { value: '0', label: 'Sunday' },
    { value: '1', label: 'Monday' },
    { value: '2', label: 'Tuesday' },
    { value: '3', label: 'Wednesday' },
    { value: '4', label: 'Thursday' },
    { value: '5', label: 'Friday' },
    { value: '6', label: 'Saturday' },
  ];

  const priorityOptions = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
  ];

  const statusOptions = [
    { value: 'todo', label: 'Todo' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'on-hold', label: 'On Hold' },
    { value: 'done', label: 'Done' },
  ];

  useEffect(() => {
    if (formData.recurrenceRule && formData.nextDueDate) {
      const preview = generateOccurrencePreview(formData.nextDueDate, formData.recurrenceRule, 5);
      setPreviewDates(preview);
      
      const errors = validateRecurrenceRule(formData.recurrenceRule);
      setValidationErrors(errors);
    }
  }, [formData.recurrenceRule, formData.nextDueDate]);

  const handleCreateSeries = () => {
    if (validationErrors.length > 0) return;
    
    createRecurringSeries({
      name: formData.name,
      description: formData.description,
      templateTask: formData.templateTask,
      recurrenceRule: formData.recurrenceRule,
      nextDueDate: formData.nextDueDate,
      isActive: formData.isActive,
    });

    resetForm();
    setActiveTab('browse');
  };

  const handleEditSeries = () => {
    if (!editingSeriesId || validationErrors.length > 0) return;

    editRecurringSeries(editingSeriesId, {
      name: formData.name,
      description: formData.description,
      templateTask: formData.templateTask,
      recurrenceRule: formData.recurrenceRule,
      nextDueDate: formData.nextDueDate,
      isActive: formData.isActive,
    }, true); // Apply to future tasks

    resetForm();
    setActiveTab('browse');
  };

  const handleDeleteSeries = (seriesId: string) => {
    const series = recurringTaskSeries.find(s => s.id === seriesId);
    if (series && confirm(`Delete recurring series "${series.name}" and all its tasks?`)) {
      deleteRecurringSeries(seriesId);
    }
  };

  const startEdit = (seriesId: string) => {
    const series = recurringTaskSeries.find(s => s.id === seriesId);
    if (!series) return;

    setEditingSeriesId(seriesId);
    setFormData({
      name: series.name,
      description: series.description || '',
      templateTask: series.templateTask,
      recurrenceRule: series.recurrenceRule,
      isActive: series.isActive,
      nextDueDate: new Date(series.nextDueDate),
    });
    setActiveTab('edit');
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingSeriesId(null);
    setPreviewDates([]);
    setValidationErrors([]);
  };

  const updateRecurrenceRule = (updates: Partial<RecurrenceRule>) => {
    setFormData(prev => ({
      ...prev,
      recurrenceRule: { ...prev.recurrenceRule, ...updates }
    }));
  };

  const getSeriesTaskCount = (seriesId: string) => {
    return tasks.filter(task => task.recurringSeriesId === seriesId).length;
  };

  const canSubmit = formData.name.trim() && formData.templateTask.title.trim() && validationErrors.length === 0;

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="sm">
          <IconRepeat size={20} />
          <Text fw={600} size="lg">Recurring Tasks</Text>
        </Group>
      }
      size="xl"
      scrollAreaComponent={ScrollArea.Autosize}
    >
      <Tabs value={activeTab} onChange={(value) => setActiveTab(value as any)} keepMounted={false}>
        <Tabs.List>
          <Tabs.Tab value="browse" leftSection={<IconEye size={16} />}>
            Browse Series ({recurringTaskSeries.length})
          </Tabs.Tab>
          <Tabs.Tab value="create" leftSection={<IconPlus size={16} />}>
            Create New
          </Tabs.Tab>
          {activeTab === 'edit' && (
            <Tabs.Tab value="edit" leftSection={<IconEdit size={16} />}>
              Edit Series
            </Tabs.Tab>
          )}
        </Tabs.List>

        {/* Browse Tab */}
        <Tabs.Panel value="browse" pt="lg">
          <Stack gap="md">
            {recurringTaskSeries.length === 0 ? (
              <Card p="xl" ta="center">
                <Stack gap="sm">
                  <IconRepeat size={48} style={{ margin: '0 auto', opacity: 0.5 }} />
                  <Text c="dimmed">No recurring task series yet</Text>
                  <Button 
                    variant="light" 
                    onClick={() => setActiveTab('create')}
                    leftSection={<IconPlus size={16} />}
                  >
                    Create your first recurring series
                  </Button>
                </Stack>
              </Card>
            ) : (
              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                {recurringTaskSeries.map((series) => (
                  <Card key={series.id} withBorder p="md">
                    <Stack gap="sm">
                      <Group justify="space-between" align="flex-start">
                        <Stack gap="xs" style={{ flex: 1 }}>
                          <Group gap="sm">
                            <Text fw={600} size="sm">{series.name}</Text>
                            <Badge 
                              size="xs" 
                              color={series.isActive ? 'green' : 'gray'}
                              variant="light"
                            >
                              {series.isActive ? 'Active' : 'Paused'}
                            </Badge>
                          </Group>
                          {series.description && (
                            <Text size="xs" c="dimmed" lineClamp={2}>
                              {series.description}
                            </Text>
                          )}
                        </Stack>
                        
                        <Group gap="xs">
                          <Tooltip label="Edit series">
                            <ActionIcon
                              size="sm"
                              variant="subtle"
                              onClick={() => startEdit(series.id)}
                            >
                              <IconEdit size={14} />
                            </ActionIcon>
                          </Tooltip>
                          <Tooltip label="Delete series">
                            <ActionIcon
                              size="sm"
                              variant="subtle"
                              color="red"
                              onClick={() => handleDeleteSeries(series.id)}
                            >
                              <IconTrash size={14} />
                            </ActionIcon>
                          </Tooltip>
                        </Group>
                      </Group>

                      <Divider />

                      <Stack gap="xs">
                        <Text fw={500} size="sm">{series.templateTask.title}</Text>
                        
                        <Group gap="xs">
                          <Badge size="xs" variant="outline">
                            {series.templateTask.priority}
                          </Badge>
                          <Badge size="xs" variant="outline">
                            {series.templateTask.status.replace('-', ' ')}
                          </Badge>
                          {series.templateTask.estimatedHours && (
                            <Group gap={4}>
                              <IconClock size={12} />
                              <Text size="xs">{series.templateTask.estimatedHours}h</Text>
                            </Group>
                          )}
                        </Group>

                        <Text size="xs" c="blue">
                          {getRecurrenceDescription(series.recurrenceRule)}
                        </Text>

                        <Group justify="space-between">
                          <Text size="xs" c="dimmed">
                            Next: {new Date(series.nextDueDate).toLocaleDateString()}
                          </Text>
                          <Text size="xs" c="dimmed">
                            {getSeriesTaskCount(series.id)} tasks created
                          </Text>
                        </Group>
                      </Stack>

                      <Button
                        size="sm"
                        variant="light"
                        onClick={() => generateRecurringTasks(series.id)}
                        leftSection={<IconCalendar size={14} />}
                      >
                        Generate Tasks
                      </Button>
                    </Stack>
                  </Card>
                ))}
              </SimpleGrid>
            )}
          </Stack>
        </Tabs.Panel>

        {/* Create/Edit Tab */}
        <Tabs.Panel value={activeTab === 'edit' ? 'edit' : 'create'} pt="lg">
          <Stack gap="lg">
            <Text fw={600} size="md">
              {activeTab === 'edit' ? 'Edit Recurring Series' : 'Create Recurring Series'}
            </Text>

            {validationErrors.length > 0 && (
              <Alert icon={<IconAlertCircle size={16} />} color="red">
                <Stack gap="xs">
                  {validationErrors.map((error, index) => (
                    <Text key={index} size="sm">{error}</Text>
                  ))}
                </Stack>
              </Alert>
            )}

            {/* Series Details */}
            <Card withBorder p="md">
              <Stack gap="md">
                <Text fw={600} size="sm">Series Information</Text>
                
                <Group grow>
                  <TextInput
                    label="Series Name"
                    placeholder="e.g., Daily Workout, Weekly Report"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                  <Switch
                    label="Active"
                    description="Generate new tasks automatically"
                    checked={formData.isActive}
                    onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                  />
                </Group>

                <Textarea
                  label="Description (optional)"
                  placeholder="What is this recurring series for?"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  autosize
                  minRows={2}
                />
              </Stack>
            </Card>

            {/* Task Template */}
            <Card withBorder p="md">
              <Stack gap="md">
                <Text fw={600} size="sm">Task Template</Text>
                
                <TextInput
                  label="Task Title"
                  placeholder="e.g., Complete daily workout"
                  value={formData.templateTask.title}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    templateTask: { ...prev.templateTask, title: e.target.value }
                  }))}
                  required
                />

                <Textarea
                  label="Task Description"
                  placeholder="Default description for generated tasks"
                  value={formData.templateTask.description}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    templateTask: { ...prev.templateTask, description: e.target.value }
                  }))}
                  autosize
                  minRows={2}
                />

                <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
                  <Select
                    label="Folder"
                    data={folderOptions}
                    value={formData.templateTask.folderId}
                    onChange={(value) => setFormData(prev => ({
                      ...prev,
                      templateTask: { ...prev.templateTask, folderId: value || '' }
                    }))}
                  />
                  <Select
                    label="Priority"
                    data={priorityOptions}
                    value={formData.templateTask.priority}
                    onChange={(value) => setFormData(prev => ({
                      ...prev,
                      templateTask: { ...prev.templateTask, priority: (value as TaskPriority) || 'medium' }
                    }))}
                  />
                  <Select
                    label="Status"
                    data={statusOptions}
                    value={formData.templateTask.status}
                    onChange={(value) => setFormData(prev => ({
                      ...prev,
                      templateTask: { ...prev.templateTask, status: (value as TaskStatus) || 'todo' }
                    }))}
                  />
                </SimpleGrid>

                <NumberInput
                  label="Estimated Hours"
                  placeholder="Optional time estimate"
                  value={formData.templateTask.estimatedHours || ''}
                  onChange={(value) => setFormData(prev => ({
                    ...prev,
                    templateTask: { 
                      ...prev.templateTask, 
                      estimatedHours: typeof value === 'number' ? value : null 
                    }
                  }))}
                  min={0}
                  step={0.5}
                />
              </Stack>
            </Card>

            {/* Recurrence Rules */}
            <Card withBorder p="md">
              <Stack gap="md">
                <Text fw={600} size="sm">Recurrence Pattern</Text>
                
                <Group grow>
                  <Select
                    label="Frequency"
                    data={frequencyOptions}
                    value={formData.recurrenceRule.frequency}
                    onChange={(value) => updateRecurrenceRule({ 
                      frequency: (value as RecurrenceFrequency) || 'daily' 
                    })}
                  />
                  <NumberInput
                    label="Every N"
                    placeholder="1"
                    value={formData.recurrenceRule.interval}
                    onChange={(value) => updateRecurrenceRule({ 
                      interval: typeof value === 'number' ? value : 1 
                    })}
                    min={1}
                    max={365}
                  />
                </Group>

                {formData.recurrenceRule.frequency === 'daily' && (
                  <Switch
                    label="Weekdays only"
                    description="Skip weekends"
                    checked={formData.recurrenceRule.weekdaysOnly || false}
                    onChange={(e) => updateRecurrenceRule({ weekdaysOnly: e.target.checked })}
                  />
                )}

                {formData.recurrenceRule.frequency === 'weekly' && (
                  <MultiSelect
                    label="Days of Week"
                    placeholder="Select days"
                    data={dayOptions}
                    value={formData.recurrenceRule.daysOfWeek?.map(String) || []}
                    onChange={(values) => updateRecurrenceRule({ 
                      daysOfWeek: values.map(Number) 
                    })}
                  />
                )}

                {formData.recurrenceRule.frequency === 'monthly' && (
                  <NumberInput
                    label="Day of Month"
                    placeholder="e.g., 15"
                    value={formData.recurrenceRule.dayOfMonth || ''}
                    onChange={(value) => updateRecurrenceRule({ 
                      dayOfMonth: typeof value === 'number' ? value : undefined 
                    })}
                    min={1}
                    max={31}
                  />
                )}

                <Group grow>
                  <DateInput
                    label="Start Date"
                    value={formData.nextDueDate}
                    onChange={(date) => setFormData(prev => ({ 
                      ...prev, 
                      nextDueDate: date || new Date() 
                    }))}
                  />
                  <DateInput
                    label="End Date (optional)"
                    value={formData.recurrenceRule.endDate}
                    onChange={(date) => updateRecurrenceRule({ endDate: date })}
                  />
                </Group>
              </Stack>
            </Card>

            {/* Preview */}
            {previewDates.length > 0 && (
              <Card withBorder p="md">
                <Stack gap="sm">
                  <Text fw={600} size="sm">Preview - Next 5 Occurrences</Text>
                  <Text size="xs" c="blue">
                    {getRecurrenceDescription(formData.recurrenceRule)}
                  </Text>
                  <Group gap="xs">
                    {previewDates.map((date, index) => (
                      <Badge key={index} variant="light" size="sm">
                        {date.toLocaleDateString()}
                      </Badge>
                    ))}
                  </Group>
                </Stack>
              </Card>
            )}

            {/* Actions */}
            <Group justify="flex-end" gap="sm">
              <Button variant="default" onClick={() => {
                resetForm();
                setActiveTab('browse');
              }}>
                Cancel
              </Button>
              <Button
                onClick={activeTab === 'edit' ? handleEditSeries : handleCreateSeries}
                disabled={!canSubmit}
                leftSection={activeTab === 'edit' ? <IconEdit size={16} /> : <IconPlus size={16} />}
              >
                {activeTab === 'edit' ? 'Update Series' : 'Create Series'}
              </Button>
            </Group>
          </Stack>
        </Tabs.Panel>
      </Tabs>
    </Modal>
  );
}
