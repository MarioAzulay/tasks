import { useEffect } from 'react';
import { useAppStore } from '../store';

export function useKeyboardShortcuts() {
  const { 
    addTask, 
    addFolder, 
    setSearchQuery, 
    selectedFolder,
    toggleSidebar,
    clearSelectedTasks,
    selectedTasks,
    deleteTask,
    setCurrentView,
    selectFolder
  } = useAppStore();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const isInputFocused = target.tagName === 'INPUT' || 
                            target.tagName === 'TEXTAREA' || 
                            target.isContentEditable;

      // Skip shortcuts when typing in inputs
      if (isInputFocused && event.key !== 'Escape') return;

      // Handle modifier keys
      const hasModifier = event.metaKey || event.ctrlKey;

      switch (event.key.toLowerCase()) {
        case 'n':
          if (!isInputFocused) {
            event.preventDefault();
            addTask({
              folderId: selectedFolder,
              title: 'New Task',
              description: '',
              status: 'todo',
              priority: 'medium',
              dueDate: null,
              tags: [],
              estimatedHours: null,
            });
          }
          break;

        case 'f':
          if (!isInputFocused && selectedFolder) {
            event.preventDefault();
            addFolder({
              name: 'New Folder',
              parentId: selectedFolder,
            });
          }
          break;

        case '/':
          if (!isInputFocused) {
            event.preventDefault();
            const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement;
            if (searchInput) {
              searchInput.focus();
            }
          }
          break;

        case 'escape':
          if (isInputFocused) {
            target.blur();
          } else if (selectedTasks.length > 0) {
            clearSelectedTasks();
          }
          break;

        case 'b':
          if (hasModifier) {
            event.preventDefault();
            toggleSidebar();
          }
          break;

        case 'a':
          if (hasModifier && !isInputFocused) {
            event.preventDefault();
            // Select all functionality would be handled by TaskList component
            console.log('Select all shortcut pressed');
          }
          break;

        case 'delete':
        case 'backspace':
          if (!isInputFocused && selectedTasks.length > 0) {
            event.preventDefault();
            if (confirm(`Delete ${selectedTasks.length} selected task(s)?`)) {
              selectedTasks.forEach(taskId => deleteTask(taskId));
              clearSelectedTasks();
            }
          }
          break;

        // Quick navigation shortcuts
        case '1':
          if (!isInputFocused) {
            event.preventDefault();
            setCurrentView('all');
            selectFolder(null);
          }
          break;

        case '2':
          if (!isInputFocused) {
            event.preventDefault();
            setCurrentView('today');
            selectFolder(null);
          }
          break;

        case '3':
          if (!isInputFocused) {
            event.preventDefault();
            setCurrentView('upcoming');
            selectFolder(null);
          }
          break;

        case '4':
          if (!isInputFocused) {
            event.preventDefault();
            setCurrentView('overdue');
            selectFolder(null);
          }
          break;

        case '5':
          if (!isInputFocused) {
            event.preventDefault();
            setCurrentView('completed');
            selectFolder(null);
          }
          break;

        case '?':
          if (!isInputFocused) {
            event.preventDefault();
            // Trigger help modal - this will be handled by a custom event
            window.dispatchEvent(new CustomEvent('openKeyboardShortcuts'));
          }
          break;

        case 't':
          if (!isInputFocused) {
            event.preventDefault();
            // Trigger templates modal - this will be handled by a custom event
            window.dispatchEvent(new CustomEvent('openTaskTemplates'));
          }
          break;

        case 's':
          if (hasModifier && !isInputFocused) {
            event.preventDefault();
            // Trigger advanced search modal
            window.dispatchEvent(new CustomEvent('openAdvancedSearch'));
          }
          break;
        case 'r':
          if (!isInputFocused) {
            event.preventDefault();
            // Trigger recurring tasks modal
            window.dispatchEvent(new CustomEvent('openRecurringTasks'));
          }
          break;

        case 'p':
          if (hasModifier && !isInputFocused) {
            event.preventDefault();
            // Trigger customization/themes modal
            window.dispatchEvent(new CustomEvent('openCustomization'));
          }
          break;
      }

      // Command/Ctrl + K for command palette (future implementation)
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        // TODO: Open command palette
        console.log('Command palette shortcut pressed');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    addTask, 
    addFolder, 
    setSearchQuery, 
    selectedFolder, 
    toggleSidebar, 
    clearSelectedTasks, 
    selectedTasks, 
    deleteTask, 
    setCurrentView, 
    selectFolder
  ]);
}
