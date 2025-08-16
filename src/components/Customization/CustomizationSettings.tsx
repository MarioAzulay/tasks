import React, { useState } from 'react';
import {
  Modal,
  Stack,
  Group,
  Text,
  Button,
  Tabs,
  Card,
  Switch,
  Select,
  NumberInput,
  ColorInput,
  Divider,
  Alert,
  Badge,
  ActionIcon,
  Tooltip,
  SimpleGrid,
  Box,
} from '@mantine/core';
import {
  IconPalette,
  IconLayout,
  IconSettings,
  IconEye,
  IconBrush,
  IconSparkles,
  IconPaletteOff,
  IconLayoutGrid,
  IconLayoutList,
  IconAdjustments,
  IconColorSwatch,
  IconInfoCircle,
} from '@tabler/icons-react';
import { ThemeSelector } from './ThemeSelector';
import { getCurrentTheme } from '../../lib/themes';

interface CustomizationSettingsProps {
  opened: boolean;
  onClose: () => void;
}

interface CustomizationConfig {
  // Theme settings
  enableCustomThemes: boolean;
  autoThemeSwitch: boolean;
  themeTransitionDuration: number;
  
  // Layout settings
  defaultViewMode: 'list' | 'kanban';
  compactMode: boolean;
  showTaskDetails: boolean;
  showPriorityColors: boolean;
  showStatusIcons: boolean;
  
  // Display settings
  fontSize: 'small' | 'medium' | 'large';
  borderRadius: 'none' | 'small' | 'medium' | 'large';
  shadowIntensity: 'none' | 'light' | 'medium' | 'heavy';
  animationSpeed: 'slow' | 'normal' | 'fast';
  
  // Custom colors
  customPrimaryColor: string;
  customAccentColor: string;
  customSuccessColor: string;
  customWarningColor: string;
  customErrorColor: string;
  
  // Advanced settings
  enableAnimations: boolean;
  enableHoverEffects: boolean;
  enableFocusIndicators: boolean;
  enableReducedMotion: boolean;
}

export function CustomizationSettings({ opened, onClose }: CustomizationSettingsProps) {
  const [themeSelectorOpen, setThemeSelectorOpen] = useState(false);
  const [config, setConfig] = useState<CustomizationConfig>({
    enableCustomThemes: true,
    autoThemeSwitch: false,
    themeTransitionDuration: 300,
    defaultViewMode: 'list',
    compactMode: false,
    showTaskDetails: true,
    showPriorityColors: true,
    showStatusIcons: true,
    fontSize: 'medium',
    borderRadius: 'medium',
    shadowIntensity: 'medium',
    animationSpeed: 'normal',
    customPrimaryColor: '#5E81AC',
    customAccentColor: '#88C0D0',
    customSuccessColor: '#A3BE8C',
    customWarningColor: '#EBCB8B',
    customErrorColor: '#BF616A',
    enableAnimations: true,
    enableHoverEffects: true,
    enableFocusIndicators: true,
    enableReducedMotion: false,
  });

  const currentTheme = getCurrentTheme();

  const handleConfigChange = (key: keyof CustomizationConfig, value: any) => {
    setConfig(prev => ({
      ...prev,
      [key]: value,
    }));
    
    // Save to localStorage
    localStorage.setItem('planner-customization', JSON.stringify({
      ...config,
      [key]: value,
    }));
  };

  const handleResetToDefaults = () => {
    if (confirm('Are you sure you want to reset all customization settings to defaults?')) {
      setConfig({
        enableCustomThemes: true,
        autoThemeSwitch: false,
        themeTransitionDuration: 300,
        defaultViewMode: 'list',
        compactMode: false,
        showTaskDetails: true,
        showPriorityColors: true,
        showStatusIcons: true,
        fontSize: 'medium',
        borderRadius: 'medium',
        shadowIntensity: 'medium',
        animationSpeed: 'normal',
        customPrimaryColor: '#5E81AC',
        customAccentColor: '#88C0D0',
        customSuccessColor: '#A3BE8C',
        customWarningColor: '#EBCB8B',
        customErrorColor: '#BF616A',
        enableAnimations: true,
        enableHoverEffects: true,
        enableFocusIndicators: true,
        enableReducedMotion: false,
      });
      localStorage.removeItem('planner-customization');
    }
  };

  return (
    <>
      <Modal
        opened={opened}
        onClose={onClose}
        size="lg"
        title={
          <Group gap="sm">
            <IconSettings size={20} />
            <Text fw={600} size="lg">
              Customization Settings
            </Text>
          </Group>
        }
      >
        <Tabs defaultValue="themes">
          <Tabs.List>
            <Tabs.Tab value="themes" leftSection={<IconPalette size={16} />}>
              Themes
            </Tabs.Tab>
            <Tabs.Tab value="layout" leftSection={<IconLayout size={16} />}>
              Layout
            </Tabs.Tab>
            <Tabs.Tab value="display" leftSection={<IconEye size={16} />}>
              Display
            </Tabs.Tab>
            <Tabs.Tab value="advanced" leftSection={<IconAdjustments size={16} />}>
              Advanced
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="themes" pt="lg">
            <Stack gap="md">
              <Alert
                variant="light"
                color="blue"
                icon={<IconPalette size={16} />}
                style={{
                  backgroundColor: currentTheme.colors.surface,
                  borderColor: currentTheme.colors.border,
                  color: currentTheme.colors.text,
                }}
              >
                <Text size="sm" style={{ color: currentTheme.colors.text }}>
                  <strong>Current Theme:</strong> {currentTheme.name}
                </Text>
              </Alert>

              <Card withBorder p="md">
                <Stack gap="md">
                  <Group justify="space-between" align="center">
                    <Text fw={500}>Theme Management</Text>
                    <Button
                      size="sm"
                      onClick={() => setThemeSelectorOpen(true)}
                      leftSection={<IconPalette size={16} />}
                      style={{
                        backgroundColor: currentTheme.colors.primary,
                        color: currentTheme.colors.text,
                      }}
                    >
                      Choose Theme
                    </Button>
                  </Group>

                  <Switch
                    label="Enable Custom Themes"
                    description="Allow custom theme selection and preview"
                    checked={config.enableCustomThemes}
                    onChange={(event) => handleConfigChange('enableCustomThemes', event.currentTarget.checked)}
                  />

                  <Switch
                    label="Auto Theme Switch"
                    description="Automatically switch themes based on system preference"
                    checked={config.autoThemeSwitch}
                    onChange={(event) => handleConfigChange('autoThemeSwitch', event.currentTarget.checked)}
                  />

                  <NumberInput
                    label="Theme Transition Duration (ms)"
                    description="Duration of theme switching animation"
                    value={config.themeTransitionDuration}
                    onChange={(value) => handleConfigChange('themeTransitionDuration', value)}
                    min={0}
                    max={1000}
                    step={50}
                  />
                </Stack>
              </Card>

              <Card withBorder p="md">
                <Stack gap="md">
                  <Text fw={500}>Custom Colors</Text>
                  
                  <SimpleGrid cols={2} spacing="md">
                    <ColorInput
                      label="Primary Color"
                      value={config.customPrimaryColor}
                      onChange={(value) => handleConfigChange('customPrimaryColor', value)}
                      format="hex"
                    />
                    <ColorInput
                      label="Accent Color"
                      value={config.customAccentColor}
                      onChange={(value) => handleConfigChange('customAccentColor', value)}
                      format="hex"
                    />
                    <ColorInput
                      label="Success Color"
                      value={config.customSuccessColor}
                      onChange={(value) => handleConfigChange('customSuccessColor', value)}
                      format="hex"
                    />
                    <ColorInput
                      label="Warning Color"
                      value={config.customWarningColor}
                      onChange={(value) => handleConfigChange('customWarningColor', value)}
                      format="hex"
                    />
                    <ColorInput
                      label="Error Color"
                      value={config.customErrorColor}
                      onChange={(value) => handleConfigChange('customErrorColor', value)}
                      format="hex"
                    />
                  </SimpleGrid>
                </Stack>
              </Card>
            </Stack>
          </Tabs.Panel>

          <Tabs.Panel value="layout" pt="lg">
            <Stack gap="md">
              <Card withBorder p="md">
                <Stack gap="md">
                  <Text fw={500}>View Settings</Text>
                  
                  <Select
                    label="Default View Mode"
                    description="Default view when opening the app"
                    value={config.defaultViewMode}
                    onChange={(value) => handleConfigChange('defaultViewMode', value)}
                    data={[
                      { value: 'list', label: 'List View' },
                      { value: 'kanban', label: 'Kanban Board' },
                    ]}
                  />

                  <Switch
                    label="Compact Mode"
                    description="Reduce spacing and padding for more content"
                    checked={config.compactMode}
                    onChange={(event) => handleConfigChange('compactMode', event.currentTarget.checked)}
                  />

                  <Switch
                    label="Show Task Details"
                    description="Display task descriptions and metadata"
                    checked={config.showTaskDetails}
                    onChange={(event) => handleConfigChange('showTaskDetails', event.currentTarget.checked)}
                  />

                  <Switch
                    label="Show Priority Colors"
                    description="Color-code tasks by priority"
                    checked={config.showPriorityColors}
                    onChange={(event) => handleConfigChange('showPriorityColors', event.currentTarget.checked)}
                  />

                  <Switch
                    label="Show Status Icons"
                    description="Display status icons on task cards"
                    checked={config.showStatusIcons}
                    onChange={(event) => handleConfigChange('showStatusIcons', event.currentTarget.checked)}
                  />
                </Stack>
              </Card>
            </Stack>
          </Tabs.Panel>

          <Tabs.Panel value="display" pt="lg">
            <Stack gap="md">
              <Card withBorder p="md">
                <Stack gap="md">
                  <Text fw={500}>Visual Settings</Text>
                  
                  <Select
                    label="Font Size"
                    description="Base font size for the application"
                    value={config.fontSize}
                    onChange={(value) => handleConfigChange('fontSize', value)}
                    data={[
                      { value: 'small', label: 'Small' },
                      { value: 'medium', label: 'Medium' },
                      { value: 'large', label: 'Large' },
                    ]}
                  />

                  <Select
                    label="Border Radius"
                    description="Corner rounding for cards and buttons"
                    value={config.borderRadius}
                    onChange={(value) => handleConfigChange('borderRadius', value)}
                    data={[
                      { value: 'none', label: 'None' },
                      { value: 'small', label: 'Small' },
                      { value: 'medium', label: 'Medium' },
                      { value: 'large', label: 'Large' },
                    ]}
                  />

                  <Select
                    label="Shadow Intensity"
                    description="Depth and shadow effects"
                    value={config.shadowIntensity}
                    onChange={(value) => handleConfigChange('shadowIntensity', value)}
                    data={[
                      { value: 'none', label: 'None' },
                      { value: 'light', label: 'Light' },
                      { value: 'medium', label: 'Medium' },
                      { value: 'heavy', label: 'Heavy' },
                    ]}
                  />

                  <Select
                    label="Animation Speed"
                    description="Speed of UI animations and transitions"
                    value={config.animationSpeed}
                    onChange={(value) => handleConfigChange('animationSpeed', value)}
                    data={[
                      { value: 'slow', label: 'Slow' },
                      { value: 'normal', label: 'Normal' },
                      { value: 'fast', label: 'Fast' },
                    ]}
                  />
                </Stack>
              </Card>
            </Stack>
          </Tabs.Panel>

          <Tabs.Panel value="advanced" pt="lg">
            <Stack gap="md">
              <Card withBorder p="md">
                <Stack gap="md">
                  <Text fw={500}>Advanced Settings</Text>
                  
                  <Switch
                    label="Enable Animations"
                    description="Show smooth transitions and animations"
                    checked={config.enableAnimations}
                    onChange={(event) => handleConfigChange('enableAnimations', event.currentTarget.checked)}
                  />

                  <Switch
                    label="Enable Hover Effects"
                    description="Show hover states and effects"
                    checked={config.enableHoverEffects}
                    onChange={(event) => handleConfigChange('enableHoverEffects', event.currentTarget.checked)}
                  />

                  <Switch
                    label="Enable Focus Indicators"
                    description="Show focus indicators for accessibility"
                    checked={config.enableFocusIndicators}
                    onChange={(event) => handleConfigChange('enableFocusIndicators', event.currentTarget.checked)}
                  />

                  <Switch
                    label="Enable Reduced Motion"
                    description="Reduce motion for users with vestibular disorders"
                    checked={config.enableReducedMotion}
                    onChange={(event) => handleConfigChange('enableReducedMotion', event.currentTarget.checked)}
                  />
                </Stack>
              </Card>

              <Alert variant="light" color="orange" icon={<IconInfoCircle size={16} />}>
                <Text size="sm">
                  <strong>Note:</strong> Some settings may require a page refresh to take full effect.
                </Text>
              </Alert>
            </Stack>
          </Tabs.Panel>
        </Tabs>

        <Divider my="lg" />

        {/* Actions */}
        <Group justify="space-between">
          <Button
            variant="light"
            color="red"
            onClick={handleResetToDefaults}
            leftSection={<IconPaletteOff size={16} />}
          >
            Reset to Defaults
          </Button>
          
          <Group gap="sm">
            <Button variant="default" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={onClose}
              leftSection={<IconSparkles size={16} />}
              style={{
                backgroundColor: currentTheme.colors.primary,
                color: currentTheme.colors.text,
              }}
            >
              Apply Settings
            </Button>
          </Group>
        </Group>
      </Modal>

      <ThemeSelector
        opened={themeSelectorOpen}
        onClose={() => setThemeSelectorOpen(false)}
      />
    </>
  );
}
