import { format, isToday, isTomorrow, isThisWeek, isPast, isWithinInterval } from "date-fns";
import type { Task, TaskStatus, TaskPriority, FilterState, SortState } from "../types";

export function formatDate(date: Date | null): string {
  if (!date) return '';
  
  const taskDate = new Date(date);
  
  if (isToday(taskDate)) return 'Today';
  if (isTomorrow(taskDate)) return 'Tomorrow';
  if (isThisWeek(taskDate)) return format(taskDate, 'EEEE');
  
  return format(taskDate, 'MMM d, yyyy');
}

export function getTaskPriorityColor(priority: TaskPriority): string {
  switch (priority) {
    case 'high':
      return 'red';
    case 'medium':
      return 'orange';
    case 'low':
      return 'green';
  }
}

export function getTaskStatusColor(status: TaskStatus): string {
  switch (status) {
    case 'todo':
      return 'blue';
    case 'in-progress':
      return 'orange';
    case 'on-hold':
      return 'yellow';
    case 'done':
      return 'green';
    default:
      return 'gray';
  }
}

export function isTaskOverdue(task: Task): boolean {
  if (!task.dueDate) return false;
  const dueDate = new Date(task.dueDate);
  return isPast(dueDate) && task.status !== 'done';
}

// Enhanced search with scoring and better matching
export function searchTasks(tasks: Task[], query: string): { task: Task; score: number }[] {
  if (!query.trim()) {
    return tasks.map(task => ({ task, score: 0 }));
  }
  
  const searchTerms = query.toLowerCase().split(/\s+/).filter(term => term.length > 0);
  
  return tasks.map(task => {
    let score = 0;
    
    searchTerms.forEach(term => {
      // Title matches (highest weight)
      if (task.title?.toLowerCase().includes(term)) {
        score += task.title.toLowerCase().startsWith(term) ? 10 : 5;
      }
      
      // Description matches
      if (task.description?.toLowerCase().includes(term)) {
        score += 2;
      }
      
      // Tag matches
      task.tags?.forEach(tag => {
        if (tag.toLowerCase().includes(term)) {
          score += tag.toLowerCase() === term ? 4 : 2;
        }
      });
    });
    
    return { task, score };
  }).filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);
}

export function filterTasks(tasks: Task[], searchQuery: string, filters: FilterState): Task[] {
  if (!tasks || !Array.isArray(tasks)) {
    return [];
  }
  
  // Apply search filtering first if provided
  let filteredTasks = tasks;
  if (searchQuery && typeof searchQuery === 'string' && searchQuery.trim()) {
    const searchResults = searchTasks(tasks, searchQuery);
    filteredTasks = searchResults.map(({ task }) => task);
  }
  
  if (!filters) {
    return filteredTasks;
  }

  return filteredTasks.filter(task => {
    
    // Status filter
    if (filters && filters.status && filters.status.length > 0 && !filters.status.includes(task.status)) {
      return false;
    }
    
    // Priority filter
    if (filters && filters.priority && filters.priority.length > 0 && !filters.priority.includes(task.priority)) {
      return false;
    }
    
    // Tags filter
    if (filters && filters.tags && filters.tags.length > 0) {
      const hasMatchingTag = filters.tags.some(tag => task.tags && task.tags.includes(tag));
      if (!hasMatchingTag) return false;
    }
    
    // Due date filter
    if (filters && filters.dueDate) {
      switch (filters.dueDate) {
        case 'overdue':
          if (!isTaskOverdue(task)) return false;
          break;
        case 'today':
          if (!task.dueDate || !isToday(new Date(task.dueDate))) return false;
          break;
        case 'this-week':
          if (!task.dueDate || !isThisWeek(new Date(task.dueDate))) return false;
          break;
        case 'no-due':
          if (task.dueDate) return false;
          break;
      }
    }
    
    // Date range filter (custom due date range)
    if (filters.dateRange) {
      if (!task.dueDate) return false;
      const taskDate = new Date(task.dueDate);
      if (!isWithinInterval(taskDate, { start: filters.dateRange.start, end: filters.dateRange.end })) {
        return false;
      }
    }
    
    // Created date range filter
    if (filters.createdDateRange) {
      const taskCreated = new Date(task.createdAt);
      if (!isWithinInterval(taskCreated, { start: filters.createdDateRange.start, end: filters.createdDateRange.end })) {
        return false;
      }
    }
    
    // Estimated hours filter
    if (filters.estimatedHours) {
      if (filters.estimatedHours.min !== null && (!task.estimatedHours || task.estimatedHours < filters.estimatedHours.min)) {
        return false;
      }
      if (filters.estimatedHours.max !== null && (!task.estimatedHours || task.estimatedHours > filters.estimatedHours.max)) {
        return false;
      }
    }
    
    // Has description filter
    if (filters.hasDescription !== null) {
      const hasDesc = !!(task.description && task.description.trim());
      if (filters.hasDescription !== hasDesc) return false;
    }
    
    // Has estimated hours filter
    if (filters.hasEstimatedHours !== null) {
      const hasHours = !!(task.estimatedHours && task.estimatedHours > 0);
      if (filters.hasEstimatedHours !== hasHours) return false;
    }
    
    return true;
  });
}

export function sortTasks(tasks: Task[], sort: SortState): Task[] {
  if (!tasks || !Array.isArray(tasks)) {
    return [];
  }
  
  if (!sort) {
    return tasks;
  }

  return [...tasks].sort((a, b) => {
    let comparison = 0;
    
    switch (sort.field) {
      case 'title':
        comparison = a.title.localeCompare(b.title);
        break;
      case 'status':
        const statusOrder = { 'todo': 0, 'in-progress': 1, 'on-hold': 2, 'done': 3 };
        comparison = statusOrder[a.status] - statusOrder[b.status];
        break;
      case 'priority':
        const priorityOrder = { 'high': 0, 'medium': 1, 'low': 2 };
        comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
        break;
      case 'dueDate':
        if (!a.dueDate && !b.dueDate) comparison = 0;
        else if (!a.dueDate) comparison = 1;
        else if (!b.dueDate) comparison = -1;
        else comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        break;
      case 'createdAt':
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        break;
      case 'updatedAt':
        comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
        break;
    }
    
    return sort.direction === 'asc' ? comparison : -comparison;
  });
}

export function getSmartViewTasks(tasks: Task[], view: string): Task[] {
  const now = new Date();
  
  switch (view) {
    case 'today':
      return tasks.filter(task => task.dueDate && isToday(new Date(task.dueDate)));
    case 'upcoming':
      return tasks.filter(task => 
        task.dueDate && 
        new Date(task.dueDate) > now && 
        task.status !== 'done'
      );
    case 'overdue':
      return tasks.filter(task => isTaskOverdue(task));
    case 'completed':
      return tasks.filter(task => task.status === 'done');
    case 'all':
    default:
      return tasks;
  }
}