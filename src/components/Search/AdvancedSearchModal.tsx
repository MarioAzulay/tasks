import React, { useState, useEffect } from 'react';
import {
  Modal,
  Stack,
  Group,
  Text,
  TextInput,
  Button,
  Tabs,
  Card,
  Badge,
  ActionIcon,
  Tooltip,
  Checkbox,
  NumberInput,
  Select,
  Divider,
  Switch,
  SimpleGrid,
  ScrollArea,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import {
  IconSearch,
  IconFilter,
  IconBookmark,
  IconHistory,
  IconX,
  IconPlus,
  IconEdit,
  IconTrash,
  IconStar,
  IconSettings,
} from '@tabler/icons-react';
import { useAppStore } from '../../store';
import type { FilterState, SortState, TaskStatus, TaskPriority } from '../../types';

interface AdvancedSearchModalProps {
  opened: boolean;
  onClose: () => void;
}

export function AdvancedSearchModal({ opened, onClose }: AdvancedSearchModalProps) {
  const {
    searchQuery,
    filters,
    sort,
    savedSearches,
    searchHistory,
    setSearchQuery,
    setFilters,
    setSort,
    addSavedSearch,
    updateSavedSearch,
    deleteSavedSearch,
    applySavedSearch,
    addToSearchHistory,
    clearSearchHistory,
  } = useAppStore();

  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [localFilters, setLocalFilters] = useState<FilterState>(filters);
  const [localSort, setLocalSort] = useState<SortState>(sort);
  const [saveSearchName, setSaveSearchName] = useState('');
  const [editingSavedSearch, setEditingSavedSearch] = useState<string | null>(null);

  useEffect(() => {
    setLocalQuery(searchQuery);
    setLocalFilters(filters);
    setLocalSort(sort);
  }, [searchQuery, filters, sort]);

  const statusOptions: { value: TaskStatus; label: string }[] = [
    { value: 'todo', label: 'To Do' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'on-hold', label: 'On Hold' },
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

  const handleApplySearch = () => {
    setSearchQuery(localQuery);
    setFilters(localFilters);
    setSort(localSort);
    
    // Add to search history if there's a query
    if (localQuery.trim()) {
      // We'll calculate result count in the actual search implementation
      addToSearchHistory(localQuery, 0);
    }
    
    onClose();
  };

  const handleSaveSearch = () => {
    if (!saveSearchName.trim()) return;

    if (editingSavedSearch) {
      updateSavedSearch(editingSavedSearch, {
        name: saveSearchName,
        query: localQuery,
        filters: localFilters,
        sort: localSort,
      });
    } else {
      addSavedSearch({
        name: saveSearchName,
        query: localQuery,
        filters: localFilters,
        sort: localSort,
      });
    }

    setSaveSearchName('');
    setEditingSavedSearch(null);
  };

  const handleLoadSavedSearch = (searchId: string) => {
    applySavedSearch(searchId);
    const savedSearch = savedSearches.find(s => s.id === searchId);
    if (savedSearch) {
      setLocalQuery(savedSearch.query);
      setLocalFilters(savedSearch.filters);
      setLocalSort(savedSearch.sort);
    }
  };

  const handleLoadFromHistory = (query: string) => {
    setLocalQuery(query);
  };

  const clearAllFilters = () => {
    setLocalFilters({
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
    localFilters.status.length > 0 ||
    localFilters.priority.length > 0 ||
    localFilters.tags.length > 0 ||
    localFilters.dueDate !== null ||
    localFilters.dateRange !== null ||
    localFilters.createdDateRange !== null ||
    localFilters.estimatedHours !== null ||
    localFilters.hasDescription !== null ||
    localFilters.hasEstimatedHours !== null;

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="sm">
          <IconSearch size={20} />
          <Text fw={600} size="lg">Advanced Search</Text>
        </Group>
      }
      size="xl"
      scrollAreaComponent={ScrollArea.Autosize}
    >
      <Tabs defaultValue="search" keepMounted={false}>
        <Tabs.List>
          <Tabs.Tab value="search" leftSection={<IconSearch size={16} />}>
            Search & Filter
          </Tabs.Tab>
          <Tabs.Tab value="saved" leftSection={<IconBookmark size={16} />}>
            Saved Searches ({savedSearches.length})
          </Tabs.Tab>
          <Tabs.Tab value="history" leftSection={<IconHistory size={16} />}>
            Search History ({searchHistory.length})
          </Tabs.Tab>
        </Tabs.List>

        {/* Search & Filter Tab */}
        <Tabs.Panel value="search" pt="lg">
          <Stack gap="lg">
            {/* Search Query */}
            <TextInput
              label="Search Query"
              placeholder="Search tasks by title, description, or tags..."
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              leftSection={<IconSearch size={16} />}
              size="md"
            />

            {/* Advanced Filters */}
            <Card withBorder p="md">
              <Stack gap="md">
                <Group justify="space-between">
                  <Text fw={600} size="sm">Advanced Filters</Text>
                  {hasActiveFilters && (
                    <Button size="xs" variant="light" onClick={clearAllFilters}>
                      Clear All
                    </Button>
                  )}
                </Group>

                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                  {/* Status Filter */}
                  <Stack gap="xs">
                    <Text size="sm" fw={500}>Status</Text>
                    {statusOptions.map(status => (
                      <Checkbox
                        key={status.value}
                        label={status.label}
                        checked={localFilters.status.includes(status.value)}
                        onChange={(e) => {
                          const newStatus = e.target.checked
                            ? [...localFilters.status, status.value]
                            : localFilters.status.filter(s => s !== status.value);
                          setLocalFilters({ ...localFilters, status: newStatus });
                        }}
                      />
                    ))}
                  </Stack>

                  {/* Priority Filter */}
                  <Stack gap="xs">
                    <Text size="sm" fw={500}>Priority</Text>
                    {priorityOptions.map(priority => (
                      <Checkbox
                        key={priority.value}
                        label={priority.label}
                        checked={localFilters.priority.includes(priority.value)}
                        onChange={(e) => {
                          const newPriority = e.target.checked
                            ? [...localFilters.priority, priority.value]
                            : localFilters.priority.filter(p => p !== priority.value);
                          setLocalFilters({ ...localFilters, priority: newPriority });
                        }}
                      />
                    ))}
                  </Stack>
                </SimpleGrid>

                <Divider />

                {/* Due Date Filters */}
                <Stack gap="sm">
                  <Text size="sm" fw={500}>Due Date</Text>
                  <Group gap="sm">
                    {dueDateOptions.map(option => (
                      <Checkbox
                        key={option.value}
                        label={option.label}
                        checked={localFilters.dueDate === option.value}
                        onChange={(e) => {
                          setLocalFilters({
                            ...localFilters,
                            dueDate: e.target.checked ? option.value as any : null
                          });
                        }}
                      />
                    ))}
                  </Group>
                  
                  <Group gap="sm">
                    <DateInput
                      label="Due Date From"
                      placeholder="Start date"
                      value={localFilters.dateRange?.start || null}
                      onChange={(date) => {
                        if (date) {
                          setLocalFilters({
                            ...localFilters,
                            dateRange: {
                              start: date,
                              end: localFilters.dateRange?.end || date
                            }
                          });
                        } else {
                          setLocalFilters({
                            ...localFilters,
                            dateRange: null
                          });
                        }
                      }}
                      style={{ flex: 1 }}
                    />
                    <DateInput
                      label="Due Date To"
                      placeholder="End date"
                      value={localFilters.dateRange?.end || null}
                      onChange={(date) => {
                        if (date && localFilters.dateRange?.start) {
                          setLocalFilters({
                            ...localFilters,
                            dateRange: {
                              start: localFilters.dateRange.start,
                              end: date
                            }
                          });
                        }
                      }}
                      style={{ flex: 1 }}
                    />
                  </Group>
                </Stack>

                <Divider />

                {/* Creation Date Filters */}
                <Stack gap="sm">
                  <Text size="sm" fw={500}>Creation Date Range</Text>
                  <Group gap="sm">
                    <DateInput
                      label="Created From"
                      placeholder="Start date"
                      value={localFilters.createdDateRange?.start || null}
                      onChange={(date) => {
                        if (date) {
                          setLocalFilters({
                            ...localFilters,
                            createdDateRange: {
                              start: date,
                              end: localFilters.createdDateRange?.end || date
                            }
                          });
                        } else {
                          setLocalFilters({
                            ...localFilters,
                            createdDateRange: null
                          });
                        }
                      }}
                      style={{ flex: 1 }}
                    />
                    <DateInput
                      label="Created To"
                      placeholder="End date"
                      value={localFilters.createdDateRange?.end || null}
                      onChange={(date) => {
                        if (date && localFilters.createdDateRange?.start) {
                          setLocalFilters({
                            ...localFilters,
                            createdDateRange: {
                              start: localFilters.createdDateRange.start,
                              end: date
                            }
                          });
                        }
                      }}
                      style={{ flex: 1 }}
                    />
                  </Group>
                </Stack>

                <Divider />

                {/* Estimated Hours Filter */}
                <Stack gap="sm">
                  <Text size="sm" fw={500}>Estimated Hours</Text>
                  <Group gap="sm">
                    <NumberInput
                      label="Min Hours"
                      placeholder="0"
                      min={0}
                      step={0.5}
                      value={localFilters.estimatedHours?.min || ''}
                      onChange={(value) => {
                        const numValue = typeof value === 'number' ? value : null;
                        setLocalFilters({
                          ...localFilters,
                          estimatedHours: {
                            min: numValue,
                            max: localFilters.estimatedHours?.max || null
                          }
                        });
                      }}
                      style={{ flex: 1 }}
                    />
                    <NumberInput
                      label="Max Hours"
                      placeholder="100"
                      min={0}
                      step={0.5}
                      value={localFilters.estimatedHours?.max || ''}
                      onChange={(value) => {
                        const numValue = typeof value === 'number' ? value : null;
                        setLocalFilters({
                          ...localFilters,
                          estimatedHours: {
                            min: localFilters.estimatedHours?.min || null,
                            max: numValue
                          }
                        });
                      }}
                      style={{ flex: 1 }}
                    />
                  </Group>
                </Stack>

                <Divider />

                {/* Content Filters */}
                <Stack gap="sm">
                  <Text size="sm" fw={500}>Content Requirements</Text>
                  <Group gap="md">
                    <Switch
                      label="Has Description"
                      checked={localFilters.hasDescription === true}
                      onChange={(e) => {
                        setLocalFilters({
                          ...localFilters,
                          hasDescription: e.target.checked ? true : null
                        });
                      }}
                    />
                    <Switch
                      label="Has Estimated Hours"
                      checked={localFilters.hasEstimatedHours === true}
                      onChange={(e) => {
                        setLocalFilters({
                          ...localFilters,
                          hasEstimatedHours: e.target.checked ? true : null
                        });
                      }}
                    />
                  </Group>
                </Stack>
              </Stack>
            </Card>

            {/* Sort Options */}
            <Card withBorder p="md">
              <Stack gap="md">
                <Text fw={600} size="sm">Sort Options</Text>
                <Group gap="sm">
                  <Select
                    label="Sort By"
                    data={sortOptions.map(opt => ({ value: opt.value, label: opt.label }))}
                    value={localSort.field}
                    onChange={(value) => {
                      if (value) {
                        setLocalSort({ ...localSort, field: value as SortState['field'] });
                      }
                    }}
                    style={{ flex: 1 }}
                  />
                  <Select
                    label="Direction"
                    data={[
                      { value: 'asc', label: 'Ascending' },
                      { value: 'desc', label: 'Descending' }
                    ]}
                    value={localSort.direction}
                    onChange={(value) => {
                      if (value) {
                        setLocalSort({ ...localSort, direction: value as 'asc' | 'desc' });
                      }
                    }}
                    style={{ flex: 1 }}
                  />
                </Group>
              </Stack>
            </Card>

            {/* Save Search */}
            <Card withBorder p="md">
              <Stack gap="md">
                <Text fw={600} size="sm">Save This Search</Text>
                <Group gap="sm">
                  <TextInput
                    placeholder="Enter search name..."
                    value={saveSearchName}
                    onChange={(e) => setSaveSearchName(e.target.value)}
                    style={{ flex: 1 }}
                  />
                  <Button
                    leftSection={<IconBookmark size={16} />}
                    onClick={handleSaveSearch}
                    disabled={!saveSearchName.trim()}
                  >
                    {editingSavedSearch ? 'Update' : 'Save'}
                  </Button>
                </Group>
              </Stack>
            </Card>

            {/* Action Buttons */}
            <Group justify="flex-end" gap="sm">
              <Button variant="default" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={handleApplySearch} leftSection={<IconSearch size={16} />}>
                Apply Search
              </Button>
            </Group>
          </Stack>
        </Tabs.Panel>

        {/* Saved Searches Tab */}
        <Tabs.Panel value="saved" pt="lg">
          <Stack gap="md">
            {savedSearches.length === 0 ? (
              <Card p="xl" ta="center">
                <Stack gap="sm">
                  <IconBookmark size={48} style={{ margin: '0 auto', opacity: 0.5 }} />
                  <Text c="dimmed">No saved searches yet</Text>
                  <Text size="sm" c="dimmed">
                    Create a search in the Search & Filter tab and save it for quick access
                  </Text>
                </Stack>
              </Card>
            ) : (
              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                {savedSearches.map((search) => (
                  <Card key={search.id} withBorder p="md">
                    <Stack gap="sm">
                      <Group justify="space-between" align="flex-start">
                        <Stack gap="xs" style={{ flex: 1 }}>
                          <Text fw={600} size="sm">{search.name}</Text>
                          {search.query && (
                            <Text size="xs" c="dimmed" lineClamp={1}>
                              "{search.query}"
                            </Text>
                          )}
                          <Text size="xs" c="dimmed">
                            Created: {new Date(search.createdAt).toLocaleDateString()}
                          </Text>
                        </Stack>
                        
                        <Group gap="xs">
                          <Tooltip label="Edit search">
                            <ActionIcon
                              size="sm"
                              variant="subtle"
                              onClick={() => {
                                setEditingSavedSearch(search.id);
                                setSaveSearchName(search.name);
                                setLocalQuery(search.query);
                                setLocalFilters(search.filters);
                                setLocalSort(search.sort);
                              }}
                            >
                              <IconEdit size={14} />
                            </ActionIcon>
                          </Tooltip>
                          <Tooltip label="Delete search">
                            <ActionIcon
                              size="sm"
                              variant="subtle"
                              color="red"
                              onClick={() => {
                                if (confirm(`Delete saved search "${search.name}"?`)) {
                                  deleteSavedSearch(search.id);
                                }
                              }}
                            >
                              <IconTrash size={14} />
                            </ActionIcon>
                          </Tooltip>
                        </Group>
                      </Group>

                      <Button
                        size="sm"
                        onClick={() => handleLoadSavedSearch(search.id)}
                        leftSection={<IconStar size={14} />}
                      >
                        Use Search
                      </Button>
                    </Stack>
                  </Card>
                ))}
              </SimpleGrid>
            )}
          </Stack>
        </Tabs.Panel>

        {/* Search History Tab */}
        <Tabs.Panel value="history" pt="lg">
          <Stack gap="md">
            <Group justify="space-between">
              <Text size="sm" c="dimmed">Recent searches are automatically saved here</Text>
              {searchHistory.length > 0 && (
                <Button
                  size="sm"
                  variant="light"
                  color="red"
                  onClick={() => {
                    if (confirm('Clear all search history?')) {
                      clearSearchHistory();
                    }
                  }}
                >
                  Clear History
                </Button>
              )}
            </Group>

            {searchHistory.length === 0 ? (
              <Card p="xl" ta="center">
                <Stack gap="sm">
                  <IconHistory size={48} style={{ margin: '0 auto', opacity: 0.5 }} />
                  <Text c="dimmed">No search history yet</Text>
                  <Text size="sm" c="dimmed">
                    Your recent searches will appear here for quick access
                  </Text>
                </Stack>
              </Card>
            ) : (
              <Stack gap="xs">
                {searchHistory.map((item) => (
                  <Card key={item.id} withBorder p="sm">
                    <Group justify="space-between">
                      <Stack gap={4} style={{ flex: 1 }}>
                        <Text size="sm" fw={500}>{item.query}</Text>
                        <Group gap="xs">
                          <Text size="xs" c="dimmed">
                            {new Date(item.timestamp).toLocaleString()}
                          </Text>
                          <Badge size="xs" variant="light">
                            {item.resultCount} results
                          </Badge>
                        </Group>
                      </Stack>
                      <Button
                        size="xs"
                        variant="light"
                        onClick={() => handleLoadFromHistory(item.query)}
                      >
                        Use
                      </Button>
                    </Group>
                  </Card>
                ))}
              </Stack>
            )}
          </Stack>
        </Tabs.Panel>
      </Tabs>
    </Modal>
  );
}
