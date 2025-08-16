import React, { useState } from 'react';
import {
  Stack,
  Group,
  Text,
  Button,
  ActionIcon,
  Box,
  Badge,
  Tooltip,
  Divider,
  Menu
} from '@mantine/core';
import { 
  IconChevronRight, 
  IconChevronDown,
  IconFolder,
  IconFolderOpen,
  IconCalendar,
  IconClock,
  IconAlertCircle,
  IconCircleCheck,
  IconList,
  IconPlus,
  IconEdit,
  IconTrash,
  IconDots
} from '@tabler/icons-react';
import { useAppStore } from '../../store';
import type { Folder as FolderType, SmartView } from '../../types';
import { FolderManagementModal } from '../Folder/FolderManagementModal';
import { FolderDeleteModal } from '../Folder/FolderDeleteModal';

interface SidebarProps {}

interface FolderTreeItemProps {
  folder: FolderType;
  folders: FolderType[];
  selectedFolder: string | null;
  onSelectFolder: (id: string) => void;
  onAddFolder: (parentId: string) => void;
  onEditFolder: (folder: FolderType) => void;
  onDeleteFolder: (folder: FolderType) => void;
  level?: number;
}

function FolderTreeItem({ 
  folder, 
  folders, 
  selectedFolder, 
  onSelectFolder, 
  onAddFolder,
  onEditFolder,
  onDeleteFolder,
  level = 0 
}: FolderTreeItemProps) {
  const [isExpanded, setIsExpanded] = React.useState(true);
  const { tasks } = useAppStore();
  
  const childFolders = folders.filter(f => f.parentId === folder.id);
  const hasChildren = childFolders.length > 0;
  
  // Get task count for this folder only (direct tasks)
  const getFolderTaskCount = (folderId: string): number => {
    return tasks.filter(task => task.folderId === folderId).length;
  };
  
  const taskCount = getFolderTaskCount(folder.id);
  const isSelected = selectedFolder === folder.id;

  return (
    <Box>
      <Group
        gap="xs"
        px="md"
        py="xs"
        justify="space-between"
        align="center"

        style={{ 
          borderRadius: 4,
          cursor: 'pointer',
          paddingLeft: level * 12 + 16,
          backgroundColor: isSelected ? 'var(--mantine-color-blue-light)' : undefined
        }}
        onClick={() => onSelectFolder(folder.id)}
      >
        <Group gap="xs" style={{ flex: 1, minWidth: 0 }}>
          {hasChildren ? (
            <ActionIcon
              size="xs"
              variant="subtle"
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
            >
              {isExpanded ? <IconChevronDown size={12} /> : <IconChevronRight size={12} />}
            </ActionIcon>
          ) : (
            <Box w={16} />
          )}
          
          {isExpanded || !hasChildren ? (
            <IconFolderOpen size={16} />
          ) : (
            <IconFolder size={16} />
          )}
          
          <Text size="sm" style={{ flex: 1 }} fw={isSelected ? 600 : 400} truncate>
            {folder.name}
          </Text>
        </Group>
        
        <Group gap="xs" align="center">
          {taskCount > 0 && (
            <Badge 
              size="xs" 
              variant="filled" 
              color="blue"
              style={{ minWidth: '18px', textAlign: 'center', fontSize: '10px' }}
            >
              {taskCount}
            </Badge>
          )}
          
          <Menu shadow="md" width={180} position="bottom-end">
            <Menu.Target>
              <ActionIcon
                size="xs"
                variant="subtle"
                onClick={(e) => e.stopPropagation()}
                title="Folder options"
              >
                <IconDots size={12} />
              </ActionIcon>
            </Menu.Target>

            <Menu.Dropdown>
              <Menu.Item
                leftSection={<IconPlus size={14} />}
                onClick={(e) => {
                  e.stopPropagation();
                  onAddFolder(folder.id);
                }}
              >
                Add Subfolder
              </Menu.Item>
              
              <Menu.Item
                leftSection={<IconEdit size={14} />}
                onClick={(e) => {
                  e.stopPropagation();
                  onEditFolder(folder);
                }}
              >
                Rename Folder
              </Menu.Item>
              
              <Menu.Divider />
              
              <Menu.Item
                leftSection={<IconTrash size={14} />}
                color="red"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteFolder(folder);
                }}
              >
                Delete Folder
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Group>
      </Group>
      
      {hasChildren && isExpanded && (
        <Stack gap="xs" mt="xs">
          {childFolders.map(childFolder => (
            <FolderTreeItem
              key={childFolder.id}
              folder={childFolder}
              folders={folders}
              selectedFolder={selectedFolder}
              onSelectFolder={onSelectFolder}
              onAddFolder={onAddFolder}
              onEditFolder={onEditFolder}
              onDeleteFolder={onDeleteFolder}
              level={level + 1}
            />
          ))}
        </Stack>
      )}
    </Box>
  );
}

export function Sidebar({}: SidebarProps) {
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedFolderForModal, setSelectedFolderForModal] = useState<FolderType | null>(null);
  const [parentIdForNewFolder, setParentIdForNewFolder] = useState<string | null>(null);

  const {
    folders,
    selectedFolder,
    currentView,
    sidebarOpen,
    selectFolder,
    setCurrentView,
    addFolder,
    tasks
  } = useAppStore();

  const smartViews: Array<{
    id: SmartView;
    label: string;
    icon: React.ComponentType<{ size?: number }>;
    count?: number;
  }> = [
    {
      id: 'today',
      label: 'Today',
      icon: IconCalendar,
      count: tasks.filter(task => 
        task.dueDate && 
        new Date(task.dueDate).toDateString() === new Date().toDateString()
      ).length,
    },
    {
      id: 'upcoming',
      label: 'Upcoming',
      icon: IconClock,
      count: tasks.filter(task => 
        task.dueDate && 
        new Date(task.dueDate) > new Date() && 
        task.status !== 'done'
      ).length,
    },
    {
      id: 'overdue',
      label: 'Overdue',
      icon: IconAlertCircle,
      count: tasks.filter(task => 
        task.dueDate && 
        new Date(task.dueDate) < new Date() && 
        task.status !== 'done'
      ).length,
    },
    {
      id: 'completed',
      label: 'Completed',
      icon: IconCircleCheck,
      count: tasks.filter(task => task.status === 'done').length,
    },
  ];

  const rootFolders = folders.filter(f => f.parentId === null);

  const handleSmartViewClick = (viewId: SmartView) => {
    setCurrentView(viewId);
    selectFolder(null); // Clear folder selection when switching to smart view
  };

  const handleFolderClick = (folderId: string) => {
    if (selectedFolder === folderId) {
      // If clicking the already selected folder, deselect it (show all tasks)
      selectFolder(null);
      setCurrentView('all');
    } else {
      // Select the new folder
      selectFolder(folderId);
      setCurrentView('all'); // Reset to 'all' view when selecting a folder
    }
  };

  const handleCreateFolder = (parentId: string | null = null) => {
    setModalMode('create');
    setParentIdForNewFolder(parentId);
    setSelectedFolderForModal(null);
    setFolderModalOpen(true);
  };

  const handleEditFolder = (folder: FolderType) => {
    setModalMode('edit');
    setSelectedFolderForModal(folder);
    setParentIdForNewFolder(null);
    setFolderModalOpen(true);
  };

  const handleDeleteFolder = (folder: FolderType) => {
    setSelectedFolderForModal(folder);
    setDeleteModalOpen(true);
  };

  const closeModals = () => {
    setFolderModalOpen(false);
    setDeleteModalOpen(false);
    setSelectedFolderForModal(null);
    setParentIdForNewFolder(null);
  };

  if (!sidebarOpen) {
    return (
      <Stack gap="sm" p="xs" align="center" h="100%">
        {/* All Tasks Icon */}
        <Tooltip label={`All Tasks (${tasks.length})`} position="right">
          <ActionIcon
            variant={currentView === 'all' && !selectedFolder ? 'filled' : 'subtle'}
            onClick={() => {
              setCurrentView('all');
              selectFolder(null);
            }}
            size="lg"
          >
            <IconList size={18} />
          </ActionIcon>
        </Tooltip>

        <Divider w="100%" />

        {/* Smart Views */}
        {smartViews.map(view => {
          const Icon = view.icon;
          return (
            <Tooltip key={view.id} label={`${view.label} (${view.count || 0})`} position="right">
              <ActionIcon
                variant={currentView === view.id && !selectedFolder ? 'filled' : 'subtle'}
                onClick={() => handleSmartViewClick(view.id)}
                size="lg"
              >
                <Icon size={18} />
              </ActionIcon>
            </Tooltip>
          );
        })}

        <Divider w="100%" />

        {/* Folders indicator */}
        {rootFolders.length > 0 && (
          <Tooltip label={`${rootFolders.length} folder${rootFolders.length !== 1 ? 's' : ''}`} position="right">
            <ActionIcon
              variant="subtle"
              size="lg"
              style={{ cursor: 'default' }}
            >
              <IconFolder size={18} />
            </ActionIcon>
          </Tooltip>
        )}
      </Stack>
    );
  }

  return (
    <Stack gap={0} h="100%">
      <Box p="md">
        <Text size="xl" fw={700}>Planner</Text>
      </Box>
      
      <Stack gap={0} style={{ flex: 1, overflow: 'auto' }}>
        {/* All Tasks */}
        <Box p="md">
          <Button
            variant={currentView === 'all' && !selectedFolder ? 'filled' : 'subtle'}
            onClick={() => {
              setCurrentView('all');
              selectFolder(null);
            }}
            justify="space-between"
            size="sm"
            leftSection={<IconList size={16} />}
            rightSection={
              <Badge 
                size="xs" 
                variant="filled" 
                color="blue"
                style={{ minWidth: '18px', textAlign: 'center', fontSize: '10px' }}
              >
                {tasks.length}
              </Badge>
            }
            style={{
              fontWeight: currentView === 'all' && !selectedFolder ? 600 : 400
            }}
            fullWidth
          >
            All Tasks
          </Button>
        </Box>

        <Divider />

        {/* Smart Views */}
        <Box p="md">
          <Text size="sm" fw={500} c="dimmed" mb="xs">
            Views
          </Text>
          <Stack gap="xs">
            {smartViews.map(view => {
              const Icon = view.icon;
              const isActive = currentView === view.id && !selectedFolder;
              return (
                <Button
                  key={view.id}
                  variant={isActive ? 'filled' : 'subtle'}
                  onClick={() => handleSmartViewClick(view.id)}
                  justify="space-between"
                  size="sm"
                  leftSection={<Icon size={16} />}
                  rightSection={
                    view.count !== undefined && view.count > 0 ? (
                      <Badge 
                        size="xs" 
                        variant="filled" 
                        color="blue"
                        style={{ minWidth: '18px', textAlign: 'center', fontSize: '10px' }}
                      >
                        {view.count}
                      </Badge>
                    ) : null
                  }
                  style={{
                    fontWeight: isActive ? 600 : 400
                  }}
                >
                  {view.label}
                </Button>
              );
            })}
          </Stack>
        </Box>

        <Divider />

        {/* Folders */}
        <Box p="md">
          <Group justify="space-between" mb="xs">
            <Text size="sm" fw={500} c="dimmed">
              Folders
            </Text>
            <ActionIcon
              size="sm"
              variant="subtle"
              onClick={() => handleCreateFolder()}
              title="Create new folder"
            >
              <IconPlus size={12} />
            </ActionIcon>
          </Group>
          <Stack gap="xs">
            {rootFolders.map(folder => (
              <FolderTreeItem
                key={folder.id}
                folder={folder}
                folders={folders}
                selectedFolder={selectedFolder}
                onSelectFolder={handleFolderClick}
                onAddFolder={handleCreateFolder}
                onEditFolder={handleEditFolder}
                onDeleteFolder={handleDeleteFolder}
              />
            ))}
          </Stack>
        </Box>
      </Stack>

      {/* Folder Management Modals */}
      <FolderManagementModal
        folder={selectedFolderForModal}
        mode={modalMode}
        opened={folderModalOpen}
        onClose={closeModals}
        parentId={parentIdForNewFolder}
      />

      <FolderDeleteModal
        folder={selectedFolderForModal}
        opened={deleteModalOpen}
        onClose={closeModals}
      />
    </Stack>
  );
}