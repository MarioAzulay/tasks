import React from 'react';
import {
  Modal,
  Stack,
  Group,
  Text,
  Badge,
  Divider,
  ScrollArea,
} from '@mantine/core';

interface KeyboardShortcutsModalProps {
  opened: boolean;
  onClose: () => void;
}

interface ShortcutItem {
  keys: string[];
  description: string;
  category?: string;
}

export function KeyboardShortcutsModal({ opened, onClose }: KeyboardShortcutsModalProps) {
  const shortcuts: ShortcutItem[] = [
    // Task Management
    { keys: ['N'], description: 'Create new task', category: 'Task Management' },
    { keys: ['T'], description: 'Open task templates', category: 'Task Management' },
    { keys: ['R'], description: 'Open recurring tasks', category: 'Task Management' },
    { keys: ['F'], description: 'Create new folder (when folder selected)', category: 'Task Management' },
    { keys: ['Del'], description: 'Delete selected tasks', category: 'Task Management' },
    { keys: ['Esc'], description: 'Clear selection or unfocus inputs', category: 'Task Management' },
    
    // Navigation
    { keys: ['/'], description: 'Focus search box', category: 'Navigation' },
    { keys: ['1'], description: 'Go to All Tasks', category: 'Navigation' },
    { keys: ['2'], description: 'Go to Today view', category: 'Navigation' },
    { keys: ['3'], description: 'Go to Upcoming view', category: 'Navigation' },
    { keys: ['4'], description: 'Go to Overdue view', category: 'Navigation' },
    { keys: ['5'], description: 'Go to Completed view', category: 'Navigation' },
    
    // Interface
    { keys: ['?'], description: 'Show keyboard shortcuts', category: 'Interface' },
    { keys: ['Cmd/Ctrl', 'B'], description: 'Toggle sidebar', category: 'Interface' },
    { keys: ['Cmd/Ctrl', 'A'], description: 'Select all tasks', category: 'Interface' },
    { keys: ['Cmd/Ctrl', 'S'], description: 'Open advanced search', category: 'Interface' },
    { keys: ['Cmd/Ctrl', 'P'], description: 'Open customization & themes', category: 'Interface' },
    { keys: ['Cmd/Ctrl', 'K'], description: 'Command palette (coming soon)', category: 'Interface' },
    
    // Selection
    { keys: ['Click'], description: 'Select/edit task', category: 'Selection' },
    { keys: ['Cmd/Ctrl', 'Click'], description: 'Multi-select tasks', category: 'Selection' },
    { keys: ['Double Click'], description: 'Edit task', category: 'Selection' },
  ];

  const groupedShortcuts = shortcuts.reduce((acc, shortcut) => {
    const category = shortcut.category || 'General';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(shortcut);
    return acc;
  }, {} as Record<string, ShortcutItem[]>);

  const KeyBadge = ({ keyName }: { keyName: string }) => (
    <Badge
      variant="outline"
      size="sm"
      style={{
        fontFamily: 'monospace',
        fontSize: '11px',
        textTransform: 'uppercase',
        fontWeight: 600,
      }}
    >
      {keyName}
    </Badge>
  );

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Text fw={600} size="lg">
          Keyboard Shortcuts
        </Text>
      }
      size="md"
      scrollAreaComponent={ScrollArea.Autosize}
    >
      <Stack gap="lg">
        {Object.entries(groupedShortcuts).map(([category, categoryShortcuts]) => (
          <Stack key={category} gap="sm">
            <Text fw={600} size="sm" c="dimmed" tt="uppercase">
              {category}
            </Text>
            
            <Stack gap="xs">
              {categoryShortcuts.map((shortcut, index) => (
                <Group key={index} justify="space-between" align="center">
                  <Text size="sm" style={{ flex: 1 }}>
                    {shortcut.description}
                  </Text>
                  
                  <Group gap="xs">
                    {shortcut.keys.map((key, keyIndex) => (
                      <React.Fragment key={keyIndex}>
                        {keyIndex > 0 && (
                          <Text size="xs" c="dimmed">
                            +
                          </Text>
                        )}
                        <KeyBadge keyName={key} />
                      </React.Fragment>
                    ))}
                  </Group>
                </Group>
              ))}
            </Stack>
            
            {Object.keys(groupedShortcuts).indexOf(category) < Object.keys(groupedShortcuts).length - 1 && (
              <Divider />
            )}
          </Stack>
        ))}
        
        <Stack gap="xs" mt="lg">
          <Text size="xs" c="dimmed">
            💡 <strong>Tip:</strong> Most shortcuts work when you're not typing in an input field.
          </Text>
          <Text size="xs" c="dimmed">
            ⌨️ <strong>Note:</strong> Use Cmd on Mac or Ctrl on Windows/Linux for modifier shortcuts.
          </Text>
        </Stack>
      </Stack>
    </Modal>
  );
}
