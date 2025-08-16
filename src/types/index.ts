export type TaskStatus = 'todo' | 'in-progress' | 'on-hold' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';
export type ActivityType = 
  | 'task-created' 
  | 'task-updated' 
  | 'status-changed' 
  | 'priority-changed'
  | 'folder-moved'
  | 'due-date-changed'
  | 'time-logged'
  | 'comment-added';

export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Task {
  id: string;
  folderId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: Date | null;
  tags: string[];
  estimatedHours: number | null;
  recurringSeriesId?: string | null; // Links to RecurringTaskSeries
  dependsOn: string[]; // Array of task IDs this task depends on
  createdAt: Date;
  updatedAt: Date;
}

export interface TaskDependency {
  id: string;
  dependentTaskId: string; // Task that is blocked
  dependencyTaskId: string; // Task that must be completed first
  createdAt: Date;
}

export interface DependencyValidation {
  isValid: boolean;
  error?: string;
  circularPath?: string[];
}

export interface Activity {
  id: string;
  taskId: string;
  type: ActivityType;
  content: string;
  durationMinutes: number | null;
  oldValue?: string;
  newValue?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export interface TaskTemplate {
  id: string;
  name: string;
  description?: string;
  category: string;
  template: {
    title: string;
    description?: string;
    priority: TaskPriority;
    status: TaskStatus;
    tags: string[];
    estimatedHours: number | null;
    dueDate?: Date | null;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface FilterState {
  status: TaskStatus[];
  priority: TaskPriority[];
  tags: string[];
  dueDate: 'overdue' | 'today' | 'this-week' | 'no-due' | null;
  dateRange: { start: Date; end: Date } | null;
  createdDateRange: { start: Date; end: Date } | null;
  estimatedHours: {
    min: number | null;
    max: number | null;
  } | null;
  hasDescription: boolean | null;
  hasEstimatedHours: boolean | null;
}

export interface SavedSearch {
  id: string;
  name: string;
  query: string;
  filters: FilterState;
  sort: SortState;
  createdAt: Date;
  updatedAt: Date;
}

export interface SearchHistory {
  id: string;
  query: string;
  timestamp: Date;
  resultCount: number;
}

export interface TimerSession {
  id: string;
  taskId: string;
  type: 'work' | 'short-break' | 'long-break';
  startTime: Date;
  endTime?: Date;
  plannedMinutes: number;
  actualMinutes?: number;
  completed: boolean;
  notes?: string;
}

export interface PomodoroSettings {
  workMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsUntilLongBreak: number;
  autoStartBreaks: boolean;
  autoStartWork: boolean;
  soundEnabled: boolean;
}

export interface TimeEntry {
  id: string;
  taskId: string;
  startTime: Date;
  endTime?: Date;
  duration: number; // in minutes
  type: 'manual' | 'timer' | 'pomodoro';
  description?: string;
  timerSessionId?: string;
}

export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface RecurrenceRule {
  frequency: RecurrenceFrequency;
  interval: number; // Every N days/weeks/months/years
  daysOfWeek?: number[]; // 0-6, Sunday is 0 (for weekly)
  dayOfMonth?: number; // 1-31 (for monthly)
  monthOfYear?: number; // 1-12 (for yearly)
  endDate?: Date | null;
  maxOccurrences?: number | null;
  weekdaysOnly?: boolean; // Skip weekends for daily recurrence
}

export interface RecurringTaskSeries {
  id: string;
  name: string;
  description?: string;
  templateTask: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'recurringSeriesId'>;
  recurrenceRule: RecurrenceRule;
  nextDueDate: Date;
  lastGenerated?: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SortState {
  field: 'dueDate' | 'priority' | 'status' | 'title' | 'createdAt' | 'updatedAt';
  direction: 'asc' | 'desc';
}

export type SmartView = 'all' | 'today' | 'upcoming' | 'overdue' | 'completed';

// Progress Tracking Types
export interface CompletionStreak {
  id: string;
  startDate: Date;
  endDate?: Date; // null if streak is ongoing
  length: number; // days
  type: 'task' | 'goal'; // task completion or goal achievement
  isActive: boolean;
  createdAt: Date;
}

export interface DailyGoal {
  id: string;
  name: string;
  description?: string;
  targetType: 'tasks' | 'hours' | 'points';
  targetValue: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface GoalProgress {
  id: string;
  goalId: string;
  date: Date; // YYYY-MM-DD format
  achieved: number;
  target: number;
  completed: boolean;
  createdAt: Date;
}

export interface ProductivityMetrics {
  id: string;
  date: Date; // YYYY-MM-DD format
  tasksCompleted: number;
  hoursWorked: number;
  pointsEarned: number;
  streakDays: number;
  mood?: 'excellent' | 'good' | 'okay' | 'poor'; // optional mood tracking
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: {
    type: 'streak' | 'total_tasks' | 'total_hours' | 'consecutive_goals' | 'milestone';
    value: number;
    period?: 'day' | 'week' | 'month' | 'all_time';
  };
  unlockedAt?: Date;
  isUnlocked: boolean;
  createdAt: Date;
}
