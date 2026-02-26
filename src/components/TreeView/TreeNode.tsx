import React, { useState, useRef, useCallback } from 'react';
import { useSortable, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { TreeNode as TreeNodeType } from '../../types/tree';

interface TreeNodeProps {
  node: TreeNodeType;
  depth: number;
  onUpdate: (id: string, updated: Partial<TreeNodeType>) => void;
  onDelete: (id: string) => void;
  onAddChild: (parentId: string, name: string) => void;
  onLoadChildren: (parentId: string) => Promise<void>;
  isOverId?: string | null;
  setOverId?: (id: string | null) => void;
}

const getIcon = (node: TreeNodeType, expanded: boolean) => {
  if (node.hasChildren || (node.children && node.children.length > 0)) {
    return expanded ? '📂' : '📁';
  }
  const ext = node.name.split('.').pop();
  const extMap: Record<string, string> = {
    ts: '📘', tsx: '⚛️', css: '🎨', json: '📋', md: '📄',
  };
  return extMap[ext ?? ''] ?? '📄';
};

const TreeNodeComponent: React.FC<TreeNodeProps> = ({
  node, depth, onUpdate, onDelete, onAddChild, onLoadChildren
}) => {
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(node.name);
  const [adding, setAdding] = useState(false);
  const [addValue, setAddValue] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const editRef = useRef<HTMLInputElement>(null);
  const addRef = useRef<HTMLInputElement>(null);

  const {
    attributes, listeners, setNodeRef, transform, transition, isDragging,
  } = useSortable({ id: node.id, data: { node } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const handleExpand = useCallback(async () => {
    const isLeaf = !node.hasChildren && (!node.children || node.children.length === 0);
    if (isLeaf) return;

    const newExpanded = !expanded;
    setExpanded(newExpanded);

    if (newExpanded && !node.isLoaded) {
      setLoading(true);
      await onLoadChildren(node.id);
      setLoading(false);
    }
  }, [expanded, node, onLoadChildren]);

  const handleEditSubmit = () => {
    if (editValue.trim()) {
      onUpdate(node.id, { name: editValue.trim() });
    }
    setEditing(false);
  };

  const handleAddSubmit = () => {
    if (addValue.trim()) {
      onAddChild(node.id, addValue.trim());
      if (!expanded) {
        setExpanded(true);
      }
    }
    setAddValue('');
    setAdding(false);
  };

  const handleDelete = () => {
    if (window.confirm(`Delete "${node.name}" and all its children?`)) {
      onDelete(node.id);
    }
  };

  const isExpandable = node.hasChildren || (node.children && node.children.length > 0);

  // Drag-over for reparenting
  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragOver(true); };
  const handleDragLeave = () => setIsDragOver(false);

  return (
    <div
      className="tree-node"
      ref={setNodeRef}
      style={style}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={() => setIsDragOver(false)}
    >
      <div className={`tree-node-row ${isDragOver ? 'dragging-over' : ''}`}>
        {/* Drag handle */}
        <div className="drag-handle" {...attributes} {...listeners} title="Drag to reorder">
          <span /><span /><span />
        </div>

        {/* Expand toggle */}
        {isExpandable ? (
          <span
            className={`tree-toggle ${expanded ? 'expanded' : 'collapsed'}`}
            onClick={handleExpand}
          >▼</span>
        ) : (
          <span className="tree-toggle-placeholder" />
        )}

        {/* Folder/file icon */}
        <span className="tree-icon" onClick={handleExpand}>{getIcon(node, expanded)}</span>

        {/* Name or edit input */}
        {editing ? (
          <input
            ref={editRef}
            className="tree-name-input"
            value={editValue}
            autoFocus
            onChange={e => setEditValue(e.target.value)}
            onBlur={handleEditSubmit}
            onKeyDown={e => {
              if (e.key === 'Enter') handleEditSubmit();
              if (e.key === 'Escape') { setEditing(false); setEditValue(node.name); }
            }}
          />
        ) : (
          <span
            className="tree-name"
            title="Double-click to edit"
            onDoubleClick={() => { setEditing(true); setEditValue(node.name); }}
            onClick={handleExpand}
          >{node.name}</span>
        )}

        {/* Action buttons */}
        <div className="tree-actions">
          <button
            className="tree-action-btn"
            title="Edit name"
            onClick={() => { setEditing(true); setEditValue(node.name); }}
          >✏️</button>
          <button
            className="tree-action-btn"
            title="Add child"
            onClick={() => setAdding(true)}
          >➕</button>
          <button
            className="tree-action-btn danger"
            title="Delete node"
            onClick={handleDelete}
          >🗑️</button>
        </div>
      </div>

      {/* Expanded children */}
      {expanded && (
        <div className="tree-children">
          {loading && (
            <div className="tree-spinner">
              <div className="spinner-dot" />
              <span>Loading...</span>
            </div>
          )}

          {!loading && (
            <SortableContext 
              items={node.children ? node.children.map(c => c.id) : []} 
              strategy={verticalListSortingStrategy}
            >
              <div style={{ minHeight: 4 }}>
                {node.children?.map(child => (
                  <TreeNodeComponent
                    key={child.id}
                    node={child}
                    depth={depth + 1}
                    onUpdate={onUpdate}
                    onDelete={onDelete}
                    onAddChild={onAddChild}
                    onLoadChildren={onLoadChildren}
                  />
                ))}
              </div>
            </SortableContext>
          )}

          {/* Inline add-child input */}
          {adding && (
            <div className="tree-add-input-row">
              <input
                ref={addRef}
                className="tree-add-input"
                placeholder="New node name..."
                value={addValue}
                autoFocus
                onChange={e => setAddValue(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleAddSubmit();
                  if (e.key === 'Escape') { setAdding(false); setAddValue(''); }
                }}
              />
              <button className="tree-add-confirm" onClick={handleAddSubmit}>Add</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TreeNodeComponent;
