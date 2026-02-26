import React, { useState, useCallback } from 'react';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import type { TreeNode } from '../../types/tree';
import { initialTreeData, fetchChildren } from '../../data/treeData';
import TreeNodeComponent from './TreeNode';
import './TreeView.css';

// ── Helpers ────────────────────────────────────────────────────────────────

const generateId = () => `node-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

/** Deep-update a node anywhere in the tree */
const updateNode = (
  nodes: TreeNode[],
  id: string,
  updater: (n: TreeNode) => TreeNode,
): TreeNode[] =>
  nodes.map(n => {
    if (n.id === id) return updater(n);
    if (n.children) return { ...n, children: updateNode(n.children, id, updater) };
    return n;
  });

/** Delete a node by id */
const deleteNode = (nodes: TreeNode[], id: string): TreeNode[] =>
  nodes
    .filter(n => n.id !== id)
    .map(n => ({ ...n, children: n.children ? deleteNode(n.children, id) : n.children }));

/** Add a child node to a parent */
const addChildNode = (nodes: TreeNode[], parentId: string, child: TreeNode): TreeNode[] =>
  nodes.map(n => {
    if (n.id === parentId) {
      return { ...n, children: [...(n.children ?? []), child], hasChildren: true, isLoaded: true };
    }
    if (n.children) return { ...n, children: addChildNode(n.children, parentId, child) };
    return n;
  });

/** Reorder children within the same parent */
const reorderChildren = (
  nodes: TreeNode[],
  parentId: string | null,
  oldIndex: number,
  newIndex: number,
): TreeNode[] => {
  if (parentId === null) {
    return arrayMove(nodes, oldIndex, newIndex);
  }
  return nodes.map(n => {
    if (n.id === parentId && n.children) {
      return { ...n, children: arrayMove(n.children, oldIndex, newIndex) };
    }
    if (n.children) return { ...n, children: reorderChildren(n.children, parentId, oldIndex, newIndex) };
    return n;
  });
};

/** Find parent of a node */
const findParent = (nodes: TreeNode[], childId: string, parent: TreeNode | null = null): TreeNode | null => {
  for (const n of nodes) {
    if (n.id === childId) return parent;
    if (n.children) {
      const found = findParent(n.children, childId, n);
      if (found !== undefined) return found;
    }
  }
  return undefined as unknown as null;
};

// ── Component ──────────────────────────────────────────────────────────────

const TreeView: React.FC = () => {
  const [tree, setTree] = useState<TreeNode[]>(() => {
    try {
      const saved = localStorage.getItem('tree_data');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to parse tree data from localStorage', e);
    }
    return initialTreeData;
  });

  React.useEffect(() => {
    localStorage.setItem('tree_data', JSON.stringify(tree));
  }, [tree]);

  const [activeNode, setActiveNode] = useState<TreeNode | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  // Load children lazily
  const handleLoadChildren = useCallback(async (parentId: string) => {
    // Check if children might already be loaded from localStorage
    const savedTree = tree;
    let nodeHasLoadedChildren = false;
    const findNodeAndCheckChildren = (nodes: TreeNode[], targetId: string): void => {
      for (const n of nodes) {
        if (n.id === targetId) {
          if (n.children && n.children.length > 0) {
             nodeHasLoadedChildren = true;
          }
          return;
        }
        if (n.children) findNodeAndCheckChildren(n.children, targetId);
      }
    };
    findNodeAndCheckChildren(savedTree, parentId);

    if (nodeHasLoadedChildren) {
       // Just mark as loaded if it has children already restored from localStorage
       setTree(prev => updateNode(prev, parentId, n => ({ ...n, isLoaded: true })));
       return;
    }

    const children = await fetchChildren(parentId);
    setTree(prev =>
      updateNode(prev, parentId, n => ({ ...n, children, isLoaded: true }))
    );
  }, [tree]);

  const handleUpdate = useCallback((id: string, updated: Partial<TreeNode>) => {
    setTree(prev => updateNode(prev, id, n => ({ ...n, ...updated })));
  }, []);

  const handleDelete = useCallback((id: string) => {
    setTree(prev => deleteNode(prev, id));
  }, []);

  const handleAddChild = useCallback((parentId: string, name: string) => {
    const child: TreeNode = {
      id: generateId(),
      name,
      children: [],
      hasChildren: false,
      isLoaded: true,
    };
    setTree(prev => addChildNode(prev, parentId, child));
  }, []);

  // DnD
  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as { node: TreeNode } | undefined;
    setActiveNode(data?.node ?? null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveNode(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setTree(prev => {
      const activeParent = findParent(prev, String(active.id));
      const overParent = findParent(prev, String(over.id));

      const siblings = activeParent ? (activeParent.children ?? []) : prev;
      const oldIndex = siblings.findIndex(n => n.id === active.id);

      // Same Parent Reorder
      if (activeParent?.id === overParent?.id) {
        const newIndex = siblings.findIndex(n => n.id === over.id);
        if (oldIndex !== -1 && newIndex !== -1) {
          return reorderChildren(prev, activeParent?.id ?? null, oldIndex, newIndex);
        }
        return prev;
      }

      // Cross-Parent Move
      const activeNodeToMove = siblings[oldIndex];
      if (!activeNodeToMove) return prev;

      // Prevent dropping a parent into its own descendant
      let isDescendant = false;
      let currentCheck = overParent;
      while (currentCheck) {
        if (currentCheck.id === activeNodeToMove.id) {
          isDescendant = true;
          break;
        }
        currentCheck = findParent(prev, currentCheck.id);
      }
      if (isDescendant) return prev; // Cannot drop into descendant

      // 1. Remove from source
      let newTree = deleteNode(prev, activeNodeToMove.id);

      // 2. Add to destination
      // We are dropping `active` ONTO `over`.
      // If `over` is a folder, we might want to insert inside it, OR next to it.
      // For simplicity in this DndContext setup, we insert after `over` in `overParent`
      
      const insertAt = (parentId: string | null, targetId: string, nodeToInsert: TreeNode): TreeNode[] => {
        if (parentId === null) {
           const idx = newTree.findIndex(n => n.id === targetId);
           const copy = [...newTree];
           copy.splice(idx === -1 ? copy.length : idx + 1, 0, nodeToInsert);
           return copy;
        }
        return updateNode(newTree, parentId, p => {
          const childrenCopy = [...(p.children ?? [])];
          const idx = childrenCopy.findIndex(n => n.id === targetId);
          childrenCopy.splice(idx === -1 ? childrenCopy.length : idx + 1, 0, nodeToInsert);
          return { ...p, children: childrenCopy, hasChildren: true };
        });
      };

      return insertAt(overParent?.id ?? null, String(over.id), activeNodeToMove);
    });
  };

  const rootIds = tree.map(n => n.id);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={rootIds} strategy={verticalListSortingStrategy}>
        <div className="tree-view">
          {tree.map(node => (
            <TreeNodeComponent
              key={node.id}
              node={node}
              depth={0}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
              onAddChild={handleAddChild}
              onLoadChildren={handleLoadChildren}
            />
          ))}
        </div>
      </SortableContext>

      <DragOverlay>
        {activeNode && (
          <div style={{
            background: 'rgba(99,102,241,0.2)',
            border: '1px solid #6366f1',
            borderRadius: 6,
            padding: '5px 12px',
            color: '#a5b4fc',
            fontSize: 13,
            backdropFilter: 'blur(8px)',
          }}>
            {activeNode.name}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
};

export default TreeView;
