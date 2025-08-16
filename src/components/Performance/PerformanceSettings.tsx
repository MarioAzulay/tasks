import React, { useState, useEffect } from 'react';
import {
  Modal,
  Stack,
  Group,
  Text,
  Button,
  Tabs,
  Alert,
  Badge,
  Card,
  Switch,
  NumberInput,
  Select,
  Progress,
  ActionIcon,
  Tooltip,
  Table,
  Code,
} from '@mantine/core';
import {
  IconBolt,
  IconRefresh,
  IconTrash,
  IconEye,
  IconGauge,
  IconDatabase,
  IconClock,
  IconSettings,
  IconChartLine,
} from '@tabler/icons-react';
import { useAppStore } from '../../store';
import { globalSearchIndex } from '../../lib/searchIndex';

interface PerformanceSettingsProps {
  opened: boolean;
  onClose: () => void;
}

interface PerformanceConfig {
  enableVirtualization: boolean;
  enableLazyLoading: boolean;
  enableSearchIndexing: boolean;
  debounceDelay: number;
  pageSize: number;
  itemHeight: number;
  virtualScrollOverscan: number;
  searchResultLimit: number;
}

export function PerformanceSettings({ opened, onClose }: PerformanceSettingsProps) {
  const { tasks, getSearchIndexStats, rebuildSearchIndex } = useAppStore();
  const [config, setConfig] = useState<PerformanceConfig>({
    enableVirtualization: true,
    enableLazyLoading: false,
    enableSearchIndexing: true,
    debounceDelay: 300,
    pageSize: 50,
    itemHeight: 180,
    virtualScrollOverscan: 3,
    searchResultLimit: 1000,
  });
  
  const [isRebuilding, setIsRebuilding] = useState(false);
  const [performanceMetrics, setPerformanceMetrics] = useState({
    renderCount: 0,
    lastRenderTime: 0,
    searchTime: 0,
    filterTime: 0,
    memoryUsage: 0,
  });

  // Load config from localStorage on mount
  useEffect(() => {
    const savedConfig = localStorage.getItem('plannerPerformanceConfig');
    if (savedConfig) {
      try {
        setConfig(JSON.parse(savedConfig));
      } catch (error) {
        console.error('Failed to load performance config:', error);
      }
    }
  }, []);

  // Save config to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('plannerPerformanceConfig', JSON.stringify(config));
  }, [config]);

  // Update performance metrics periodically
  useEffect(() => {
    const interval = setInterval(() => {
      // Estimate memory usage
      const memoryUsage = (performance as any).memory?.usedJSHeapSize / 1024 / 1024 || 0;
      
      setPerformanceMetrics(prev => ({
        ...prev,
        memoryUsage,
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleRebuildIndex = async () => {
    setIsRebuilding(true);
    const start = performance.now();
    
    try {
      rebuildSearchIndex();
      const duration = performance.now() - start;
      
      setPerformanceMetrics(prev => ({
        ...prev,
        lastRenderTime: duration,
      }));
    } catch (error) {
      console.error('Failed to rebuild search index:', error);
    } finally {
      setIsRebuilding(false);
    }
  };

  const handleClearSearchIndex = () => {
    if (confirm('Are you sure you want to clear the search index? This will impact search performance until rebuilt.')) {
      globalSearchIndex.clear();
    }
  };

  const indexStats = getSearchIndexStats();

  const getPerformanceScore = () => {
    let score = 100;
    
    // Deduct points based on configuration
    if (!config.enableVirtualization && tasks.length > 100) score -= 20;
    if (!config.enableSearchIndexing) score -= 30;
    if (config.debounceDelay < 200) score -= 10;
    if (config.pageSize > 100) score -= 15;
    if (performanceMetrics.memoryUsage > 100) score -= 25;
    
    return Math.max(0, score);
  };

  const performanceScore = getPerformanceScore();

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      size="lg"
      title={
        <Group gap="sm">
          <IconBolt size={20} />
          <Text fw={600} size="lg">
            Performance Settings
          </Text>
          <Badge 
            color={performanceScore >= 80 ? 'green' : performanceScore >= 60 ? 'yellow' : 'red'}
            variant="light"
          >
            Score: {performanceScore}%
          </Badge>
        </Group>
      }
    >
      <Tabs defaultValue="general">
        <Tabs.List>
          <Tabs.Tab value="general" leftSection={<IconSettings size={16} />}>
            General
          </Tabs.Tab>
          <Tabs.Tab value="search" leftSection={<IconDatabase size={16} />}>
            Search Index
          </Tabs.Tab>
          <Tabs.Tab value="metrics" leftSection={<IconChartLine size={16} />}>
            Metrics
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="general" pt="lg">
          <Stack gap="md">
            <Alert variant="light" color="blue" icon={<IconBolt size={16} />}>
              Configure performance optimizations for better responsiveness with large datasets.
            </Alert>

            <Card withBorder p="md">
              <Stack gap="md">
                <Text fw={500}>Rendering Optimizations</Text>
                
                <Switch
                  label="Enable Virtual Scrolling"
                  description="Render only visible items for large lists (recommended for 20+ items)"
                  checked={config.enableVirtualization}
                  onChange={(event) => setConfig(prev => ({
                    ...prev,
                    enableVirtualization: event.currentTarget.checked
                  }))}
                />

                <Switch
                  label="Enable Lazy Loading"
                  description="Load items progressively as user scrolls"
                  checked={config.enableLazyLoading}
                  onChange={(event) => setConfig(prev => ({
                    ...prev,
                    enableLazyLoading: event.currentTarget.checked
                  }))}
                />

                <Group grow>
                  <NumberInput
                    label="Page Size"
                    description="Items per page (lazy loading)"
                    value={config.pageSize}
                    onChange={(value) => setConfig(prev => ({
                      ...prev,
                      pageSize: value as number
                    }))}
                    min={10}
                    max={200}
                    step={10}
                  />

                  <NumberInput
                    label="Item Height (px)"
                    description="Height of each task card"
                    value={config.itemHeight}
                    onChange={(value) => setConfig(prev => ({
                      ...prev,
                      itemHeight: value as number
                    }))}
                    min={120}
                    max={300}
                    step={10}
                  />
                </Group>

                <NumberInput
                  label="Virtual Scroll Overscan"
                  description="Extra items to render outside visible area"
                  value={config.virtualScrollOverscan}
                  onChange={(value) => setConfig(prev => ({
                    ...prev,
                    virtualScrollOverscan: value as number
                  }))}
                  min={1}
                  max={10}
                />
              </Stack>
            </Card>

            <Card withBorder p="md">
              <Stack gap="md">
                <Text fw={500}>Search & Filter Performance</Text>
                
                <Switch
                  label="Enable Search Indexing"
                  description="Build search index for faster text search (recommended)"
                  checked={config.enableSearchIndexing}
                  onChange={(event) => setConfig(prev => ({
                    ...prev,
                    enableSearchIndexing: event.currentTarget.checked
                  }))}
                />

                <Group grow>
                  <NumberInput
                    label="Debounce Delay (ms)"
                    description="Delay before triggering search"
                    value={config.debounceDelay}
                    onChange={(value) => setConfig(prev => ({
                      ...prev,
                      debounceDelay: value as number
                    }))}
                    min={100}
                    max={1000}
                    step={50}
                  />

                  <NumberInput
                    label="Search Result Limit"
                    description="Maximum search results to display"
                    value={config.searchResultLimit}
                    onChange={(value) => setConfig(prev => ({
                      ...prev,
                      searchResultLimit: value as number
                    }))}
                    min={100}
                    max={5000}
                    step={100}
                  />
                </Group>
              </Stack>
            </Card>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="search" pt="lg">
          <Stack gap="md">
            <Alert variant="light" color="blue" icon={<IconDatabase size={16} />}>
              Manage the search index for optimal text search performance.
            </Alert>

            <Card withBorder p="md">
              <Stack gap="md">
                <Group justify="space-between">
                  <Text fw={500}>Search Index Statistics</Text>
                  <Group>
                    <Tooltip label="Rebuild index">
                      <ActionIcon 
                        onClick={handleRebuildIndex}
                        loading={isRebuilding}
                        color="blue"
                      >
                        <IconRefresh size={16} />
                      </ActionIcon>
                    </Tooltip>
                    <Tooltip label="Clear index">
                      <ActionIcon 
                        onClick={handleClearSearchIndex}
                        color="red"
                        variant="light"
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    </Tooltip>
                  </Group>
                </Group>

                <Table>
                  <Table.Tbody>
                    <Table.Tr>
                      <Table.Td><strong>Indexed Tasks</strong></Table.Td>
                      <Table.Td>{indexStats.totalTasks}</Table.Td>
                    </Table.Tr>
                    <Table.Tr>
                      <Table.Td><strong>Total Tokens</strong></Table.Td>
                      <Table.Td>{indexStats.totalTokens}</Table.Td>
                    </Table.Tr>
                    <Table.Tr>
                      <Table.Td><strong>Avg Tokens/Task</strong></Table.Td>
                      <Table.Td>{indexStats.averageTokensPerTask.toFixed(1)}</Table.Td>
                    </Table.Tr>
                    <Table.Tr>
                      <Table.Td><strong>Index Size</strong></Table.Td>
                      <Table.Td>
                        {Math.round(JSON.stringify(indexStats).length / 1024)}KB (est.)
                      </Table.Td>
                    </Table.Tr>
                  </Table.Tbody>
                </Table>

                <Button
                  onClick={handleRebuildIndex}
                  loading={isRebuilding}
                  leftSection={<IconRefresh size={16} />}
                  fullWidth
                >
                  Rebuild Search Index
                </Button>
              </Stack>
            </Card>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="metrics" pt="lg">
          <Stack gap="md">
            <Alert variant="light" color="blue" icon={<IconGauge size={16} />}>
              Monitor application performance and identify bottlenecks.
            </Alert>

            <Card withBorder p="md">
              <Stack gap="md">
                <Text fw={500}>Real-time Metrics</Text>

                <Group grow>
                  <div>
                    <Text size="xl" fw={700} c="blue">
                      {performanceMetrics.memoryUsage.toFixed(1)}MB
                    </Text>
                    <Text size="sm" c="dimmed">Memory Usage</Text>
                    <Progress 
                      value={Math.min(100, (performanceMetrics.memoryUsage / 200) * 100)} 
                      color={performanceMetrics.memoryUsage > 100 ? 'red' : 'blue'}
                      size="sm" 
                    />
                  </div>
                  
                  <div>
                    <Text size="xl" fw={700} c="green">
                      {tasks.length}
                    </Text>
                    <Text size="sm" c="dimmed">Total Tasks</Text>
                  </div>
                  
                  <div>
                    <Text size="xl" fw={700} c="orange">
                      {performanceMetrics.lastRenderTime.toFixed(2)}ms
                    </Text>
                    <Text size="sm" c="dimmed">Last Operation</Text>
                  </div>
                </Group>

                <Table>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Metric</Table.Th>
                      <Table.Th>Value</Table.Th>
                      <Table.Th>Status</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    <Table.Tr>
                      <Table.Td>Virtualization</Table.Td>
                      <Table.Td>{config.enableVirtualization ? 'Enabled' : 'Disabled'}</Table.Td>
                      <Table.Td>
                        <Badge 
                          color={config.enableVirtualization ? 'green' : 'yellow'}
                          size="sm"
                        >
                          {config.enableVirtualization ? 'Optimized' : 'Standard'}
                        </Badge>
                      </Table.Td>
                    </Table.Tr>
                    <Table.Tr>
                      <Table.Td>Search Index</Table.Td>
                      <Table.Td>{config.enableSearchIndexing ? 'Active' : 'Disabled'}</Table.Td>
                      <Table.Td>
                        <Badge 
                          color={config.enableSearchIndexing ? 'green' : 'red'}
                          size="sm"
                        >
                          {config.enableSearchIndexing ? 'Fast' : 'Slow'}
                        </Badge>
                      </Table.Td>
                    </Table.Tr>
                    <Table.Tr>
                      <Table.Td>Debounce Delay</Table.Td>
                      <Table.Td>{config.debounceDelay}ms</Table.Td>
                      <Table.Td>
                        <Badge 
                          color={config.debounceDelay >= 200 ? 'green' : 'yellow'}
                          size="sm"
                        >
                          {config.debounceDelay >= 200 ? 'Optimal' : 'Aggressive'}
                        </Badge>
                      </Table.Td>
                    </Table.Tr>
                  </Table.Tbody>
                </Table>
              </Stack>
            </Card>

            <Alert variant="light" color="orange">
              <Text size="sm">
                <strong>Performance Tips:</strong>
              </Text>
              <Text size="xs" mt="xs">
                • Enable virtualization for 20+ tasks
                • Use search indexing for fast text search
                • Set debounce delay to 200-300ms for optimal responsiveness
                • Monitor memory usage and rebuild index if performance degrades
              </Text>
            </Alert>
          </Stack>
        </Tabs.Panel>
      </Tabs>

      <Group justify="flex-end" mt="lg">
        <Button variant="default" onClick={onClose}>
          Close
        </Button>
      </Group>
    </Modal>
  );
}
