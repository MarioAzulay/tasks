import React, { useState } from 'react';
import {
  Modal,
  Stack,
  Group,
  Text,
  Button,
  TextInput,
  Textarea,
  Select,
  Card,
  Badge,
  ActionIcon,
  Divider,
  ScrollArea,
  Tooltip,
  SimpleGrid,
} from '@mantine/core';
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconTemplate,
  IconTag,
  IconClock,
  IconCalendar,
} from '@tabler/icons-react';
import { useAppStore } from '../../store';
import type { TaskTemplate, TaskPriority, TaskStatus } from '../../types';
import { getTaskPriorityColor, getTaskStatusColor } from '../../lib/utils';

interface TaskTemplatesModalProps {
  opened: boolean;
  onClose: () => void;
}

interface TemplateFormData {
  name: string;
  description: string;
  category: string;
  template: {
    title: string;
    description: string;
    priority: TaskPriority;
    status: TaskStatus;
    tags: string[];
    estimatedHours: number | null;
  };
}

const initialFormData: TemplateFormData = {
  name: '',
  description: '',
  category: 'General',
  template: {
    title: '',
    description: '',
    priority: 'medium',
    status: 'todo',
    tags: [],
    estimatedHours: null,
  },
};

const TEMPLATE_CATEGORIES = [
  'General',
  'Work',
  'Personal',
  'Project',
  'Meeting',
  'Learning',
  'Health',
  'Finance',
];

export function TaskTemplatesModal({ opened, onClose }: TaskTemplatesModalProps) {
  const { templates, addTemplate, updateTemplate, deleteTemplate, createTaskFromTemplate } = useAppStore();
  const [activeTab, setActiveTab] = useState<'browse' | 'create' | 'edit'>('browse');
  const [formData, setFormData] = useState<TemplateFormData>(initialFormData);
  const [editingTemplate, setEditingTemplate] = useState<TaskTemplate | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [tagInput, setTagInput] = useState('');

  const categorizedTemplates = selectedCategory === 'All' 
    ? templates 
    : templates.filter(t => t.category === selectedCategory);

  const categories = ['All', ...Array.from(new Set(templates.map(t => t.category)))];

  const handleCreateTemplate = () => {
    if (!formData.name.trim() || !formData.template.title.trim()) return;

    addTemplate({
      name: formData.name,
      description: formData.description || undefined,
      category: formData.category,
      template: {
        ...formData.template,
        dueDate: null, // Templates don't have due dates
      },
    });

    setFormData(initialFormData);
    setActiveTab('browse');
  };

  const handleEditTemplate = () => {
    if (!editingTemplate || !formData.name.trim() || !formData.template.title.trim()) return;

    updateTemplate(editingTemplate.id, {
      name: formData.name,
      description: formData.description || undefined,
      category: formData.category,
      template: {
        ...formData.template,
        dueDate: null,
      },
    });

    setEditingTemplate(null);
    setFormData(initialFormData);
    setActiveTab('browse');
  };

  const startEdit = (template: TaskTemplate) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      description: template.description || '',
      category: template.category,
      template: {
        title: template.template.title,
        description: template.template.description || '',
        priority: template.template.priority,
        status: template.template.status,
        tags: template.template.tags,
        estimatedHours: template.template.estimatedHours,
      },
    });
    setActiveTab('edit');
  };

  const handleDeleteTemplate = (template: TaskTemplate) => {
    if (confirm(`Delete template "${template.name}"?`)) {
      deleteTemplate(template.id);
    }
  };

  const handleUseTemplate = (template: TaskTemplate) => {
    createTaskFromTemplate(template.id);
    onClose();
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.template.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        template: {
          ...prev.template,
          tags: [...prev.template.tags, tagInput.trim()],
        },
      }));
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      template: {
        ...prev.template,
        tags: prev.template.tags.filter(tag => tag !== tagToRemove),
      },
    }));
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="sm">
          <IconTemplate size={20} />
          <Text fw={600} size="lg">Task Templates</Text>
        </Group>
      }
      size="xl"
      scrollAreaComponent={ScrollArea.Autosize}
    >
      <Stack gap="lg">
        {/* Tab Navigation */}
        <Group gap="xs">
          <Button
            variant={activeTab === 'browse' ? 'filled' : 'light'}
            onClick={() => {
              setActiveTab('browse');
              setEditingTemplate(null);
              setFormData(initialFormData);
            }}
          >
            Browse Templates
          </Button>
          <Button
            variant={activeTab === 'create' ? 'filled' : 'light'}
            onClick={() => {
              setActiveTab('create');
              setEditingTemplate(null);
              setFormData(initialFormData);
            }}
          >
            Create New
          </Button>
        </Group>

        {/* Browse Templates Tab */}
        {activeTab === 'browse' && (
          <Stack gap="md">
            <Group gap="sm">
              <Text size="sm" fw={500}>Filter by category:</Text>
              <Select
                data={categories}
                value={selectedCategory}
                onChange={(value) => setSelectedCategory(value || 'All')}
                size="sm"
                w={150}
              />
            </Group>

            {categorizedTemplates.length === 0 ? (
              <Card p="xl" ta="center">
                <Stack gap="sm">
                  <IconTemplate size={48} style={{ margin: '0 auto', opacity: 0.5 }} />
                  <Text c="dimmed">No templates found</Text>
                  <Button 
                    variant="light" 
                    onClick={() => setActiveTab('create')}
                    leftSection={<IconPlus size={16} />}
                  >
                    Create your first template
                  </Button>
                </Stack>
              </Card>
            ) : (
              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                {categorizedTemplates.map((template) => (
                  <Card key={template.id} withBorder p="md">
                    <Stack gap="sm">
                      <Group justify="space-between" align="flex-start">
                        <Stack gap="xs" style={{ flex: 1 }}>
                          <Group gap="sm">
                            <Text fw={600} size="sm">{template.name}</Text>
                            <Badge size="xs" variant="light">{template.category}</Badge>
                          </Group>
                          {template.description && (
                            <Text size="xs" c="dimmed" lineClamp={2}>
                              {template.description}
                            </Text>
                          )}
                        </Stack>
                        
                        <Group gap="xs">
                          <Tooltip label="Edit template">
                            <ActionIcon
                              size="sm"
                              variant="subtle"
                              onClick={() => startEdit(template)}
                            >
                              <IconEdit size={14} />
                            </ActionIcon>
                          </Tooltip>
                          <Tooltip label="Delete template">
                            <ActionIcon
                              size="sm"
                              variant="subtle"
                              color="red"
                              onClick={() => handleDeleteTemplate(template)}
                            >
                              <IconTrash size={14} />
                            </ActionIcon>
                          </Tooltip>
                        </Group>
                      </Group>

                      <Divider />

                      <Stack gap="xs">
                        <Text fw={500} size="sm">{template.template.title}</Text>
                        {template.template.description && (
                          <Text size="xs" c="dimmed" lineClamp={2}>
                            {template.template.description}
                          </Text>
                        )}
                        
                        <Group gap="xs">
                          <Badge 
                            size="xs" 
                            color={getTaskPriorityColor(template.template.priority)}
                          >
                            {template.template.priority}
                          </Badge>
                          <Badge 
                            size="xs" 
                            color={getTaskStatusColor(template.template.status)}
                          >
                            {template.template.status.replace('-', ' ')}
                          </Badge>
                          {template.template.estimatedHours && (
                            <Group gap={4}>
                              <IconClock size={12} />
                              <Text size="xs">{template.template.estimatedHours}h</Text>
                            </Group>
                          )}
                        </Group>

                        {template.template.tags.length > 0 && (
                          <Group gap="xs">
                            <IconTag size={12} />
                            {template.template.tags.slice(0, 3).map(tag => (
                              <Badge key={tag} size="xs" variant="outline">{tag}</Badge>
                            ))}
                            {template.template.tags.length > 3 && (
                              <Badge size="xs" variant="outline" c="dimmed">
                                +{template.template.tags.length - 3}
                              </Badge>
                            )}
                          </Group>
                        )}
                      </Stack>

                      <Button
                        size="sm"
                        onClick={() => handleUseTemplate(template)}
                        leftSection={<IconPlus size={14} />}
                      >
                        Use Template
                      </Button>
                    </Stack>
                  </Card>
                ))}
              </SimpleGrid>
            )}
          </Stack>
        )}

        {/* Create/Edit Template Tab */}
        {(activeTab === 'create' || activeTab === 'edit') && (
          <Stack gap="md">
            <Text fw={600} size="md">
              {activeTab === 'create' ? 'Create New Template' : 'Edit Template'}
            </Text>

            <Group grow>
              <TextInput
                label="Template Name"
                placeholder="e.g., Daily Standup Prep"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                required
              />
              <Select
                label="Category"
                data={TEMPLATE_CATEGORIES}
                value={formData.category}
                onChange={(value) => setFormData(prev => ({ ...prev, category: value || 'General' }))}
              />
            </Group>

            <Textarea
              label="Template Description"
              placeholder="Optional description of when to use this template"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              autosize
              minRows={2}
            />

            <Divider label="Task Details" />

            <TextInput
              label="Task Title"
              placeholder="e.g., Prepare for daily standup"
              value={formData.template.title}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                template: { ...prev.template, title: e.target.value }
              }))}
              required
            />

            <Textarea
              label="Task Description"
              placeholder="Optional task description"
              value={formData.template.description}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                template: { ...prev.template, description: e.target.value }
              }))}
              autosize
              minRows={2}
            />

            <Group grow>
              <Select
                label="Priority"
                data={[
                  { value: 'low', label: 'Low' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'high', label: 'High' },
                ]}
                value={formData.template.priority}
                onChange={(value) => setFormData(prev => ({
                  ...prev,
                  template: { ...prev.template, priority: (value as TaskPriority) || 'medium' }
                }))}
              />
              <Select
                label="Status"
                data={[
                  { value: 'todo', label: 'Todo' },
                  { value: 'in-progress', label: 'In Progress' },
                  { value: 'on-hold', label: 'On Hold' },
                  { value: 'done', label: 'Done' },
                ]}
                value={formData.template.status}
                onChange={(value) => setFormData(prev => ({
                  ...prev,
                  template: { ...prev.template, status: (value as TaskStatus) || 'todo' }
                }))}
              />
            </Group>

            <TextInput
              label="Estimated Hours"
              type="number"
              placeholder="e.g., 2"
              value={formData.template.estimatedHours || ''}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                template: { 
                  ...prev.template, 
                  estimatedHours: e.target.value ? Number(e.target.value) : null 
                }
              }))}
            />

            <Stack gap="xs">
              <Text size="sm" fw={500}>Tags</Text>
              <Group gap="xs">
                <TextInput
                  placeholder="Add tag"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                  style={{ flex: 1 }}
                />
                <Button size="sm" onClick={addTag} disabled={!tagInput.trim()}>
                  Add
                </Button>
              </Group>
              {formData.template.tags.length > 0 && (
                <Group gap="xs">
                  {formData.template.tags.map(tag => (
                    <Badge
                      key={tag}
                      variant="light"
                      rightSection={
                        <ActionIcon
                          size="xs"
                          color="blue"
                          radius="xl"
                          variant="transparent"
                          onClick={() => removeTag(tag)}
                        >
                          ×
                        </ActionIcon>
                      }
                    >
                      {tag}
                    </Badge>
                  ))}
                </Group>
              )}
            </Stack>

            <Group justify="flex-end" gap="sm">
              <Button
                variant="light"
                onClick={() => {
                  setActiveTab('browse');
                  setEditingTemplate(null);
                  setFormData(initialFormData);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={activeTab === 'create' ? handleCreateTemplate : handleEditTemplate}
                disabled={!formData.name.trim() || !formData.template.title.trim()}
              >
                {activeTab === 'create' ? 'Create Template' : 'Save Changes'}
              </Button>
            </Group>
          </Stack>
        )}
      </Stack>
    </Modal>
  );
}
