import React, { useState, useEffect } from 'react';
import {
  Modal,
  TextInput,
  Button,
  Group,
  Stack,
  Text,
  Alert,
} from '@mantine/core';
import { IconAlertTriangle } from '@tabler/icons-react';
import { useAppStore } from '../../store';
import type { Folder } from '../../types';

interface FolderManagementModalProps {
  folder: Folder | null;
  mode: 'create' | 'edit';
  opened: boolean;
  onClose: () => void;
  parentId?: string | null;
}

export function FolderManagementModal({ 
  folder, 
  mode, 
  opened, 
  onClose, 
  parentId = null 
}: FolderManagementModalProps) {
  const { addFolder, updateFolder, folders } = useAppStore();
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (mode === 'edit' && folder) {
      setName(folder.name);
    } else {
      setName('');
    }
    setError('');
  }, [folder, mode, opened]);

  const validateName = (folderName: string): string | null => {
    if (!folderName.trim()) {
      return 'Folder name is required';
    }

    if (folderName.trim().length < 2) {
      return 'Folder name must be at least 2 characters';
    }

    if (folderName.trim().length > 50) {
      return 'Folder name must be less than 50 characters';
    }

    // Check for duplicate names in the same parent
    const targetParentId = mode === 'edit' ? folder?.parentId : parentId;
    const siblingFolders = folders.filter(f => 
      f.parentId === targetParentId && 
      (mode === 'edit' ? f.id !== folder?.id : true)
    );
    
    const isDuplicate = siblingFolders.some(f => 
      f.name.toLowerCase() === folderName.trim().toLowerCase()
    );

    if (isDuplicate) {
      return 'A folder with this name already exists in the same location';
    }

    return null;
  };

  const handleSave = () => {
    const validationError = validateName(name);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (mode === 'create') {
      addFolder({
        name: name.trim(),
        parentId: parentId,
      });
    } else if (mode === 'edit' && folder) {
      updateFolder(folder.id, {
        name: name.trim(),
      });
    }

    onClose();
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !error) {
      handleSave();
    }
  };

  const getTitle = () => {
    if (mode === 'create') {
      return parentId ? 'Create Subfolder' : 'Create Folder';
    }
    return 'Edit Folder Name';
  };

  const getParentName = () => {
    if (mode === 'create' && parentId) {
      const parent = folders.find(f => f.id === parentId);
      return parent?.name;
    }
    if (mode === 'edit' && folder?.parentId) {
      const parent = folders.find(f => f.id === folder.parentId);
      return parent?.name;
    }
    return null;
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Text fw={600} size="lg">
          {getTitle()}
        </Text>
      }
      size="md"
    >
      <Stack gap="md">
        {getParentName() && (
          <Alert variant="light" color="blue">
            <Text size="sm">
              {mode === 'create' ? 'Creating folder inside:' : 'Located in:'} <strong>{getParentName()}</strong>
            </Text>
          </Alert>
        )}

        <TextInput
          label="Folder Name"
          placeholder="Enter folder name"
          value={name}
          onChange={(event) => {
            setName(event.currentTarget.value);
            setError('');
          }}
          onKeyDown={handleKeyDown}
          error={error}
          autoFocus
          required
        />

        <Group justify="flex-end" gap="sm">
          <Button variant="default" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            disabled={!name.trim() || !!error}
          >
            {mode === 'create' ? 'Create Folder' : 'Save Changes'}
          </Button>
        </Group>

        {mode === 'edit' && folder && (
          <Stack gap="xs" mt="md">
            <Text size="sm" c="dimmed" fw={500}>Folder Information</Text>
            <Group gap="md">
              <Text size="xs" c="dimmed">
                Created: {new Date(folder.createdAt).toLocaleDateString()}
              </Text>
              <Text size="xs" c="dimmed">
                Updated: {new Date(folder.updatedAt).toLocaleDateString()}
              </Text>
            </Group>
          </Stack>
        )}
      </Stack>
    </Modal>
  );
}
