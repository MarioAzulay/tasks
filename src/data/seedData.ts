import type { Folder, Task, Activity } from '../types';

export const seedFolders: Folder[] = [
  {
    id: 'work',
    name: 'Work',
    parentId: null,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'personal',
    name: 'Personal',
    parentId: null,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'projects',
    name: 'Projects',
    parentId: 'work',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'health',
    name: 'Health & Fitness',
    parentId: 'personal',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
];

export const seedTasks: Task[] = [
  {
    id: 'task-1',
    folderId: 'work',
    title: 'Complete quarterly report',
    description: 'Compile Q4 metrics and prepare presentation for stakeholders. Include revenue analysis, customer feedback, and growth projections.',
    status: 'in-progress',
    priority: 'high',
    dueDate: new Date(Date.now() + 86400000), // Tomorrow
    tags: ['urgent', 'quarterly', 'presentation'],
    estimatedHours: 8,
    dependsOn: ['task-7'], // Depends on data analysis
    createdAt: new Date(Date.now() - 172800000), // 2 days ago
    updatedAt: new Date(Date.now() - 86400000), // 1 day ago
  },
  {
    id: 'task-2',
    folderId: 'projects',
    title: 'Design new landing page',
    description: 'Create wireframes and mockups for the new product landing page. Focus on conversion optimization and mobile responsiveness.',
    status: 'todo',
    priority: 'medium',
    dueDate: new Date(Date.now() + 604800000), // 1 week from now
    tags: ['design', 'frontend', 'ux'],
    estimatedHours: 12,
    dependsOn: [],
    createdAt: new Date(Date.now() - 259200000), // 3 days ago
    updatedAt: new Date(Date.now() - 259200000),
  },
  {
    id: 'task-3',
    folderId: 'personal',
    title: 'Plan weekend trip',
    description: 'Research destinations, book accommodation, and create itinerary for the weekend getaway.',
    status: 'done',
    priority: 'low',
    dueDate: null,
    tags: ['travel', 'planning', 'personal'],
    estimatedHours: 3,
    dependsOn: [],
    createdAt: new Date(Date.now() - 432000000), // 5 days ago
    updatedAt: new Date(Date.now() - 172800000), // 2 days ago
  },
  {
    id: 'task-4',
    folderId: 'health',
    title: 'Morning workout routine',
    description: 'Complete 30-minute cardio and strength training session. Focus on consistency and gradual improvement.',
    status: 'todo',
    priority: 'medium',
    dueDate: new Date(), // Today
    tags: ['fitness', 'daily', 'health'],
    estimatedHours: 0.5,
    dependsOn: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'task-5',
    folderId: 'work',
    title: 'Team standup meeting',
    description: 'Daily sync with the development team. Discuss progress, blockers, and plan for the day.',
    status: 'done',
    priority: 'medium',
    dueDate: new Date(Date.now() - 86400000), // Yesterday (overdue example)
    tags: ['meeting', 'team', 'daily'],
    estimatedHours: 0.5,
    dependsOn: [],
    createdAt: new Date(Date.now() - 86400000),
    updatedAt: new Date(Date.now() - 3600000), // 1 hour ago
  },
  {
    id: 'task-6',
    folderId: 'projects',
    title: 'Implement user authentication',
    description: 'Set up secure login/signup flow with JWT tokens, password hashing, and email verification.',
    status: 'in-progress',
    priority: 'high',
    dueDate: new Date(Date.now() + 259200000), // 3 days from now
    tags: ['backend', 'security', 'authentication'],
    estimatedHours: 16,
    dependsOn: [],
    createdAt: new Date(Date.now() - 345600000), // 4 days ago
    updatedAt: new Date(Date.now() - 7200000), // 2 hours ago
  },
  {
    id: 'task-7',
    folderId: 'personal',
    title: 'Read "The Psychology of Money"',
    description: 'Finish reading the book and take notes on key concepts about personal finance and investing.',
    status: 'in-progress',
    priority: 'low',
    dueDate: new Date(Date.now() + 1209600000), // 2 weeks from now
    tags: ['reading', 'education', 'finance'],
    estimatedHours: 8,
    dependsOn: [],
    createdAt: new Date(Date.now() - 518400000), // 6 days ago
    updatedAt: new Date(Date.now() - 86400000),
  },
  {
    id: 'task-8',
    folderId: 'work',
    title: 'Code review for PR #234',
    description: 'Review the new feature implementation, check for security issues, and provide constructive feedback.',
    status: 'todo',
    priority: 'medium',
    dueDate: new Date(Date.now() - 3600000), // 1 hour ago (overdue)
    tags: ['code-review', 'backend', 'urgent'],
    estimatedHours: 1,
    dependsOn: [],
    createdAt: new Date(Date.now() - 7200000),
    updatedAt: new Date(Date.now() - 7200000),
  },
];

export const seedActivities: Activity[] = [
  {
    id: 'activity-1',
    taskId: 'task-1',
    type: 'status-change',
    content: 'Status changed from todo to in-progress',
    durationMinutes: null,
    createdAt: new Date(Date.now() - 86400000),
  },
  {
    id: 'activity-2',
    taskId: 'task-1',
    type: 'time-log',
    content: 'Worked on data collection and analysis',
    durationMinutes: 120,
    createdAt: new Date(Date.now() - 86400000),
  },
  {
    id: 'activity-3',
    taskId: 'task-3',
    type: 'status-change',
    content: 'Status changed from todo to done',
    durationMinutes: null,
    createdAt: new Date(Date.now() - 172800000),
  },
  {
    id: 'activity-4',
    taskId: 'task-5',
    type: 'status-change',
    content: 'Status changed from todo to done',
    durationMinutes: null,
    createdAt: new Date(Date.now() - 3600000),
  },
  {
    id: 'activity-5',
    taskId: 'task-6',
    type: 'comment',
    content: 'Started implementing JWT token validation',
    durationMinutes: null,
    createdAt: new Date(Date.now() - 7200000),
  },
  {
    id: 'activity-6',
    taskId: 'task-6',
    type: 'time-log',
    content: 'Worked on password hashing implementation',
    durationMinutes: 90,
    createdAt: new Date(Date.now() - 7200000),
  },
];
