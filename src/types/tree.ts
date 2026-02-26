export interface TreeNode {
  id: string;
  name: string;
  children?: TreeNode[];
  hasChildren?: boolean; // for lazy loading — indicates server has children
  isLoaded?: boolean; // whether children have been fetched
}
