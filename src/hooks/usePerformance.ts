import { useMemo, useCallback, useRef, useEffect, useState } from 'react';
import { debounce } from 'lodash-es';
import type { Task, FilterState, SortState } from '../types';
import { globalSearchIndex } from '../lib/searchIndex';

// Debounced search hook
export function useDebouncedSearch(
  tasks: Task[],
  searchQuery: string,
  delay: number = 300
) {
  const debouncedSearch = useMemo(
    () => debounce((query: string) => {
      if (!query.trim()) return tasks.map((task, index) => ({ task, score: 0, index }));
      
      const results = globalSearchIndex.search(query);
      const taskMap = new Map(tasks.map(task => [task.id, task]));
      
      return results
        .map(({ taskId, score }) => {
          const task = taskMap.get(taskId);
          return task ? { task, score, index: tasks.indexOf(task) } : null;
        })
        .filter(Boolean)
        .slice(0, 1000); // Limit results for performance
    }, delay),
    [tasks, delay]
  );

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) {
      return tasks.map((task, index) => ({ task, score: 0, index }));
    }
    
    // Return immediate results for short queries
    if (searchQuery.length < 2) {
      return tasks
        .filter(task => 
          task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          task.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
        )
        .map((task, index) => ({ task, score: 1, index }));
    }
    
    // Use indexed search for longer queries
    const results = globalSearchIndex.search(searchQuery);
    const taskMap = new Map(tasks.map(task => [task.id, task]));
    
    return results
      .map(({ taskId, score }) => {
        const task = taskMap.get(taskId);
        return task ? { task, score, index: tasks.indexOf(task) } : null;
      })
      .filter(Boolean)
      .slice(0, 1000);
  }, [tasks, searchQuery]);

  return searchResults;
}

// Memoized filtering and sorting
export function useOptimizedTaskFiltering(
  tasks: Task[],
  searchQuery: string,
  filters: FilterState,
  sort: SortState
) {
  // Create stable keys for memoization
  const filtersKey = useMemo(() => JSON.stringify(filters), [filters]);
  const sortKey = useMemo(() => JSON.stringify(sort), [sort]);
  
  // Search with debouncing
  const searchResults = useDebouncedSearch(tasks, searchQuery);
  
  // Memoized filtering
  const filteredTasks = useMemo(() => {
    const tasksToFilter = searchQuery.trim() 
      ? searchResults.map(({ task }) => task)
      : tasks;
    
    if (!filters || Object.keys(filters).length === 0) {
      return tasksToFilter;
    }

    return tasksToFilter.filter(task => {
      // Status filter
      if (filters.status?.length > 0 && !filters.status.includes(task.status)) {
        return false;
      }
      
      // Priority filter
      if (filters.priority?.length > 0 && !filters.priority.includes(task.priority)) {
        return false;
      }
      
      // Tags filter
      if (filters.tags?.length > 0) {
        const hasMatchingTag = filters.tags.some(tag => task.tags?.includes(tag));
        if (!hasMatchingTag) return false;
      }
      
      // Due date filters
      if (filters.dueDate) {
        const now = new Date();
        const taskDueDate = task.dueDate ? new Date(task.dueDate) : null;
        
        switch (filters.dueDate) {
          case 'overdue':
            if (!taskDueDate || taskDueDate >= now || task.status === 'done') return false;
            break;
          case 'today':
            if (!taskDueDate || !isToday(taskDueDate)) return false;
            break;
          case 'this-week':
            if (!taskDueDate || !isThisWeek(taskDueDate)) return false;
            break;
          case 'no-due':
            if (taskDueDate) return false;
            break;
        }
      }
      
      return true;
    });
  }, [searchResults, tasks, searchQuery, filtersKey]);
  
  // Memoized sorting
  const sortedTasks = useMemo(() => {
    if (!sort?.field) return filteredTasks;
    
    return [...filteredTasks].sort((a, b) => {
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
  }, [filteredTasks, sortKey]);
  
  return {
    filteredTasks,
    sortedTasks,
    searchResults,
    stats: {
      total: tasks.length,
      filtered: filteredTasks.length,
      sorted: sortedTasks.length,
    }
  };
}

// Performance monitoring hook
export function usePerformanceMonitor(componentName: string) {
  const renderCount = useRef(0);
  const startTime = useRef<number>(0);
  
  useEffect(() => {
    renderCount.current += 1;
    startTime.current = performance.now();
    
    return () => {
      const endTime = performance.now();
      const renderTime = endTime - startTime.current;
      
      if (renderTime > 16) { // Warn if render takes longer than 16ms (60fps)
        console.warn(`${componentName} render took ${renderTime.toFixed(2)}ms (render #${renderCount.current})`);
      }
    };
  });
  
  return {
    renderCount: renderCount.current,
    logPerformance: useCallback((operation: string, duration: number) => {
      if (duration > 10) {
        console.log(`${componentName} ${operation}: ${duration.toFixed(2)}ms`);
      }
    }, [componentName])
  };
}

// Batch update hook for reducing re-renders
export function useBatchedUpdates<T>(
  initialValue: T,
  delay: number = 100
): [T, (value: T) => void, () => void] {
  const [value, setValue] = useState(initialValue);
  const pendingValue = useRef<T>(initialValue);
  const timeoutRef = useRef<NodeJS.Timeout>();
  
  const batchedSetValue = useCallback((newValue: T) => {
    pendingValue.current = newValue;
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      setValue(pendingValue.current);
      timeoutRef.current = undefined;
    }, delay);
  }, [delay]);
  
  const flushUpdates = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      setValue(pendingValue.current);
      timeoutRef.current = undefined;
    }
  }, []);
  
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);
  
  return [value, batchedSetValue, flushUpdates];
}

// Lazy loading hook
export function useLazyLoading<T>(
  items: T[],
  pageSize: number = 50,
  threshold: number = 0.8
) {
  const [loadedCount, setLoadedCount] = useState(Math.min(pageSize, items.length));
  const observerRef = useRef<IntersectionObserver | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  
  const loadMore = useCallback(() => {
    setLoadedCount(prev => Math.min(prev + pageSize, items.length));
  }, [items.length, pageSize]);
  
  const visibleItems = useMemo(() => {
    return items.slice(0, loadedCount);
  }, [items, loadedCount]);
  
  const hasMore = loadedCount < items.length;
  
  useEffect(() => {
    if (!sentinelRef.current || !hasMore) return;
    
    observerRef.current = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          loadMore();
        }
      },
      { threshold }
    );
    
    observerRef.current.observe(sentinelRef.current);
    
    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [hasMore, loadMore, threshold]);
  
  return {
    visibleItems,
    hasMore,
    loadMore,
    sentinelRef,
    stats: {
      total: items.length,
      loaded: loadedCount,
      remaining: items.length - loadedCount,
    }
  };
}

// Helper functions
function isToday(date: Date): boolean {
  const today = new Date();
  return date.toDateString() === today.toDateString();
}

function isThisWeek(date: Date): boolean {
  const today = new Date();
  const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
  const weekEnd = new Date(today.setDate(today.getDate() + 6));
  return date >= weekStart && date <= weekEnd;
}
