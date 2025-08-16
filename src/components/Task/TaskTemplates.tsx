import React, { useState } from 'react';
import {
  Modal,
  Stack,
  Group,
  Text,
  Button,
  Card,
  Badge,
  TextInput,
  SimpleGrid,
  ActionIcon,
  Tooltip,
  Tabs,
  Divider,
} from '@mantine/core';
import {
  IconTemplate,
  IconBriefcase,
  IconCode,
  IconHeart,
  IconTarget,
  IconCalendar,
  IconBug,
  IconPlus,
  IconTrash,
  IconEdit,
  IconStar,
  IconUser,
} from '@tabler/icons-react';
import { useAppStore } from '../../store';
import { TaskTemplatesModal } from './TaskTemplatesModal';
import type { Task, TaskPriority, TaskStatus } from '../../types';

interface TaskTemplate {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ size?: number }>;
  color: string;
  defaultPriority: TaskPriority;
  defaultStatus: TaskStatus;
  estimatedHours: number | null;
  tags: string[];
  titleTemplate: string;
  descriptionTemplate: string;
}

interface TaskTemplatesProps {
  opened: boolean;
  onClose: () => void;
  selectedFolder: string | null;
}

const defaultTemplates: TaskTemplate[] = [
  {
    id: 'bug-fix',
    name: 'Bug Fix',
    description: 'Fix a software bug or issue',
    icon: IconBug,
    color: 'red',
    defaultPriority: 'high',
    defaultStatus: 'todo',
    estimatedHours: 2,
    tags: ['bug', 'fix'],
    titleTemplate: 'Fix: [Issue Description]',
    descriptionTemplate: '**Bug Description:**\n\n**Steps to Reproduce:**\n1. \n2. \n3. \n\n**Expected Behavior:**\n\n**Actual Behavior:**\n\n**Solution:**\n',
  },
  {
    id: 'feature',
    name: 'New Feature',
    description: 'Develop a new feature or functionality',
    icon: IconCode,
    color: 'blue',
    defaultPriority: 'medium',
    defaultStatus: 'todo',
    estimatedHours: 8,
    tags: ['feature', 'development'],
    titleTemplate: 'Feature: [Feature Name]',
    descriptionTemplate: '**Feature Description:**\n\n**Requirements:**\n- \n- \n- \n\n**Acceptance Criteria:**\n- [ ] \n- [ ] \n- [ ] \n\n**Implementation Notes:**\n',
  },
  {
    id: 'meeting',
    name: 'Meeting',
    description: 'Schedule and prepare for a meeting',
    icon: IconCalendar,
    color: 'green',
    defaultPriority: 'medium',
    defaultStatus: 'todo',
    estimatedHours: 1,
    tags: ['meeting'],
    titleTemplate: 'Meeting: [Topic]',
    descriptionTemplate: '**Meeting Topic:**\n\n**Attendees:**\n- \n- \n\n**Agenda:**\n1. \n2. \n3. \n\n**Preparation Notes:**\n',
  },
  {
    id: 'project',
    name: 'Project Task',
    description: 'General project-related task',
    icon: IconBriefcase,
    color: 'purple',
    defaultPriority: 'medium',
    defaultStatus: 'todo',
    estimatedHours: 4,
    tags: ['project'],
    titleTemplate: '[Project Name] - [Task]',
    descriptionTemplate: '**Project:**\n\n**Objective:**\n\n**Tasks:**\n- [ ] \n- [ ] \n- [ ] \n\n**Resources Needed:**\n\n**Deliverables:**\n',
  },
  {
    id: 'personal',
    name: 'Personal Task',
    description: 'Personal or life-related task',
    icon: IconHeart,
    color: 'pink',
    defaultPriority: 'low',
    defaultStatus: 'todo',
    estimatedHours: null,
    tags: ['personal'],
    titleTemplate: '[Personal Task]',
    descriptionTemplate: '**Description:**\n\n**Why it matters:**\n\n**Steps:**\n1. \n2. \n3. \n',
  },
  {
    id: 'goal',
    name: 'Goal/Milestone',
    description: 'Long-term goal or milestone tracking',
    icon: IconTarget,
    color: 'orange',
    defaultPriority: 'high',
    defaultStatus: 'todo',
    estimatedHours: null,
    tags: ['goal', 'milestone'],
    titleTemplate: 'Goal: [Goal Description]',
    descriptionTemplate: '**Goal:**\n\n**Why this goal matters:**\n\n**Success Criteria:**\n- [ ] \n- [ ] \n- [ ] \n\n**Key Milestones:**\n1. \n2. \n3. \n\n**Action Steps:**\n- [ ] \n- [ ] \n- [ ] \n',
  },
];

export function TaskTemplates({ opened, onClose, selectedFolder }: TaskTemplatesProps) {
  const { addTask, templates, createTaskFromTemplate } = useAppStore();
  const [customTitle, setCustomTitle] = useState('');
  const [manageModalOpen, setManageModalOpen] = useState(false);

  const handleUseTemplate = (template: TaskTemplate) => {
    const title = customTitle || template.titleTemplate;
    
    const taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> = {
      folderId: selectedFolder,
      title: title,
      description: template.descriptionTemplate,
      status: template.defaultStatus,
      priority: template.defaultPriority,
      dueDate: null,
      tags: [...template.tags],
      estimatedHours: template.estimatedHours,
    };

    addTask(taskData);
    setCustomTitle('');
    onClose();
  };

  const handleUseCustomTemplate = (templateId: string) => {
    createTaskFromTemplate(templateId, selectedFolder);
    onClose();
  };

  return (
    <>
      <Modal
        opened={opened}
        onClose={onClose}
        size="xl"
        title={
          <Group gap="sm" justify="space-between" style={{ width: '100%' }}>
            <Group gap="sm">
              <IconTemplate size={20} />
              <Text fw={600} size="lg">Task Templates</Text>
            </Group>
            <Button
              size="sm"
              variant="light"
              leftSection={<IconEdit size={16} />}
              onClick={() => setManageModalOpen(true)}
            >
              Manage Templates
            </Button>
          </Group>
        }
      >
        <Tabs defaultValue="built-in" keepMounted={false}>
          <Tabs.List>
            <Tabs.Tab value="built-in" leftSection={<IconStar size={16} />}>
              Built-in Templates
            </Tabs.Tab>
            <Tabs.Tab value="custom" leftSection={<IconUser size={16} />}>
              My Templates ({templates.length})
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="built-in" pt="lg">
            <Stack gap="lg">
              <Text size="sm" c="dimmed">
                Choose from our pre-made templates with optimized content and settings.
              </Text>

              <TextInput
                placeholder="Custom task title (optional)"
                value={customTitle}
                onChange={(event) => setCustomTitle(event.currentTarget.value)}
                leftSection={<IconPlus size={16} />}
                description="Override the default template title"
              />

              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                {defaultTemplates.map((template) => {
                  const Icon = template.icon;
                  
                  return (
                    <Card 
                      key={template.id} 
                      padding="lg" 
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleUseTemplate(template)}
                    >
                      <Stack gap="sm">
                        <Group justify="space-between">
                          <Group gap="sm">
                            <Icon size={24} color={`var(--mantine-color-${template.color}-6)`} />
                            <Text fw={600} size="sm">
                              {template.name}
                            </Text>
                          </Group>
                          
                          <Badge 
                            color={template.color} 
                            variant="light" 
                            size="xs"
                          >
                            {template.defaultPriority}
                          </Badge>
                        </Group>

                        <Text size="xs" c="dimmed">
                          {template.description}
                        </Text>

                        <Group gap="xs" justify="space-between">
                          <Group gap="xs">
                            {template.tags.slice(0, 2).map(tag => (
                              <Badge key={tag} variant="outline" size="xs">
                                {tag}
                              </Badge>
                            ))}
                            {template.tags.length > 2 && (
                              <Badge variant="outline" size="xs" c="dimmed">
                                +{template.tags.length - 2}
                              </Badge>
                            )}
                          </Group>
                          
                          {template.estimatedHours && (
                            <Text size="xs" c="dimmed">
                              ~{template.estimatedHours}h
                            </Text>
                          )}
                        </Group>

                        <Button 
                          size="xs" 
                          variant="light" 
                          color={template.color}
                          fullWidth
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUseTemplate(template);
                          }}
                        >
                          Use Template
                        </Button>
                      </Stack>
                    </Card>
                  );
                })}
              </SimpleGrid>
            </Stack>
          </Tabs.Panel>

          <Tabs.Panel value="custom" pt="lg">
            <Stack gap="lg">
              <Group justify="space-between">
                <Text size="sm" c="dimmed">
                  Your custom templates - create, edit, and organize your own task templates.
                </Text>
                <Button 
                  size="sm" 
                  leftSection={<IconPlus size={16} />}
                  onClick={() => setManageModalOpen(true)}
                >
                  Create Template
                </Button>
              </Group>

              {templates.length === 0 ? (
                <Card p="xl" ta="center">
                  <Stack gap="sm">
                    <IconTemplate size={48} style={{ margin: '0 auto', opacity: 0.5 }} />
                    <Text c="dimmed">No custom templates yet</Text>
                    <Button 
                      variant="light" 
                      onClick={() => setManageModalOpen(true)}
                      leftSection={<IconPlus size={16} />}
                    >
                      Create your first template
                    </Button>
                  </Stack>
                </Card>
              ) : (
                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                  {templates.map((template) => (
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
                            <Badge size="xs" variant="light">
                              {template.template.priority}
                            </Badge>
                            <Badge size="xs" variant="light">
                              {template.template.status.replace('-', ' ')}
                            </Badge>
                            {template.template.estimatedHours && (
                              <Text size="xs" c="dimmed">
                                ~{template.template.estimatedHours}h
                              </Text>
                            )}
                          </Group>

                          {template.template.tags.length > 0 && (
                            <Group gap="xs">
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
                          onClick={() => handleUseCustomTemplate(template.id)}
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
          </Tabs.Panel>
        </Tabs>

        <Group justify="flex-end" mt="lg">
          <Button variant="default" onClick={onClose}>
            Close
          </Button>
        </Group>
      </Modal>

      <TaskTemplatesModal
        opened={manageModalOpen}
        onClose={() => setManageModalOpen(false)}
      />
    </>
  );
}
