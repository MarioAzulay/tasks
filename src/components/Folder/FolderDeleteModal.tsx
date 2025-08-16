import React from 'react';
import {
  Modal,
  Text,
  Button,
  Group,
  Stack,
  Alert,
  Badge,
  List,
} from '@mantine/core';
import { IconAlertTriangle, IconFolder, IconFile } from '@tabler/icons-react';
import { useAppStore } from '../../store';
import type { Folder } from '../../types';

interface FolderDeleteModalProps {
  folder: Folder | null;
  opened: boolean;
  onClose: () => void;
}

export function FolderDeleteModal({ folder, opened, onClose }: FolderDeleteModalProps) {
  const { deleteFolder, folders, tasks } = useAppStore();

  if (!folder) return null;

  // Get all descendant folders
  const getAllDescendants = (parentId: string): Folder[] => {
    const children = folders.filter(f => f.parentId === parentId);
    const descendants = [...children];
    children.forEach(child => {
      descendants.push(...getAllDescendants(child.id));
    });
    return descendants;
  };

  const descendantFolders = getAllDescendants(folder.id);
  const allFolderIds = [folder.id, ...descendantFolders.map(f => f.id)];
  
  // Get tasks that will be affected
  const affectedTasks = tasks.filter(task => 
    allFolderIds.includes(task.folderId || '')
  );

  const handleDelete = () => {
    deleteFolder(folder.id);
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="sm">
          <IconAlertTriangle size={20} color="red" />
          <Text fw={600} size="lg">
            Delete Folder
          </Text>
        </Group>
      }
      size="md"
    >
      <Stack gap="md">
        <Alert variant="light" color="red">
          <Text size="sm">
            This action cannot be undone. The folder and all its contents will be permanently deleted.
          </Text>
        </Alert>

        <Stack gap="xs">
          <Text fw={500}>
            You are about to delete: <strong>"{folder.name}"</strong>
          </Text>
          
          {descendantFolders.length > 0 && (
            <Group gap="xs" align="center">
              <IconFolder size={16} />
              <Text size="sm" c="dimmed">
                This will also delete <Badge variant="light" color="orange">{descendantFolders.length}</Badge> subfolder{descendantFolders.length !== 1 ? 's' : ''}
              </Text>
            </Group>
          )}

          {affectedTasks.length > 0 && (
            <Group gap="xs" align="center">
              <IconFile size={16} />
              <Text size="sm" c="dimmed">
                <Badge variant="light" color="red">{affectedTasks.length}</Badge> task{affectedTasks.length !== 1 ? 's' : ''} will be moved to "No Folder"
              </Text>
            </Group>
          )}
        </Stack>

        {(descendantFolders.length > 0 || affectedTasks.length > 0) && (
          <Stack gap="sm">
            <Text size="sm" fw={500} c="dimmed">
              What will be deleted:
            </Text>
            
            <List size="sm" spacing="xs">
              <List.Item icon={<IconFolder size={14} />}>
                <strong>{folder.name}</strong> (main folder)
              </List.Item>
              
              {descendantFolders.map(subFolder => (
                <List.Item key={subFolder.id} icon={<IconFolder size={14} />}>
                  {subFolder.name} (subfolder)
                </List.Item>
              ))}
              
              {affectedTasks.length > 0 && (
                <List.Item icon={<IconFile size={14} />}>
                  {affectedTasks.length} task{affectedTasks.length !== 1 ? 's' : ''} (will be moved to "No Folder")
                </List.Item>
              )}
            </List>
          </Stack>
        )}

        <Group justify="flex-end" gap="sm" mt="lg">
          <Button variant="default" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            color="red"
            onClick={handleDelete}
          >
            Delete Forever
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
