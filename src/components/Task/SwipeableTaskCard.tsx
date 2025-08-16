import React, { useState, useRef } from 'react';
import { ActionIcon, Group, Box } from '@mantine/core';
import { IconCheck, IconEdit, IconTrash, IconClock } from '@tabler/icons-react';
import { TaskCard } from './TaskCard';
import type { Task } from '../../types';
import { useAppStore } from '../../store';

interface SwipeableTaskCardProps {
  task: Task;
  isSelected?: boolean;
  onSelect?: (id: string, multi?: boolean) => void;
  onEdit?: (task: Task) => void;
  onTimeLog?: (task: Task) => void;
  onViewDetails?: (task: Task) => void;
  isMobile?: boolean;
}

export function SwipeableTaskCard({
  task,
  isSelected,
  onSelect,
  onEdit,
  onTimeLog,
  onViewDetails,
  isMobile = false,
}: SwipeableTaskCardProps) {
  const { updateTask, deleteTask } = useAppStore();
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [isSwipeActive, setIsSwipeActive] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const startX = useRef(0);
  const currentX = useRef(0);

  // If not mobile, render regular TaskCard
  if (!isMobile) {
    return (
      <TaskCard
        task={task}
        isSelected={isSelected}
        onSelect={onSelect}
        onEdit={onEdit}
        onTimeLog={onTimeLog}
        onViewDetails={onViewDetails}
      />
    );
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
    setIsSwipeActive(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isSwipeActive) return;
    
    currentX.current = e.touches[0].clientX;
    const diff = currentX.current - startX.current;
    
    // Only allow left swipe (negative diff)
    if (diff < 0) {
      setSwipeOffset(Math.max(diff, -120)); // Limit swipe to 120px
    }
  };

  const handleTouchEnd = () => {
    setIsSwipeActive(false);
    
    // Snap to position based on swipe distance
    if (swipeOffset < -60) {
      setSwipeOffset(-120); // Snap to open
    } else {
      setSwipeOffset(0); // Snap to closed
    }
  };

  const handleComplete = () => {
    updateTask(task.id, { status: 'done' });
    setSwipeOffset(0);
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this task?')) {
      deleteTask(task.id);
    }
    setSwipeOffset(0);
  };

  const handleEditTask = () => {
    onEdit?.(task);
    setSwipeOffset(0);
  };

  const handleTimeLogTask = () => {
    onTimeLog?.(task);
    setSwipeOffset(0);
  };

  return (
    <Box
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 'var(--mantine-radius-md)',
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Action buttons (revealed on swipe) */}
      <Box
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          width: 120,
          zIndex: 1,
        }}
      >
        <Group
          gap="xs"
          h="100%"
          justify="center"
          style={{
            backgroundColor: 'var(--mantine-color-red-1)',
            borderRadius: 'var(--mantine-radius-md)',
          }}
        >
          {task.status !== 'done' && (
            <ActionIcon
              color="green"
              variant="light"
              size="lg"
              onClick={handleComplete}
              style={{ boxShadow: 'var(--mantine-shadow-sm)' }}
            >
              <IconCheck size={18} />
            </ActionIcon>
          )}
          
          <ActionIcon
            color="blue"
            variant="light"
            size="lg"
            onClick={handleEditTask}
            style={{ boxShadow: 'var(--mantine-shadow-sm)' }}
          >
            <IconEdit size={18} />
          </ActionIcon>
          
          <ActionIcon
            color="orange"
            variant="light"
            size="lg"
            onClick={handleTimeLogTask}
            style={{ boxShadow: 'var(--mantine-shadow-sm)' }}
          >
            <IconClock size={18} />
          </ActionIcon>
          
          <ActionIcon
            color="red"
            variant="light"
            size="lg"
            onClick={handleDelete}
            style={{ boxShadow: 'var(--mantine-shadow-sm)' }}
          >
            <IconTrash size={18} />
          </ActionIcon>
        </Group>
      </Box>

      {/* Task card (slides over actions) */}
      <Box
        ref={cardRef}
        style={{
          position: 'relative',
          zIndex: 2,
          transform: `translateX(${swipeOffset}px)`,
          transition: isSwipeActive ? 'none' : 'transform 0.3s ease',
        }}
      >
        <TaskCard
          task={task}
          isSelected={isSelected}
          onSelect={onSelect}
          onEdit={onEdit}
          onTimeLog={onTimeLog}
          onViewDetails={onViewDetails}
        />
      </Box>
    </Box>
  );
}
