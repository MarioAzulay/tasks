import type { Task, DependencyValidation } from '../types';

/**
 * Check if a task is blocked by incomplete dependencies
 */
export function isTaskBlocked(task: Task, allTasks: Task[]): boolean {
  if (!task.dependsOn || task.dependsOn.length === 0) {
    return false;
  }

  // Check if any dependency is not completed
  return task.dependsOn.some(dependencyId => {
    const dependencyTask = allTasks.find(t => t.id === dependencyId);
    return dependencyTask && dependencyTask.status !== 'done';
  });
}

/**
 * Get all tasks that depend on a given task
 */
export function getTaskDependents(taskId: string, allTasks: Task[]): Task[] {
  return allTasks.filter(task => 
    task.dependsOn && task.dependsOn.includes(taskId)
  );
}

/**
 * Get all dependency tasks for a given task
 */
export function getTaskDependencies(task: Task, allTasks: Task[]): Task[] {
  if (!task.dependsOn || task.dependsOn.length === 0) {
    return [];
  }

  return task.dependsOn
    .map(dependencyId => allTasks.find(t => t.id === dependencyId))
    .filter((task): task is Task => task !== undefined);
}

/**
 * Get incomplete dependencies for a task
 */
export function getIncompleteDependencies(task: Task, allTasks: Task[]): Task[] {
  return getTaskDependencies(task, allTasks).filter(dep => dep.status !== 'done');
}

/**
 * Check if adding a dependency would create a circular dependency
 */
export function validateDependency(
  dependentTaskId: string,
  dependencyTaskId: string,
  allTasks: Task[]
): DependencyValidation {
  // Can't depend on itself
  if (dependentTaskId === dependencyTaskId) {
    return {
      isValid: false,
      error: 'A task cannot depend on itself',
    };
  }

  // Check for circular dependencies using depth-first search
  const visited = new Set<string>();
  const recursionStack = new Set<string>();
  const path: string[] = [];

  function hasCycle(taskId: string): boolean {
    if (recursionStack.has(taskId)) {
      // Found a cycle - record the path
      const cycleStart = path.indexOf(taskId);
      return true;
    }

    if (visited.has(taskId)) {
      return false;
    }

    visited.add(taskId);
    recursionStack.add(taskId);
    path.push(taskId);

    const task = allTasks.find(t => t.id === taskId);
    if (task && task.dependsOn) {
      for (const depId of task.dependsOn) {
        if (hasCycle(depId)) {
          return true;
        }
      }
    }

    // If we're adding a new dependency, check that too
    if (taskId === dependencyTaskId) {
      if (hasCycle(dependentTaskId)) {
        return true;
      }
    }

    recursionStack.delete(taskId);
    path.pop();
    return false;
  }

  // Start cycle detection from the dependency task
  if (hasCycle(dependencyTaskId)) {
    const taskTitles = path.map(id => {
      const task = allTasks.find(t => t.id === id);
      return task ? task.title : 'Unknown';
    });

    return {
      isValid: false,
      error: 'This dependency would create a circular dependency',
      circularPath: taskTitles,
    };
  }

  return { isValid: true };
}

/**
 * Get dependency chain (all tasks that must be completed before this task)
 */
export function getDependencyChain(task: Task, allTasks: Task[]): Task[] {
  const chain: Task[] = [];
  const visited = new Set<string>();

  function addToChain(taskId: string) {
    if (visited.has(taskId)) return;
    visited.add(taskId);

    const currentTask = allTasks.find(t => t.id === taskId);
    if (!currentTask || !currentTask.dependsOn) return;

    for (const depId of currentTask.dependsOn) {
      const depTask = allTasks.find(t => t.id === depId);
      if (depTask && !chain.includes(depTask)) {
        chain.push(depTask);
        addToChain(depId);
      }
    }
  }

  addToChain(task.id);
  return chain;
}

/**
 * Calculate the critical path for a set of tasks
 */
export function calculateCriticalPath(tasks: Task[]): Task[] {
  // Build a dependency graph
  const graph = new Map<string, string[]>();
  const inDegree = new Map<string, number>();
  
  // Initialize graph
  tasks.forEach(task => {
    graph.set(task.id, task.dependsOn || []);
    inDegree.set(task.id, 0);
  });

  // Calculate in-degrees
  tasks.forEach(task => {
    if (task.dependsOn) {
      task.dependsOn.forEach(depId => {
        inDegree.set(depId, (inDegree.get(depId) || 0) + 1);
      });
    }
  });

  // Topological sort to find critical path
  const queue: string[] = [];
  const sorted: string[] = [];
  
  // Start with tasks that have no dependencies
  inDegree.forEach((degree, taskId) => {
    if (degree === 0) {
      queue.push(taskId);
    }
  });

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    sorted.push(currentId);

    const dependencies = graph.get(currentId) || [];
    dependencies.forEach(depId => {
      const newDegree = (inDegree.get(depId) || 0) - 1;
      inDegree.set(depId, newDegree);
      
      if (newDegree === 0) {
        queue.push(depId);
      }
    });
  }

  // Return tasks in dependency order
  return sorted
    .map(id => tasks.find(t => t.id === id))
    .filter((task): task is Task => task !== undefined);
}

/**
 * Get tasks that can be started (no incomplete dependencies)
 */
export function getAvailableTasks(tasks: Task[]): Task[] {
  return tasks.filter(task => 
    task.status !== 'done' && !isTaskBlocked(task, tasks)
  );
}

/**
 * Get tasks that are blocked by incomplete dependencies
 */
export function getBlockedTasks(tasks: Task[]): Task[] {
  return tasks.filter(task => 
    task.status !== 'done' && isTaskBlocked(task, tasks)
  );
}

/**
 * Calculate completion percentage based on dependencies
 */
export function calculateDependencyProgress(task: Task, allTasks: Task[]): number {
  const dependencies = getTaskDependencies(task, allTasks);
  if (dependencies.length === 0) {
    return task.status === 'done' ? 100 : 0;
  }

  const completedDeps = dependencies.filter(dep => dep.status === 'done').length;
  return Math.round((completedDeps / dependencies.length) * 100);
}

/**
 * Get a human-readable description of task dependencies
 */
export function getDependencyDescription(task: Task, allTasks: Task[]): string {
  const dependencies = getTaskDependencies(task, allTasks);
  
  if (dependencies.length === 0) {
    return 'No dependencies';
  }

  const incompleteDeps = dependencies.filter(dep => dep.status !== 'done');
  
  if (incompleteDeps.length === 0) {
    return `All ${dependencies.length} dependencies completed`;
  }

  if (incompleteDeps.length === 1) {
    return `Waiting for: ${incompleteDeps[0].title}`;
  }

  return `Waiting for ${incompleteDeps.length} of ${dependencies.length} dependencies`;
}

/**
 * Auto-update task status based on dependencies
 */
export function shouldAutoUnblock(task: Task, allTasks: Task[]): boolean {
  // Only auto-unblock tasks that are explicitly on-hold
  if (task.status !== 'on-hold') {
    return false;
  }

  // Check if all dependencies are completed
  return !isTaskBlocked(task, allTasks);
}

/**
 * Find the next logical task to work on based on dependencies
 */
export function getNextRecommendedTask(tasks: Task[]): Task | null {
  const availableTasks = getAvailableTasks(tasks)
    .filter(task => task.status === 'todo' || task.status === 'in-progress');

  if (availableTasks.length === 0) {
    return null;
  }

  // Prioritize by:
  // 1. Tasks with high priority
  // 2. Tasks with upcoming due dates
  // 3. Tasks that unblock the most other tasks
  const scoredTasks = availableTasks.map(task => {
    let score = 0;

    // Priority score
    if (task.priority === 'high') score += 3;
    else if (task.priority === 'medium') score += 2;
    else score += 1;

    // Due date score
    if (task.dueDate) {
      const daysUntilDue = Math.ceil(
        (new Date(task.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
      );
      if (daysUntilDue <= 1) score += 5;
      else if (daysUntilDue <= 3) score += 3;
      else if (daysUntilDue <= 7) score += 2;
    }

    // Blocking score (how many tasks depend on this one)
    const dependentCount = getTaskDependents(task.id, tasks).length;
    score += dependentCount * 2;

    return { task, score };
  });

  scoredTasks.sort((a, b) => b.score - a.score);
  return scoredTasks[0]?.task || null;
}
