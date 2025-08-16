import React from 'react';
import {
  Group,
  Button,
  Menu,
  Badge,
  Text,
  Checkbox,
  Stack,
  Divider,
  ActionIcon,
} from '@mantine/core';
import {
  IconFilter,
  IconArrowUp,
  IconArrowDown,
  IconCheck,
  IconX,
} from '@tabler/icons-react';
import { useAppStore } from '../../store';
import type { TaskStatus, TaskPriority, FilterState, SortState } from '../../types';

interface FilterSortProps {}

export function FilterSort({}: FilterSortProps) {
  const { filters, sort, setFilters, setSort } = useAppStore();

  const statusOptions: { value: TaskStatus; label: string }[] = [
    { value: 'todo', label: 'To Do' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'done', label: 'Done' },
  ];

  const priorityOptions: { value: TaskPriority; label: string }[] = [
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' },
  ];

  const dueDateOptions: { value: string; label: string }[] = [
    { value: 'overdue', label: 'Overdue' },
    { value: 'today', label: 'Today' },
    { value: 'this-week', label: 'This Week' },
    { value: 'no-due', label: 'No Due Date' },
  ];

  const sortOptions: { value: SortState['field']; label: string }[] = [
    { value: 'createdAt', label: 'Created Date' },
    { value: 'updatedAt', label: 'Updated Date' },
    { value: 'dueDate', label: 'Due Date' },
    { value: 'title', label: 'Title' },
    { value: 'priority', label: 'Priority' },
    { value: 'status', label: 'Status' },
  ];

  const handleStatusChange = (status: TaskStatus, checked: boolean) => {
    const newStatus = checked
      ? [...filters.status, status]
      : filters.status.filter(s => s !== status);
    setFilters({ ...filters, status: newStatus });
  };

  const handlePriorityChange = (priority: TaskPriority, checked: boolean) => {
    const newPriority = checked
      ? [...filters.priority, priority]
      : filters.priority.filter(p => p !== priority);
    setFilters({ ...filters, priority: newPriority });
  };

  const handleDueDateChange = (value: string | null) => {
    setFilters({ ...filters, dueDate: value });
  };

  const handleSortChange = (field: SortState['field']) => {
    if (sort.field === field) {
      // Toggle direction if same field
      setSort({
        field,
        direction: sort.direction === 'asc' ? 'desc' : 'asc'
      });
    } else {
      // Set new field with default direction
      setSort({ field, direction: 'desc' });
    }
  };

  const clearFilters = () => {
    setFilters({
      status: [],
      priority: [],
      tags: [],
      dueDate: null,
      dateRange: null,
      createdDateRange: null,
      estimatedHours: null,
      hasDescription: null,
      hasEstimatedHours: null,
    });
  };

  const hasActiveFilters = 
    filters.status.length > 0 ||
    filters.priority.length > 0 ||
    filters.tags.length > 0 ||
    filters.dueDate !== null ||
    filters.dateRange !== null ||
    filters.createdDateRange !== null ||
    filters.estimatedHours !== null ||
    filters.hasDescription !== null ||
    filters.hasEstimatedHours !== null;

  const SortIcon = sort.direction === 'asc' ? IconArrowUp : IconArrowDown;

  return (
    <Group gap="xs">
      {/* Filters Menu */}
      <Menu shadow="md" width={300} position="bottom-start">
        <Menu.Target>
          <Button
            variant={hasActiveFilters ? 'filled' : 'default'}
            leftSection={<IconFilter size={16} />}
            rightSection={
              hasActiveFilters ? (
                <Badge size="xs" variant="light">
                  {filters.status.length + 
                   filters.priority.length + 
                   (filters.dueDate ? 1 : 0) +
                   (filters.dateRange ? 1 : 0) +
                   (filters.createdDateRange ? 1 : 0) +
                   (filters.estimatedHours ? 1 : 0) +
                   (filters.hasDescription !== null ? 1 : 0) +
                   (filters.hasEstimatedHours !== null ? 1 : 0)}
                </Badge>
              ) : null
            }
            size="sm"
          >
            Filter
          </Button>
        </Menu.Target>

        <Menu.Dropdown>
          <Menu.Label>Status</Menu.Label>
          <Stack gap="xs" p="xs">
            {statusOptions.map(status => (
              <Checkbox
                key={status.value}
                label={status.label}
                checked={filters.status.includes(status.value)}
                onChange={(event) => handleStatusChange(status.value, event.currentTarget.checked)}
              />
            ))}
          </Stack>

          <Divider my="xs" />

          <Menu.Label>Priority</Menu.Label>
          <Stack gap="xs" p="xs">
            {priorityOptions.map(priority => (
              <Checkbox
                key={priority.value}
                label={priority.label}
                checked={filters.priority.includes(priority.value)}
                onChange={(event) => handlePriorityChange(priority.value, event.currentTarget.checked)}
              />
            ))}
          </Stack>

          <Divider my="xs" />

          <Menu.Label>Due Date</Menu.Label>
          <Stack gap="xs" p="xs">
            {dueDateOptions.map(option => (
              <Checkbox
                key={option.value}
                label={option.label}
                checked={filters.dueDate === option.value}
                onChange={(event) => 
                  handleDueDateChange(event.currentTarget.checked ? option.value : null)
                }
              />
            ))}
          </Stack>

          {hasActiveFilters && (
            <>
              <Divider my="xs" />
              <Menu.Item
                leftSection={<IconX size={16} />}
                onClick={clearFilters}
                color="red"
              >
                Clear All Filters
              </Menu.Item>
            </>
          )}
        </Menu.Dropdown>
      </Menu>

      {/* Sort Menu */}
      <Menu shadow="md" width={200} position="bottom-start">
        <Menu.Target>
          <Button
            variant="default"
            leftSection={<SortIcon size={16} />}
            size="sm"
          >
            Sort
          </Button>
        </Menu.Target>

        <Menu.Dropdown>
          <Menu.Label>Sort by</Menu.Label>
          {sortOptions.map(option => (
            <Menu.Item
              key={option.value}
              onClick={() => handleSortChange(option.value)}
              rightSection={
                sort.field === option.value ? (
                  <Group gap={4}>
                    <SortIcon size={14} />
                    <IconCheck size={14} />
                  </Group>
                ) : null
              }
            >
              {option.label}
            </Menu.Item>
          ))}
        </Menu.Dropdown>
      </Menu>

      {/* Active filters display */}
      {hasActiveFilters && (
        <Group gap="xs">
          {filters.status.map(status => (
            <Badge
              key={status}
              variant="light"
              rightSection={
                <ActionIcon
                  size="xs"
                  color="blue"
                  radius="xl"
                  variant="transparent"
                  onClick={() => handleStatusChange(status, false)}
                >
                  <IconX size={10} />
                </ActionIcon>
              }
            >
              {statusOptions.find(s => s.value === status)?.label}
            </Badge>
          ))}
          {filters.priority.map(priority => (
            <Badge
              key={priority}
              variant="light"
              rightSection={
                <ActionIcon
                  size="xs"
                  color="blue"
                  radius="xl"
                  variant="transparent"
                  onClick={() => handlePriorityChange(priority, false)}
                >
                  <IconX size={10} />
                </ActionIcon>
              }
            >
              {priorityOptions.find(p => p.value === priority)?.label}
            </Badge>
          ))}
          {filters.dueDate && (
            <Badge
              variant="light"
              rightSection={
                <ActionIcon
                  size="xs"
                  color="blue"
                  radius="xl"
                  variant="transparent"
                  onClick={() => handleDueDateChange(null)}
                >
                  <IconX size={10} />
                </ActionIcon>
              }
            >
              {dueDateOptions.find(d => d.value === filters.dueDate)?.label}
            </Badge>
          )}
        </Group>
      )}
    </Group>
  );
}
