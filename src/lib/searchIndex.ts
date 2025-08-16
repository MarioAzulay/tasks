import type { Task } from '../types';

export interface SearchIndexEntry {
  taskId: string;
  titleTokens: string[];
  descriptionTokens: string[];
  tagTokens: string[];
  combinedText: string;
}

export class SearchIndex {
  private index: Map<string, SearchIndexEntry> = new Map();
  private tokenIndex: Map<string, Set<string>> = new Map(); // token -> taskIds

  // Tokenize text for search
  private tokenize(text: string): string[] {
    if (!text) return [];
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ') // Replace punctuation with spaces
      .split(/\s+/)
      .filter(token => token.length > 1) // Filter out single characters
      .map(token => token.trim());
  }

  // Add or update a task in the index
  indexTask(task: Task): void {
    const titleTokens = this.tokenize(task.title);
    const descriptionTokens = this.tokenize(task.description);
    const tagTokens = task.tags?.flatMap(tag => this.tokenize(tag)) || [];
    const combinedText = [task.title, task.description, ...(task.tags || [])].join(' ').toLowerCase();

    const entry: SearchIndexEntry = {
      taskId: task.id,
      titleTokens,
      descriptionTokens,
      tagTokens,
      combinedText,
    };

    // Remove old entry if exists
    if (this.index.has(task.id)) {
      this.removeFromTokenIndex(task.id);
    }

    // Add to main index
    this.index.set(task.id, entry);

    // Add to token index
    const allTokens = [...titleTokens, ...descriptionTokens, ...tagTokens];
    allTokens.forEach(token => {
      if (!this.tokenIndex.has(token)) {
        this.tokenIndex.set(token, new Set());
      }
      this.tokenIndex.get(token)!.add(task.id);
    });
  }

  // Remove a task from the index
  removeTask(taskId: string): void {
    if (this.index.has(taskId)) {
      this.removeFromTokenIndex(taskId);
      this.index.delete(taskId);
    }
  }

  // Remove task from token index
  private removeFromTokenIndex(taskId: string): void {
    const entry = this.index.get(taskId);
    if (!entry) return;

    const allTokens = [...entry.titleTokens, ...entry.descriptionTokens, ...entry.tagTokens];
    allTokens.forEach(token => {
      const taskSet = this.tokenIndex.get(token);
      if (taskSet) {
        taskSet.delete(taskId);
        if (taskSet.size === 0) {
          this.tokenIndex.delete(token);
        }
      }
    });
  }

  // Search tasks using the index
  search(query: string): { taskId: string; score: number }[] {
    if (!query.trim()) return [];

    const searchTerms = this.tokenize(query);
    if (searchTerms.length === 0) return [];

    const candidates = new Map<string, number>(); // taskId -> score

    searchTerms.forEach(term => {
      // Exact token match
      const exactMatches = this.tokenIndex.get(term);
      if (exactMatches) {
        exactMatches.forEach(taskId => {
          const entry = this.index.get(taskId);
          if (!entry) return;

          let termScore = 0;
          
          // Title token match (highest weight)
          if (entry.titleTokens.includes(term)) {
            termScore += entry.titleTokens[0] === term ? 10 : 5;
          }
          
          // Tag exact match
          if (entry.tagTokens.includes(term)) {
            termScore += 4;
          }
          
          // Description token match
          if (entry.descriptionTokens.includes(term)) {
            termScore += 2;
          }

          candidates.set(taskId, (candidates.get(taskId) || 0) + termScore);
        });
      }

      // Partial matches for fuzzy search
      this.tokenIndex.forEach((taskIds, token) => {
        if (token.includes(term) && token !== term) {
          taskIds.forEach(taskId => {
            candidates.set(taskId, (candidates.get(taskId) || 0) + 1);
          });
        }
      });
    });

    // Convert to array and sort by score
    return Array.from(candidates.entries())
      .map(([taskId, score]) => ({ taskId, score }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score);
  }

  // Rebuild entire index
  rebuildIndex(tasks: Task[]): void {
    this.index.clear();
    this.tokenIndex.clear();
    
    tasks.forEach(task => this.indexTask(task));
  }

  // Get index statistics
  getStats(): { totalTasks: number; totalTokens: number; averageTokensPerTask: number } {
    const totalTasks = this.index.size;
    const totalTokens = this.tokenIndex.size;
    const averageTokensPerTask = totalTasks > 0 ? totalTokens / totalTasks : 0;

    return { totalTasks, totalTokens, averageTokensPerTask };
  }

  // Clear the entire index
  clear(): void {
    this.index.clear();
    this.tokenIndex.clear();
  }
}

// Global search index instance
export const globalSearchIndex = new SearchIndex();
