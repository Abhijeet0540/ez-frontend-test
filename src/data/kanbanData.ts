import type { KanbanColumn } from '../types/kanban';

export const initialKanbanData: KanbanColumn[] = [
  {
    id: 'col-todo',
    title: 'Todo',
    cards: [
      { id: 'card-1', title: 'Design system tokens & color palette' },
      { id: 'card-2', title: 'Set up project structure & routing' },
      { id: 'card-3', title: 'Write unit tests for utilities' },
    ],
  },
  {
    id: 'col-inprogress',
    title: 'In Progress',
    cards: [
      { id: 'card-4', title: 'Build TreeView component with DnD' },
      { id: 'card-5', title: 'Implement lazy loading for tree nodes' },
    ],
  },
  {
    id: 'col-done',
    title: 'Done',
    cards: [
      { id: 'card-6', title: 'Project scaffold with Vite + React + TS' },
    ],
  },
];
