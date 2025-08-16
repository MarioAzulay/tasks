import React, { useState } from 'react';
import {
  Modal,
  Stack,
  Group,
  Text,
  Button,
  Tabs,
  Card,
  Badge,
  ActionIcon,
  Tooltip,
  SimpleGrid,
  Box,
  Divider,
  Alert,
} from '@mantine/core';
import {
  IconPalette,
  IconSun,
  IconMoon,
  IconCheck,
  IconEye,
  IconBrush,
  IconSparkles,
} from '@tabler/icons-react';
import { themes, themeCategories, type Theme, applyTheme, getCurrentTheme } from '../../lib/themes';

interface ThemeSelectorProps {
  opened: boolean;
  onClose: () => void;
}

interface ThemePreviewCardProps {
  theme: Theme;
  isSelected: boolean;
  onSelect: (theme: Theme) => void;
}

function ThemePreviewCard({ theme, isSelected, onSelect }: ThemePreviewCardProps) {
  return (
    <Card
      withBorder
      padding="md"
      radius="md"
      style={{
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        borderColor: isSelected ? theme.colors.primary : undefined,
        borderWidth: isSelected ? 2 : 1,
        backgroundColor: theme.colors.surface,
        color: theme.colors.text,
      }}
      onClick={() => onSelect(theme)}
    >
      <Stack gap="sm">
        {/* Theme Preview */}
        <Box
          style={{
            height: 80,
            borderRadius: 8,
            background: `linear-gradient(135deg, ${theme.preview.primary} 0%, ${theme.preview.secondary} 50%, ${theme.preview.accent} 100%)`,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Preview Elements */}
          <Box
            style={{
              position: 'absolute',
              top: 8,
              left: 8,
              width: 20,
              height: 20,
              borderRadius: 4,
              backgroundColor: theme.colors.surface,
              opacity: 0.8,
            }}
          />
          <Box
            style={{
              position: 'absolute',
              top: 8,
              right: 8,
              width: 16,
              height: 16,
              borderRadius: '50%',
              backgroundColor: theme.colors.accent,
            }}
          />
          <Box
            style={{
              position: 'absolute',
              bottom: 8,
              left: 8,
              width: 40,
              height: 8,
              borderRadius: 4,
              backgroundColor: theme.colors.primary,
            }}
          />
          <Box
            style={{
              position: 'absolute',
              bottom: 8,
              right: 8,
              width: 24,
              height: 8,
              borderRadius: 4,
              backgroundColor: theme.colors.success,
            }}
          />
        </Box>

        {/* Theme Info */}
        <Stack gap="xs">
          <Group justify="space-between" align="center">
            <Text
              fw={600}
              size="sm"
              style={{ color: theme.colors.text }}
            >
              {theme.name}
            </Text>
            {isSelected && (
              <IconCheck
                size={16}
                style={{ color: theme.colors.primary }}
              />
            )}
          </Group>

          <Text
            size="xs"
            style={{ color: theme.colors.textSecondary }}
            lineClamp={2}
          >
            {theme.description}
          </Text>

          <Group gap="xs">
            <Badge
              size="xs"
              variant="light"
              style={{
                backgroundColor: theme.colors.primaryLight,
                color: theme.colors.primary,
              }}
            >
              {theme.category}
            </Badge>
            {theme.id === 'nord' && (
              <Badge
                size="xs"
                variant="filled"
                style={{
                  backgroundColor: theme.colors.accent,
                  color: theme.colors.text,
                }}
              >
                Popular
              </Badge>
            )}
          </Group>
        </Stack>
      </Stack>
    </Card>
  );
}

export function ThemeSelector({ opened, onClose }: ThemeSelectorProps) {
  const [selectedTheme, setSelectedTheme] = useState<Theme>(getCurrentTheme());
  const [previewTheme, setPreviewTheme] = useState<Theme | null>(null);

  const handleThemeSelect = (theme: Theme) => {
    setSelectedTheme(theme);
    setPreviewTheme(theme);
    applyTheme(theme);
  };

  const handleApplyTheme = () => {
    if (selectedTheme) {
      applyTheme(selectedTheme);
    }
    onClose();
  };

  const handlePreviewTheme = (theme: Theme) => {
    setPreviewTheme(theme);
    applyTheme(theme);
  };

  const handleClosePreview = () => {
    if (previewTheme && previewTheme.id !== selectedTheme.id) {
      applyTheme(selectedTheme);
      setPreviewTheme(null);
    }
  };

  const currentTheme = previewTheme || selectedTheme;

  return (
    <Modal
      opened={opened}
      onClose={handleClosePreview}
      size="lg"
      title={
        <Group gap="sm">
          <IconPalette size={20} />
          <Text fw={600} size="lg">
            Choose Theme
          </Text>
          {previewTheme && previewTheme.id !== selectedTheme.id && (
            <Badge color="orange" variant="light" size="sm">
              Preview Mode
            </Badge>
          )}
        </Group>
      }
    >
      <Stack gap="lg">
        {/* Current Theme Preview */}
        <Alert
          variant="light"
          color="blue"
          icon={<IconEye size={16} />}
          style={{
            backgroundColor: currentTheme.colors.surface,
            borderColor: currentTheme.colors.border,
            color: currentTheme.colors.text,
          }}
        >
          <Text size="sm" style={{ color: currentTheme.colors.text }}>
            <strong>Current Theme:</strong> {currentTheme.name}
            {previewTheme && previewTheme.id !== selectedTheme.id && (
              <span style={{ color: currentTheme.colors.textSecondary }}>
                {' '}(Preview - click "Apply Theme" to keep)
              </span>
            )}
          </Text>
        </Alert>

        {/* Theme Categories */}
        <Tabs defaultValue="all">
          <Tabs.List>
            <Tabs.Tab value="all" leftSection={<IconPalette size={16} />}>
              All Themes
            </Tabs.Tab>
            <Tabs.Tab value="light" leftSection={<IconSun size={16} />}>
              Light
            </Tabs.Tab>
            <Tabs.Tab value="dark" leftSection={<IconMoon size={16} />}>
              Dark
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="all" pt="md">
            <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
              {themes.map((theme) => (
                <ThemePreviewCard
                  key={theme.id}
                  theme={theme}
                  isSelected={selectedTheme.id === theme.id}
                  onSelect={handleThemeSelect}
                />
              ))}
            </SimpleGrid>
          </Tabs.Panel>

          <Tabs.Panel value="light" pt="md">
            <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
              {themeCategories.light.map((theme) => (
                <ThemePreviewCard
                  key={theme.id}
                  theme={theme}
                  isSelected={selectedTheme.id === theme.id}
                  onSelect={handleThemeSelect}
                />
              ))}
            </SimpleGrid>
          </Tabs.Panel>

          <Tabs.Panel value="dark" pt="md">
            <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
              {themeCategories.dark.map((theme) => (
                <ThemePreviewCard
                  key={theme.id}
                  theme={theme}
                  isSelected={selectedTheme.id === theme.id}
                  onSelect={handleThemeSelect}
                />
              ))}
            </SimpleGrid>
          </Tabs.Panel>
        </Tabs>

        <Divider />

        {/* Theme Features */}
        <Card withBorder p="md">
          <Stack gap="sm">
            <Group gap="xs">
              <IconSparkles size={16} />
              <Text fw={500} size="sm">
                Theme Features
              </Text>
            </Group>
            <SimpleGrid cols={2} spacing="xs">
              <Text size="xs" c="dimmed">• Custom color palettes</Text>
              <Text size="xs" c="dimmed">• Status-specific colors</Text>
              <Text size="xs" c="dimmed">• Priority color coding</Text>
              <Text size="xs" c="dimmed">• Accessibility optimized</Text>
              <Text size="xs" c="dimmed">• Eye strain reduction</Text>
              <Text size="xs" c="dimmed">• Consistent branding</Text>
            </SimpleGrid>
          </Stack>
        </Card>

        {/* Actions */}
        <Group justify="flex-end" gap="sm">
          <Button
            variant="default"
            onClick={handleClosePreview}
            leftSection={<IconBrush size={16} />}
          >
            Cancel
          </Button>
          <Button
            onClick={handleApplyTheme}
            leftSection={<IconCheck size={16} />}
            style={{
              backgroundColor: currentTheme.colors.primary,
              color: currentTheme.colors.text,
            }}
          >
            Apply Theme
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
