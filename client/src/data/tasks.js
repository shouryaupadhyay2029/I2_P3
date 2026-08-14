export const initialTasks = [
  {
    id: 't1',
    title: 'Design Landing Page Layout',
    description: 'Create high-fidelity designs for the new homepage focusing on typography, whitespace, and product illustrations.',
    projectId: 'p1',
    assigneeId: 'u3',
    priority: 'High',
    dueDate: '2026-08-18',
    status: 'In Progress',
    tags: ['Design', 'Figma'],
    comments: [
      { id: 'c1', userId: 'u1', text: 'Looking forward to seeing the typography options.', timestamp: '2026-08-11T10:00:00.000Z' }
    ],
    subtasks: [
      { id: 's1', title: 'Typography exploration', completed: true },
      { id: 's2', title: 'Hero section layout', completed: false },
      { id: 's3', title: 'Responsive grid definitions', completed: false }
    ]
  },
  {
    id: 't2',
    title: 'Build Authentication UI UI',
    description: 'Implement visually complete Login and Register pages. Validate input parameters on the client side.',
    projectId: 'p1',
    assigneeId: 'u1',
    priority: 'Medium',
    dueDate: '2026-08-20',
    status: 'Todo',
    tags: ['Frontend', 'Vite'],
    comments: [],
    subtasks: [
      { id: 's4', title: 'Input validation triggers', completed: false },
      { id: 's5', title: 'Responsive view check', completed: false }
    ]
  },
  {
    id: 't3',
    title: 'Set up Express Health Routes',
    description: 'Establish standard endpoints for API operational status check and Cors rules validation.',
    projectId: 'p1',
    assigneeId: 'u2',
    priority: 'Low',
    dueDate: '2026-08-14',
    status: 'Completed',
    tags: ['Backend', 'Express'],
    comments: [],
    subtasks: []
  },
  {
    id: 't4',
    title: 'Mobile App Layout Architecture',
    description: 'Map out the React Native navigation stacks and structural layouts for mobile devices.',
    projectId: 'p2',
    assigneeId: 'u2',
    priority: 'High',
    dueDate: '2026-09-10',
    status: 'Todo',
    tags: ['Mobile', 'Navigation'],
    comments: [],
    subtasks: []
  },
  {
    id: 't5',
    title: 'Draft Marketing Press Release',
    description: 'Outline the key features, value proposition, and launch details for media outreach.',
    projectId: 'p3',
    assigneeId: 'u1',
    priority: 'Medium',
    dueDate: '2026-08-22',
    status: 'In Progress',
    tags: ['Marketing', 'Copywriting'],
    comments: [],
    subtasks: []
  }
];
