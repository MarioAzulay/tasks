// Single store file to ensure only one instance
import { create } from 'zustand';
import type { Folder, Task, Activity, FilterState, SortState, SmartView, TaskTemplate, SavedSearch, SearchHistory, TimerSession, PomodoroSettings, TimeEntry, RecurringTaskSeries, TaskDependency, DependencyValidation, CompletionStreak, DailyGoal, GoalProgress, ProductivityMetrics, Achievement } from './types';
import { seedFolders, seedTasks, seedActivities } from './data/seedData';
import { seedTemplates } from './data/seedTemplates';
import { seedAchievements } from './data/seedAchievements';
import { globalSearchIndex } from './lib/searchIndex';

interface AppState {
  // Data
  folders: Folder[];
  tasks: Task[];
  activities: Activity[];
  templates: TaskTemplate[];
  savedSearches: SavedSearch[];
  searchHistory: SearchHistory[];
  timerSessions: TimerSession[];
  timeEntries: TimeEntry[];
  recurringTaskSeries: RecurringTaskSeries[];
  taskDependencies: TaskDependency[];
  
  // Progress Tracking Data
  completionStreaks: CompletionStreak[];
  dailyGoals: DailyGoal[];
  goalProgress: GoalProgress[];
  productivityMetrics: ProductivityMetrics[];
  achievements: Achievement[];
  
  // Timer State
  activeTimerSession: TimerSession | null;
  timerStartTime: Date | null;
  timerElapsed: number; // seconds
  timerIsRunning: boolean;
  pomodoroSettings: PomodoroSettings;
  
  // UI State
  selectedFolder: string | null;
  selectedTasks: string[];
  currentView: SmartView;
  sidebarOpen: boolean;
  newTaskModalOpen: boolean;
  searchQuery: string;
  filters: FilterState;
  sort: SortState;
  theme: 'light' | 'dark' | 'system';
  
  // Folder Actions
  addFolder: (folderData: Omit<Folder, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateFolder: (id: string, updates: Partial<Folder>) => void;
  deleteFolder: (id: string) => void;
  selectFolder: (id: string | null) => void;
  
  // Task Actions
  addTask: (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  selectTask: (id: string, selected: boolean) => void;
  clearSelectedTasks: () => void;
  
  // Activity Actions
  addActivity: (activityData: Omit<Activity, 'id' | 'createdAt'>) => void;
  getTaskActivities: (taskId: string) => Activity[];
  
  // Template Actions
  addTemplate: (templateData: Omit<TaskTemplate, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTemplate: (id: string, updates: Partial<TaskTemplate>) => void;
  deleteTemplate: (id: string) => void;
  createTaskFromTemplate: (templateId: string, folderId?: string | null) => void;
  logTimeEntry: (taskId: string, minutes: number, description?: string) => void;
  
  // Search Actions
  addSavedSearch: (searchData: Omit<SavedSearch, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSavedSearch: (id: string, updates: Partial<SavedSearch>) => void;
  deleteSavedSearch: (id: string) => void;
  applySavedSearch: (id: string) => void;
  addToSearchHistory: (query: string, resultCount: number) => void;
  clearSearchHistory: () => void;
  
  // Timer Actions
  startTimer: (taskId: string, type: 'work' | 'short-break' | 'long-break', plannedMinutes: number) => void;
  stopTimer: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  completeTimerSession: (notes?: string) => void;
  updateTimerElapsed: (elapsed: number) => void;
  startPomodoroSession: (taskId: string) => void;
  nextPomodoroPhase: () => void;
  updatePomodoroSettings: (settings: Partial<PomodoroSettings>) => void;
  addTimeEntry: (entry: Omit<TimeEntry, 'id'>) => void;
  updateTimeEntry: (id: string, updates: Partial<TimeEntry>) => void;
  deleteTimeEntry: (id: string) => void;
  
  // Recurring Task Actions
  createRecurringSeries: (seriesData: Omit<RecurringTaskSeries, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateRecurringSeries: (id: string, updates: Partial<RecurringTaskSeries>) => void;
  deleteRecurringSeries: (id: string) => void;
  generateRecurringTasks: (seriesId?: string) => void;
  editSingleRecurringTask: (taskId: string, updates: Partial<Task>) => void;
  editRecurringSeries: (seriesId: string, updates: Partial<RecurringTaskSeries>, applyToFuture?: boolean) => void;
  skipRecurringTask: (seriesId: string, skipDate: Date) => void;
  
  // Dependency Actions
  addTaskDependency: (dependentTaskId: string, dependencyTaskId: string) => DependencyValidation;
  removeTaskDependency: (dependentTaskId: string, dependencyTaskId: string) => void;
  validateTaskDependency: (dependentTaskId: string, dependencyTaskId: string) => DependencyValidation;
  autoUnblockTasks: () => void;
  getTaskDependencyInfo: (taskId: string) => { dependencies: Task[]; dependents: Task[]; isBlocked: boolean; };
  
  // Progress Tracking Actions
  createDailyGoal: (goalData: Omit<DailyGoal, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateDailyGoal: (id: string, updates: Partial<DailyGoal>) => void;
  deleteDailyGoal: (id: string) => void;
  logGoalProgress: (goalId: string, achieved: number, date?: Date) => void;
  calculateStreaks: () => void;
  recordProductivityMetrics: (metrics: Omit<ProductivityMetrics, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProductivityMetrics: (date: Date, updates: Partial<ProductivityMetrics>) => void;
  checkAchievements: () => void;
  unlockAchievement: (achievementId: string) => void;
  getTodaysMetrics: () => ProductivityMetrics | null;
  getWeeklyStats: (date?: Date) => { tasksCompleted: number; hoursWorked: number; streakDays: number; goalsAchieved: number; };
  getMonthlyStats: (date?: Date) => { tasksCompleted: number; hoursWorked: number; streakDays: number; goalsAchieved: number; };
  
  // UI Actions
  setCurrentView: (view: SmartView) => void;
  toggleSidebar: () => void;
  toggleNewTaskModal: () => void;
  setSearchQuery: (query: string) => void;
  setFilters: (filters: FilterState) => void;
  setSort: (sort: SortState) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  
  // Search Index Actions
  rebuildSearchIndex: () => void;
  getSearchIndexStats: () => { totalTasks: number; totalTokens: number; averageTokensPerTask: number };
  
  // Utility Actions
  exportData: () => string;
  importData: (data: string) => void;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

// Single store instance
export const useAppStore = create<AppState>()((set, get) => ({
  // Initial State
  folders: seedFolders,
  tasks: seedTasks,
  activities: seedActivities,
  templates: seedTemplates,
  savedSearches: [],
  searchHistory: [],
  timerSessions: [],
  timeEntries: [],
  recurringTaskSeries: [],
  taskDependencies: [],
  
  // Progress Tracking Data
  completionStreaks: [],
  dailyGoals: [],
  goalProgress: [],
  productivityMetrics: [],
  achievements: seedAchievements,
  
  // Timer State
  activeTimerSession: null,
  timerStartTime: null,
  timerElapsed: 0,
  timerIsRunning: false,
  pomodoroSettings: {
    workMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    sessionsUntilLongBreak: 4,
    autoStartBreaks: false,
    autoStartWork: false,
    soundEnabled: true,
  },
  selectedFolder: null,
  selectedTasks: [],
  currentView: 'all',
  sidebarOpen: true,
  newTaskModalOpen: false,
  searchQuery: '',
  filters: {
    status: [],
    priority: [],
    tags: [],
    dueDate: null,
    dateRange: null,
    createdDateRange: null,
    estimatedHours: null,
    hasDescription: null,
    hasEstimatedHours: null,
  },
  sort: {
    field: 'createdAt',
    direction: 'desc',
  },
  theme: 'light',
  
  // Folder Actions
  addFolder: (folderData) => {
    const folder: Folder = {
      ...folderData,
      id: generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({ folders: [...state.folders, folder] }));
  },
  
  updateFolder: (id, updates) => {
    set((state) => ({
      folders: state.folders.map((folder) =>
        folder.id === id ? { ...folder, ...updates, updatedAt: new Date() } : folder
      ),
    }));
  },
  
  deleteFolder: (id) => {
    const state = get();
    const folderToDelete = state.folders.find(f => f.id === id);
    if (!folderToDelete) return;
    
    // Get all descendant folders
    const getAllDescendants = (parentId: string): string[] => {
      const children = state.folders.filter(f => f.parentId === parentId);
      const descendants = children.map(f => f.id);
      children.forEach(child => {
        descendants.push(...getAllDescendants(child.id));
      });
      return descendants;
    };
    
    const descendantIds = getAllDescendants(id);
    const allFolderIdsToDelete = [id, ...descendantIds];
    
    // Update tasks to remove folder associations
    const updatedTasks = state.tasks.map(task => 
      allFolderIdsToDelete.includes(task.folderId || '') 
        ? { ...task, folderId: null }
        : task
    );
    
    const updatedFolders = state.folders.filter(f => !allFolderIdsToDelete.includes(f.id));
    
    set({ folders: updatedFolders, tasks: updatedTasks });
  },
  
  selectFolder: (id: string | null) => {
    set({ selectedFolder: id });
  },
  
  // Task Actions
  addTask: (taskData) => {
    const task: Task = {
      ...taskData,
      id: generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const activity: Activity = {
      id: generateId(),
      taskId: task.id,
      type: 'task-created',
      content: `Task "${task.title}" was created`,
      durationMinutes: null,
      createdAt: new Date(),
    };
    set((state) => ({ 
      tasks: [...state.tasks, task],
      activities: [...state.activities, activity]
    }));
    
    // Update search index
    globalSearchIndex.indexTask(task);
  },
  
  updateTask: (id, updates) => {
    set((state) => {
      const task = state.tasks.find(t => t.id === id);
      if (!task) return state;

      const activities: Activity[] = [];
      const now = new Date();

      // Track status changes
      if (updates.status && updates.status !== task.status) {
        activities.push({
          id: generateId(),
          taskId: id,
          type: 'status-changed',
          content: `Status changed from "${task.status}" to "${updates.status}"`,
          oldValue: task.status,
          newValue: updates.status,
          durationMinutes: null,
          createdAt: now,
        });
      }

      // Track priority changes
      if (updates.priority && updates.priority !== task.priority) {
        activities.push({
          id: generateId(),
          taskId: id,
          type: 'priority-changed',
          content: `Priority changed from "${task.priority}" to "${updates.priority}"`,
          oldValue: task.priority,
          newValue: updates.priority,
          durationMinutes: null,
          createdAt: now,
        });
      }

      // Track due date changes
      if (updates.dueDate !== undefined && updates.dueDate !== task.dueDate) {
        const oldDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'none';
        const newDate = updates.dueDate ? new Date(updates.dueDate).toLocaleDateString() : 'none';
        activities.push({
          id: generateId(),
          taskId: id,
          type: 'due-date-changed',
          content: `Due date changed from ${oldDate} to ${newDate}`,
          oldValue: oldDate,
          newValue: newDate,
          durationMinutes: null,
          createdAt: now,
        });
      }

      // Track folder moves
      if (updates.folderId !== undefined && updates.folderId !== task.folderId) {
        const oldFolder = state.folders.find(f => f.id === task.folderId)?.name || 'No Folder';
        const newFolder = updates.folderId ? state.folders.find(f => f.id === updates.folderId)?.name || 'Unknown' : 'No Folder';
        activities.push({
          id: generateId(),
          taskId: id,
          type: 'folder-moved',
          content: `Moved from "${oldFolder}" to "${newFolder}"`,
          oldValue: oldFolder,
          newValue: newFolder,
          durationMinutes: null,
          createdAt: now,
        });
      }

      // Track general updates (title, description, etc.)
      if ((updates.title && updates.title !== task.title) || 
          (updates.description && updates.description !== task.description) ||
          (updates.tags && JSON.stringify(updates.tags) !== JSON.stringify(task.tags))) {
        activities.push({
          id: generateId(),
          taskId: id,
          type: 'task-updated',
          content: 'Task details were updated',
          durationMinutes: null,
          createdAt: now,
        });
      }

      return {
        tasks: state.tasks.map((task) =>
          task.id === id ? { ...task, ...updates, updatedAt: now } : task
        ),
        activities: [...state.activities, ...activities],
      };
    });

    // Update search index
    const updatedTask = get().tasks.find(t => t.id === id);
    if (updatedTask) {
      globalSearchIndex.indexTask(updatedTask);
    }

    // Update progress tracking when task status changes to 'done'
    if (updates.status === 'done') {
      get().updateProductivityMetrics(new Date(), {});
      get().checkAchievements();
    }
  },
  
  deleteTask: (id) => {
    set((state) => ({
      tasks: state.tasks.filter((task) => task.id !== id),
      selectedTasks: state.selectedTasks.filter((taskId) => taskId !== id),
    }));
    
    // Remove from search index
    globalSearchIndex.removeTask(id);
  },
  
  selectTask: (id, selected) => {
    set((state) => ({
      selectedTasks: selected
        ? [...state.selectedTasks, id]
        : state.selectedTasks.filter((taskId) => taskId !== id),
    }));
  },
  
  clearSelectedTasks: () => {
    set({ selectedTasks: [] });
  },
  
  // Activity Actions
  addActivity: (activityData) => {
    const activity: Activity = {
      ...activityData,
      id: generateId(),
      createdAt: new Date(),
    };
    set((state) => ({ activities: [...state.activities, activity] }));
  },

  getTaskActivities: (taskId: string) => {
    const state = useAppStore.getState();
    return state.activities
      .filter(activity => activity.taskId === taskId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  logTimeEntry: (taskId: string, minutes: number, description?: string) => {
    const activity: Activity = {
      id: generateId(),
      taskId,
      type: 'time-logged',
      content: description || `Logged ${minutes} minutes`,
      durationMinutes: minutes,
      createdAt: new Date(),
    };
    set((state) => ({ activities: [...state.activities, activity] }));
  },
  
  // UI Actions
  setCurrentView: (view) => {
    set({ currentView: view });
  },
  
  toggleSidebar: () => {
    set((state) => ({ sidebarOpen: !state.sidebarOpen }));
  },
  
  toggleNewTaskModal: () => {
    set((state) => ({ newTaskModalOpen: !state.newTaskModalOpen }));
  },
  
  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },
  
  setFilters: (filters) => {
    set({ filters });
  },
  
  setSort: (sort) => {
    set({ sort });
  },
  
  setTheme: (theme) => {
    set({ theme });
  },
  
  // Template Actions
  addTemplate: (templateData) => {
    const newTemplate: TaskTemplate = {
      id: generateId(),
      ...templateData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({
      templates: [...state.templates, newTemplate],
    }));
  },
  
  updateTemplate: (id, updates) => {
    set((state) => ({
      templates: state.templates.map((template) =>
        template.id === id
          ? { ...template, ...updates, updatedAt: new Date() }
          : template
      ),
    }));
  },
  
  deleteTemplate: (id) => {
    set((state) => ({
      templates: state.templates.filter((template) => template.id !== id),
    }));
  },
  
  createTaskFromTemplate: (templateId, folderId = null) => {
    const state = get();
    const template = state.templates.find((t) => t.id === templateId);
    if (!template) return;
    
    const newTask: Task = {
      id: generateId(),
      folderId: folderId || state.selectedFolder,
      ...template.template,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    set((state) => ({
      tasks: [...state.tasks, newTask],
    }));
    
    // Log activity
    state.addActivity({
      taskId: newTask.id,
      type: 'task-created',
      content: `Task created from template "${template.name}"`,
      durationMinutes: null,
    });
  },
  
  // Search Actions
  addSavedSearch: (searchData) => {
    const newSearch: SavedSearch = {
      id: generateId(),
      ...searchData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({
      savedSearches: [...state.savedSearches, newSearch],
    }));
  },
  
  updateSavedSearch: (id, updates) => {
    set((state) => ({
      savedSearches: state.savedSearches.map((search) =>
        search.id === id
          ? { ...search, ...updates, updatedAt: new Date() }
          : search
      ),
    }));
  },
  
  deleteSavedSearch: (id) => {
    set((state) => ({
      savedSearches: state.savedSearches.filter((search) => search.id !== id),
    }));
  },
  
  applySavedSearch: (id) => {
    const state = get();
    const savedSearch = state.savedSearches.find((s) => s.id === id);
    if (savedSearch) {
      set({
        searchQuery: savedSearch.query,
        filters: savedSearch.filters,
        sort: savedSearch.sort,
      });
    }
  },
  
  addToSearchHistory: (query, resultCount) => {
    if (!query.trim()) return;
    
    set((state) => {
      // Remove duplicate if exists
      const filteredHistory = state.searchHistory.filter(
        (item) => item.query.toLowerCase() !== query.toLowerCase()
      );
      
      // Add new entry at the beginning
      const newHistory: SearchHistory = {
        id: generateId(),
        query: query.trim(),
        timestamp: new Date(),
        resultCount,
      };
      
      // Keep only last 50 searches
      const updatedHistory = [newHistory, ...filteredHistory].slice(0, 50);
      
      return { searchHistory: updatedHistory };
    });
  },
  
  clearSearchHistory: () => {
    set({ searchHistory: [] });
  },
  
  // Timer Actions
  startTimer: (taskId, type, plannedMinutes) => {
    const session: TimerSession = {
      id: generateId(),
      taskId,
      type,
      startTime: new Date(),
      plannedMinutes,
      completed: false,
    };
    
    set({
      activeTimerSession: session,
      timerStartTime: new Date(),
      timerElapsed: 0,
      timerIsRunning: true,
    });
    
    set((state) => ({
      timerSessions: [...state.timerSessions, session],
    }));
  },
  
  stopTimer: () => {
    const state = get();
    if (state.activeTimerSession && state.timerStartTime) {
      const endTime = new Date();
      const actualMinutes = Math.round((endTime.getTime() - state.timerStartTime.getTime()) / 60000);
      
      // Update the session
      set((state) => ({
        timerSessions: state.timerSessions.map(session =>
          session.id === state.activeTimerSession?.id
            ? { ...session, endTime, actualMinutes, completed: false }
            : session
        ),
        activeTimerSession: null,
        timerStartTime: null,
        timerElapsed: 0,
        timerIsRunning: false,
      }));
    }
  },
  
  pauseTimer: () => {
    set({ timerIsRunning: false });
  },
  
  resumeTimer: () => {
    set({ timerIsRunning: true });
  },
  
  completeTimerSession: (notes) => {
    const state = get();
    if (state.activeTimerSession && state.timerStartTime) {
      const endTime = new Date();
      const actualMinutes = Math.round((endTime.getTime() - state.timerStartTime.getTime()) / 60000);
      
      // Update the session as completed
      set((state) => ({
        timerSessions: state.timerSessions.map(session =>
          session.id === state.activeTimerSession?.id
            ? { ...session, endTime, actualMinutes, completed: true, notes }
            : session
        ),
        activeTimerSession: null,
        timerStartTime: null,
        timerElapsed: 0,
        timerIsRunning: false,
      }));
      
      // Log the time entry
      if (state.activeTimerSession.type === 'work') {
        state.logTimeEntry(
          state.activeTimerSession.taskId,
          actualMinutes,
          notes || `Timer session: ${actualMinutes} minutes`
        );
      }
    }
  },
  
  updateTimerElapsed: (elapsed) => {
    set({ timerElapsed: elapsed });
  },
  
  startPomodoroSession: (taskId) => {
    const state = get();
    const { workMinutes } = state.pomodoroSettings;
    
    const session: TimerSession = {
      id: generateId(),
      taskId,
      type: 'work',
      startTime: new Date(),
      plannedMinutes: workMinutes,
      completed: false,
    };
    
    set({
      activeTimerSession: session,
      timerStartTime: new Date(),
      timerElapsed: 0,
      timerIsRunning: true,
    });
    
    set((state) => ({
      timerSessions: [...state.timerSessions, session],
    }));
  },
  
  nextPomodoroPhase: () => {
    const state = get();
    if (!state.activeTimerSession) return;
    
    // Complete current session
    state.completeTimerSession();
    
    // Determine next phase
    const completedWorkSessions = state.timerSessions.filter(
      session => session.type === 'work' && session.completed && session.taskId === state.activeTimerSession.taskId
    ).length;
    
    const { shortBreakMinutes, longBreakMinutes, sessionsUntilLongBreak } = state.pomodoroSettings;
    
    if (state.activeTimerSession.type === 'work') {
      // Switch to break
      const isLongBreak = completedWorkSessions % sessionsUntilLongBreak === 0;
      const breakType = isLongBreak ? 'long-break' : 'short-break';
      const breakMinutes = isLongBreak ? longBreakMinutes : shortBreakMinutes;
      
      state.startTimer(state.activeTimerSession.taskId, breakType, breakMinutes);
    } else {
      // Switch back to work
      state.startTimer(state.activeTimerSession.taskId, 'work', state.pomodoroSettings.workMinutes);
    }
  },
  
  updatePomodoroSettings: (settings) => {
    set((state) => ({
      pomodoroSettings: { ...state.pomodoroSettings, ...settings },
    }));
  },
  
  addTimeEntry: (entry) => {
    const newEntry: TimeEntry = {
      id: generateId(),
      ...entry,
    };
    set((state) => ({
      timeEntries: [...state.timeEntries, newEntry],
    }));
  },
  
  updateTimeEntry: (id, updates) => {
    set((state) => ({
      timeEntries: state.timeEntries.map(entry =>
        entry.id === id ? { ...entry, ...updates } : entry
      ),
    }));
  },
  
  deleteTimeEntry: (id) => {
    set((state) => ({
      timeEntries: state.timeEntries.filter(entry => entry.id !== id),
    }));
  },
  
  // Recurring Task Actions
  createRecurringSeries: (seriesData) => {
    const newSeries: RecurringTaskSeries = {
      id: generateId(),
      ...seriesData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    set((state) => ({
      recurringTaskSeries: [...state.recurringTaskSeries, newSeries],
    }));
    
    // Generate initial tasks
    const state = get();
    state.generateRecurringTasks(newSeries.id);
  },
  
  updateRecurringSeries: (id, updates) => {
    set((state) => ({
      recurringTaskSeries: state.recurringTaskSeries.map(series =>
        series.id === id
          ? { ...series, ...updates, updatedAt: new Date() }
          : series
      ),
    }));
  },
  
  deleteRecurringSeries: (id) => {
    set((state) => ({
      // Remove the series
      recurringTaskSeries: state.recurringTaskSeries.filter(series => series.id !== id),
      // Remove all tasks from this series
      tasks: state.tasks.filter(task => task.recurringSeriesId !== id),
    }));
  },
  
  generateRecurringTasks: (seriesId) => {
    const state = get();
    const series = seriesId 
      ? state.recurringTaskSeries.find(s => s.id === seriesId)
      : null;
    
    const seriesToProcess = series ? [series] : state.recurringTaskSeries.filter(s => s.isActive);
    
    seriesToProcess.forEach(series => {
      const { calculateNextOccurrence } = require('./lib/recurrence');
      const now = new Date();
      const lookAheadDays = 30; // Generate tasks up to 30 days in advance
      const endDate = new Date(now.getTime() + (lookAheadDays * 24 * 60 * 60 * 1000));
      
      let currentDate = series.lastGenerated ? new Date(series.lastGenerated) : new Date(series.nextDueDate);
      let generatedCount = 0;
      const maxGenerate = 10; // Safety limit
      
      while (generatedCount < maxGenerate) {
        const nextDate = calculateNextOccurrence(currentDate, series.recurrenceRule);
        
        if (!nextDate || nextDate > endDate) break;
        
        // Check if task already exists for this date
        const existingTask = state.tasks.find(task => 
          task.recurringSeriesId === series.id &&
          task.dueDate &&
          new Date(task.dueDate).toDateString() === nextDate.toDateString()
        );
        
        if (!existingTask) {
          // Create new task
          const newTask: Task = {
            id: generateId(),
            ...series.templateTask,
            recurringSeriesId: series.id,
            dueDate: nextDate,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          
          set((state) => ({
            tasks: [...state.tasks, newTask],
          }));
          
          // Log activity
          state.addActivity({
            taskId: newTask.id,
            type: 'task-created',
            content: `Recurring task generated from series "${series.name}"`,
            durationMinutes: null,
          });
          
          generatedCount++;
        }
        
        currentDate = nextDate;
      }
      
      // Update series with last generated date
      if (generatedCount > 0) {
        state.updateRecurringSeries(series.id, {
          lastGenerated: currentDate,
          nextDueDate: calculateNextOccurrence(currentDate, series.recurrenceRule) || currentDate,
        });
      }
    });
  },
  
  editSingleRecurringTask: (taskId, updates) => {
    const state = get();
    const task = state.tasks.find(t => t.id === taskId);
    
    if (task && task.recurringSeriesId) {
      // Remove the task from the series by clearing the recurringSeriesId
      state.updateTask(taskId, {
        ...updates,
        recurringSeriesId: null, // Break the connection to the series
      });
      
      // Log activity
      state.addActivity({
        taskId,
        type: 'task-updated',
        content: 'Task edited independently from recurring series',
        durationMinutes: null,
      });
    } else {
      // Regular task update
      state.updateTask(taskId, updates);
    }
  },
  
  editRecurringSeries: (seriesId, updates, applyToFuture = false) => {
    const state = get();
    
    // Update the series
    state.updateRecurringSeries(seriesId, updates);
    
    if (applyToFuture && updates.templateTask) {
      // Apply template changes to all future incomplete tasks
      const now = new Date();
      const futureTasks = state.tasks.filter(task => 
        task.recurringSeriesId === seriesId &&
        task.status !== 'done' &&
        task.dueDate &&
        new Date(task.dueDate) >= now
      );
      
      futureTasks.forEach(task => {
        state.updateTask(task.id, {
          title: updates.templateTask?.title || task.title,
          description: updates.templateTask?.description || task.description,
          priority: updates.templateTask?.priority || task.priority,
          tags: updates.templateTask?.tags || task.tags,
          estimatedHours: updates.templateTask?.estimatedHours || task.estimatedHours,
          folderId: updates.templateTask?.folderId || task.folderId,
        });
      });
    }
  },
  
  skipRecurringTask: (seriesId, skipDate) => {
    const state = get();
    
    // Find and remove the task for this date
    const taskToSkip = state.tasks.find(task =>
      task.recurringSeriesId === seriesId &&
      task.dueDate &&
      new Date(task.dueDate).toDateString() === skipDate.toDateString()
    );
    
    if (taskToSkip) {
      state.deleteTask(taskToSkip.id);
      
      // Log activity for the series
      state.addActivity({
        taskId: generateId(), // Temporary ID for activity tracking
        type: 'task-updated',
        content: `Skipped recurring task for ${skipDate.toLocaleDateString()}`,
        durationMinutes: null,
      });
    }
  },
  
  // Dependency Actions
  addTaskDependency: (dependentTaskId, dependencyTaskId) => {
    const state = get();
    const { validateDependency } = require('./lib/dependencies');
    
    // Validate the dependency
    const validation = validateDependency(dependentTaskId, dependencyTaskId, state.tasks);
    if (!validation.isValid) {
      return validation;
    }
    
    // Add dependency to the dependent task
    const updatedTasks = state.tasks.map(task => {
      if (task.id === dependentTaskId) {
        const newDependsOn = [...(task.dependsOn || [])];
        if (!newDependsOn.includes(dependencyTaskId)) {
          newDependsOn.push(dependencyTaskId);
        }
        return { ...task, dependsOn: newDependsOn, updatedAt: new Date() };
      }
      return task;
    });
    
    set({ tasks: updatedTasks });
    
    // Create dependency record
    const dependency: TaskDependency = {
      id: generateId(),
      dependentTaskId,
      dependencyTaskId,
      createdAt: new Date(),
    };
    
    set((state) => ({
      taskDependencies: [...state.taskDependencies, dependency],
    }));
    
    // Log activity
    const dependentTask = state.tasks.find(t => t.id === dependentTaskId);
    const dependencyTask = state.tasks.find(t => t.id === dependencyTaskId);
    
    if (dependentTask && dependencyTask) {
      state.addActivity({
        taskId: dependentTaskId,
        type: 'task-updated',
        content: `Added dependency: "${dependencyTask.title}"`,
        durationMinutes: null,
      });
    }
    
    return { isValid: true };
  },
  
  removeTaskDependency: (dependentTaskId, dependencyTaskId) => {
    const state = get();
    
    // Remove dependency from the dependent task
    const updatedTasks = state.tasks.map(task => {
      if (task.id === dependentTaskId) {
        const newDependsOn = (task.dependsOn || []).filter(id => id !== dependencyTaskId);
        return { ...task, dependsOn: newDependsOn, updatedAt: new Date() };
      }
      return task;
    });
    
    set({ tasks: updatedTasks });
    
    // Remove dependency record
    set((state) => ({
      taskDependencies: state.taskDependencies.filter(
        dep => !(dep.dependentTaskId === dependentTaskId && dep.dependencyTaskId === dependencyTaskId)
      ),
    }));
    
    // Log activity
    const dependentTask = state.tasks.find(t => t.id === dependentTaskId);
    const dependencyTask = state.tasks.find(t => t.id === dependencyTaskId);
    
    if (dependentTask && dependencyTask) {
      state.addActivity({
        taskId: dependentTaskId,
        type: 'task-updated',
        content: `Removed dependency: "${dependencyTask.title}"`,
        durationMinutes: null,
      });
    }
  },
  
  validateTaskDependency: (dependentTaskId, dependencyTaskId) => {
    const state = get();
    const { validateDependency } = require('./lib/dependencies');
    return validateDependency(dependentTaskId, dependencyTaskId, state.tasks);
  },
  
  autoUnblockTasks: () => {
    const state = get();
    const { shouldAutoUnblock } = require('./lib/dependencies');
    
    let unlockedCount = 0;
    const updatedTasks = state.tasks.map(task => {
      if (shouldAutoUnblock(task, state.tasks)) {
        unlockedCount++;
        return { ...task, status: 'todo' as const, updatedAt: new Date() };
      }
      return task;
    });
    
    if (unlockedCount > 0) {
      set({ tasks: updatedTasks });
      
      // Log activity for unblocked tasks
      updatedTasks.forEach(task => {
        if (shouldAutoUnblock(task, state.tasks)) {
          state.addActivity({
            taskId: task.id,
            type: 'status-change',
            content: 'Automatically unblocked - dependencies completed',
            durationMinutes: null,
          });
        }
      });
    }
  },
  
  getTaskDependencyInfo: (taskId) => {
    const state = get();
    const { getTaskDependencies, getTaskDependents, isTaskBlocked } = require('./lib/dependencies');
    
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) {
      return { dependencies: [], dependents: [], isBlocked: false };
    }
    
    return {
      dependencies: getTaskDependencies(task, state.tasks),
      dependents: getTaskDependents(taskId, state.tasks),
      isBlocked: isTaskBlocked(task, state.tasks),
    };
  },
  
  // Progress Tracking Actions
  createDailyGoal: (goalData) => {
    const newGoal: DailyGoal = {
      ...goalData,
      id: generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    set((state) => ({
      dailyGoals: [...state.dailyGoals, newGoal],
    }));
    
    get().addActivity({
      type: 'goal_created',
      description: `Created daily goal: ${newGoal.name}`,
      targetId: newGoal.id,
      metadata: { goalType: newGoal.targetType, target: newGoal.targetValue },
    });
  },
  
  updateDailyGoal: (id, updates) => {
    set((state) => ({
      dailyGoals: state.dailyGoals.map(goal =>
        goal.id === id
          ? { ...goal, ...updates, updatedAt: new Date() }
          : goal
      ),
    }));
  },
  
  deleteDailyGoal: (id) => {
    const state = get();
    const goal = state.dailyGoals.find(g => g.id === id);
    
    set((state) => ({
      dailyGoals: state.dailyGoals.filter(g => g.id !== id),
      goalProgress: state.goalProgress.filter(gp => gp.goalId !== id),
    }));
    
    if (goal) {
      get().addActivity({
        type: 'goal_deleted',
        description: `Deleted daily goal: ${goal.name}`,
        targetId: id,
      });
    }
  },
  
  logGoalProgress: (goalId, achieved, date = new Date()) => {
    const state = get();
    const goal = state.dailyGoals.find(g => g.id === goalId);
    if (!goal) return;
    
    const today = new Date(date);
    today.setHours(0, 0, 0, 0);
    
    const existingProgress = state.goalProgress.find(
      gp => gp.goalId === goalId && 
      new Date(gp.date).getTime() === today.getTime()
    );
    
    if (existingProgress) {
      // Update existing progress
      set((state) => ({
        goalProgress: state.goalProgress.map(gp =>
          gp.id === existingProgress.id
            ? { ...gp, achieved, completed: achieved >= goal.targetValue }
            : gp
        ),
      }));
    } else {
      // Create new progress entry
      const newProgress: GoalProgress = {
        id: generateId(),
        goalId,
        date: today,
        achieved,
        target: goal.targetValue,
        completed: achieved >= goal.targetValue,
        createdAt: new Date(),
      };
      
      set((state) => ({
        goalProgress: [...state.goalProgress, newProgress],
      }));
    }
    
    // Update daily metrics
    get().updateProductivityMetrics(today, {});
  },
  
  calculateStreaks: () => {
    const state = get();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Calculate task completion streak
    const sortedMetrics = state.productivityMetrics
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    let currentStreak = 0;
    let streakStartDate = today;
    
    for (let i = 0; i < sortedMetrics.length; i++) {
      const metricDate = new Date(sortedMetrics[i].date);
      metricDate.setHours(0, 0, 0, 0);
      
      const expectedDate = new Date(today);
      expectedDate.setDate(today.getDate() - i);
      expectedDate.setHours(0, 0, 0, 0);
      
      if (metricDate.getTime() === expectedDate.getTime() && sortedMetrics[i].tasksCompleted > 0) {
        currentStreak++;
        streakStartDate = metricDate;
      } else {
        break;
      }
    }
    
    // Update current active streak or create new one
    const activeStreak = state.completionStreaks.find(s => s.isActive);
    if (currentStreak > 0) {
      if (activeStreak) {
        set((state) => ({
          completionStreaks: state.completionStreaks.map(s =>
            s.isActive
              ? { ...s, length: currentStreak, endDate: undefined }
              : s
          ),
        }));
      } else {
        const newStreak: CompletionStreak = {
          id: generateId(),
          startDate: streakStartDate,
          length: currentStreak,
          type: 'task',
          isActive: true,
          createdAt: new Date(),
        };
        
        set((state) => ({
          completionStreaks: [...state.completionStreaks, newStreak],
        }));
      }
    } else if (activeStreak) {
      // End current streak
      set((state) => ({
        completionStreaks: state.completionStreaks.map(s =>
          s.isActive
            ? { ...s, isActive: false, endDate: new Date(today.getTime() - 86400000) }
            : s
        ),
      }));
    }
  },
  
  recordProductivityMetrics: (metrics) => {
    const today = new Date(metrics.date);
    today.setHours(0, 0, 0, 0);
    
    const newMetrics: ProductivityMetrics = {
      ...metrics,
      id: generateId(),
      date: today,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    set((state) => ({
      productivityMetrics: [...state.productivityMetrics, newMetrics],
    }));
  },
  
  updateProductivityMetrics: (date, updates) => {
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    
    const state = get();
    const existingMetrics = state.productivityMetrics.find(
      m => new Date(m.date).getTime() === targetDate.getTime()
    );
    
    if (existingMetrics) {
      set((state) => ({
        productivityMetrics: state.productivityMetrics.map(m =>
          m.id === existingMetrics.id
            ? { ...m, ...updates, updatedAt: new Date() }
            : m
        ),
      }));
    } else {
      // Create new metrics entry
      const tasksCompletedToday = state.tasks.filter(task => {
        if (task.status !== 'done') return false;
        const taskDate = new Date(task.updatedAt);
        taskDate.setHours(0, 0, 0, 0);
        return taskDate.getTime() === targetDate.getTime();
      }).length;
      
      const hoursWorkedToday = state.timeEntries
        .filter(entry => {
          const entryDate = new Date(entry.startTime);
          entryDate.setHours(0, 0, 0, 0);
          return entryDate.getTime() === targetDate.getTime();
        })
        .reduce((total, entry) => total + entry.duration, 0) / 60; // Convert to hours
      
      const newMetrics: ProductivityMetrics = {
        id: generateId(),
        date: targetDate,
        tasksCompleted: tasksCompletedToday,
        hoursWorked: hoursWorkedToday,
        pointsEarned: tasksCompletedToday * 10, // Simple point system
        streakDays: 0, // Will be calculated by calculateStreaks
        createdAt: new Date(),
        updatedAt: new Date(),
        ...updates,
      };
      
      set((state) => ({
        productivityMetrics: [...state.productivityMetrics, newMetrics],
      }));
    }
    
    // Recalculate streaks
    get().calculateStreaks();
  },
  
  checkAchievements: () => {
    const state = get();
    const unlockedAchievements: string[] = [];
    
    state.achievements.forEach(achievement => {
      if (achievement.isUnlocked) return;
      
      let shouldUnlock = false;
      const { condition } = achievement;
      
      switch (condition.type) {
        case 'streak':
          const currentStreak = state.completionStreaks
            .filter(s => s.isActive)
            .reduce((max, s) => Math.max(max, s.length), 0);
          shouldUnlock = currentStreak >= condition.value;
          break;
          
        case 'total_tasks':
          const totalTasks = state.tasks.filter(t => t.status === 'done').length;
          shouldUnlock = totalTasks >= condition.value;
          break;
          
        case 'total_hours':
          const totalHours = state.timeEntries.reduce((total, entry) => total + entry.duration, 0) / 60;
          shouldUnlock = totalHours >= condition.value;
          break;
          
        case 'consecutive_goals':
          // Check consecutive days of goal achievement
          const sortedProgress = state.goalProgress
            .filter(gp => gp.completed)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          
          let consecutiveDays = 0;
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          for (let i = 0; i < Math.min(sortedProgress.length, condition.value); i++) {
            const expectedDate = new Date(today);
            expectedDate.setDate(today.getDate() - i);
            expectedDate.setHours(0, 0, 0, 0);
            
            const hasGoalOnDate = sortedProgress.some(gp => 
              new Date(gp.date).getTime() === expectedDate.getTime()
            );
            
            if (hasGoalOnDate) {
              consecutiveDays++;
            } else {
              break;
            }
          }
          
          shouldUnlock = consecutiveDays >= condition.value;
          break;
      }
      
      if (shouldUnlock) {
        unlockedAchievements.push(achievement.id);
      }
    });
    
    // Unlock achievements
    unlockedAchievements.forEach(id => {
      get().unlockAchievement(id);
    });
  },
  
  unlockAchievement: (achievementId) => {
    const state = get();
    const achievement = state.achievements.find(a => a.id === achievementId);
    
    if (achievement && !achievement.isUnlocked) {
      set((state) => ({
        achievements: state.achievements.map(a =>
          a.id === achievementId
            ? { ...a, isUnlocked: true, unlockedAt: new Date() }
            : a
        ),
      }));
      
      get().addActivity({
        type: 'achievement_unlocked',
        description: `Achievement unlocked: ${achievement.name}`,
        targetId: achievementId,
        metadata: { icon: achievement.icon },
      });
    }
  },
  
  getTodaysMetrics: () => {
    const state = get();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return state.productivityMetrics.find(
      m => new Date(m.date).getTime() === today.getTime()
    ) || null;
  },
  
  getWeeklyStats: (date = new Date()) => {
    const state = get();
    const targetDate = new Date(date);
    const startOfWeek = new Date(targetDate);
    startOfWeek.setDate(targetDate.getDate() - targetDate.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);
    
    const weekMetrics = state.productivityMetrics.filter(m => {
      const metricDate = new Date(m.date);
      return metricDate >= startOfWeek && metricDate <= endOfWeek;
    });
    
    const weekGoals = state.goalProgress.filter(gp => {
      const goalDate = new Date(gp.date);
      return goalDate >= startOfWeek && goalDate <= endOfWeek && gp.completed;
    });
    
    return {
      tasksCompleted: weekMetrics.reduce((sum, m) => sum + m.tasksCompleted, 0),
      hoursWorked: weekMetrics.reduce((sum, m) => sum + m.hoursWorked, 0),
      streakDays: Math.max(...weekMetrics.map(m => m.streakDays), 0),
      goalsAchieved: weekGoals.length,
    };
  },
  
  getMonthlyStats: (date = new Date()) => {
    const state = get();
    const targetDate = new Date(date);
    const startOfMonth = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
    const endOfMonth = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0, 23, 59, 59, 999);
    
    const monthMetrics = state.productivityMetrics.filter(m => {
      const metricDate = new Date(m.date);
      return metricDate >= startOfMonth && metricDate <= endOfMonth;
    });
    
    const monthGoals = state.goalProgress.filter(gp => {
      const goalDate = new Date(gp.date);
      return goalDate >= startOfMonth && goalDate <= endOfMonth && gp.completed;
    });
    
    return {
      tasksCompleted: monthMetrics.reduce((sum, m) => sum + m.tasksCompleted, 0),
      hoursWorked: monthMetrics.reduce((sum, m) => sum + m.hoursWorked, 0),
      streakDays: Math.max(...monthMetrics.map(m => m.streakDays), 0),
      goalsAchieved: monthGoals.length,
    };
  },
  
  // Utility Actions
  exportData: () => {
    const state = get();
    return JSON.stringify({
      folders: state.folders,
      tasks: state.tasks,
      activities: state.activities,
      templates: state.templates,
      savedSearches: state.savedSearches,
      searchHistory: state.searchHistory,
      timerSessions: state.timerSessions,
      timeEntries: state.timeEntries,
      pomodoroSettings: state.pomodoroSettings,
      recurringTaskSeries: state.recurringTaskSeries,
      taskDependencies: state.taskDependencies,
      completionStreaks: state.completionStreaks,
      dailyGoals: state.dailyGoals,
      goalProgress: state.goalProgress,
      productivityMetrics: state.productivityMetrics,
      achievements: state.achievements,
    }, null, 2);
  },
  
  importData: (data) => {
    try {
      const parsed = JSON.parse(data);
      set({
        folders: parsed.folders || [],
        tasks: parsed.tasks || [],
        activities: parsed.activities || [],
        templates: parsed.templates || [],
        savedSearches: parsed.savedSearches || [],
        searchHistory: parsed.searchHistory || [],
        timerSessions: parsed.timerSessions || [],
        timeEntries: parsed.timeEntries || [],
        pomodoroSettings: parsed.pomodoroSettings || {
          workMinutes: 25,
          shortBreakMinutes: 5,
          longBreakMinutes: 15,
          sessionsUntilLongBreak: 4,
          autoStartBreaks: false,
          autoStartWork: false,
          soundEnabled: true,
        },
        recurringTaskSeries: parsed.recurringTaskSeries || [],
        taskDependencies: parsed.taskDependencies || [],
        completionStreaks: parsed.completionStreaks || [],
        dailyGoals: parsed.dailyGoals || [],
        goalProgress: parsed.goalProgress || [],
        productivityMetrics: parsed.productivityMetrics || [],
        achievements: parsed.achievements || [],
      });
    } catch (error) {
      console.error('Failed to import data:', error);
    }
  },

  // Search Index Actions
  rebuildSearchIndex: () => {
    const { tasks } = get();
    globalSearchIndex.rebuildIndex(tasks);
  },

  getSearchIndexStats: () => {
    return globalSearchIndex.getStats();
  },
}));

// Initialize search index with seed data
globalSearchIndex.rebuildIndex(seedTasks);
