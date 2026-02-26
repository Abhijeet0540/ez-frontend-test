import type { TreeNode } from '../types/tree';

// Simulated async child fetch — returns children after a delay
export const fetchChildren = (nodeId: string): Promise<TreeNode[]> => {
  const childMap: Record<string, TreeNode[]> = {
    'node-1': [
      { id: 'node-1-1', name: 'Components', hasChildren: true, isLoaded: false },
      { id: 'node-1-2', name: 'Hooks', hasChildren: true, isLoaded: false },
      { id: 'node-1-3', name: 'Utils', hasChildren: false, isLoaded: true, children: [] },
    ],
    'node-2': [
      { id: 'node-2-1', name: 'index.css', hasChildren: false, isLoaded: true, children: [] },
      { id: 'node-2-2', name: 'variables.css', hasChildren: false, isLoaded: true, children: [] },
    ],
    'node-3': [
      { id: 'node-3-1', name: 'vite.config.ts', hasChildren: false, isLoaded: true, children: [] },
      { id: 'node-3-2', name: 'tsconfig.json', hasChildren: false, isLoaded: true, children: [] },
      { id: 'node-3-3', name: 'package.json', hasChildren: false, isLoaded: true, children: [] },
    ],
    'node-1-1': [
      { id: 'node-1-1-1', name: 'TreeView', hasChildren: false, isLoaded: true, children: [] },
      { id: 'node-1-1-2', name: 'KanbanBoard', hasChildren: false, isLoaded: true, children: [] },
      { id: 'node-1-1-3', name: 'Button', hasChildren: false, isLoaded: true, children: [] },
    ],
    'node-1-2': [
      { id: 'node-1-2-1', name: 'useTree.ts', hasChildren: false, isLoaded: true, children: [] },
      { id: 'node-1-2-2', name: 'useKanban.ts', hasChildren: false, isLoaded: true, children: [] },
    ],
  };

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(childMap[nodeId] ?? []);
    }, 800);
  });
};

export const initialTreeData: TreeNode[] = [
  { id: 'node-1', name: 'src', hasChildren: true, isLoaded: false },
  { id: 'node-2', name: 'styles', hasChildren: true, isLoaded: false },
  { id: 'node-3', name: 'config', hasChildren: true, isLoaded: false },
];
