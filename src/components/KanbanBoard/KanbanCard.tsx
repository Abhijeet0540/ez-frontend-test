import React, { useState, useRef } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { KanbanCard } from '../../types/kanban';

interface KanbanCardProps {
  card: KanbanCard;
  columnId: string;
  onDelete: (cardId: string, columnId: string) => void;
  onUpdate: (cardId: string, columnId: string, title: string) => void;
}

const KanbanCardComponent: React.FC<KanbanCardProps> = ({ card, columnId, onDelete, onUpdate }) => {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(card.title);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: 'card', card, columnId },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleEditSubmit = () => {
    const trimmed = editValue.trim();
    if (trimmed && trimmed !== card.title) {
      onUpdate(card.id, columnId, trimmed);
    } else {
      setEditValue(card.title);
    }
    setEditing(false);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`kanban-card ${isDragging ? 'is-dragging' : ''}`}
      {...attributes}
      {...listeners}
    >
      <div className="kanban-card-content">
        {editing ? (
          <textarea
            ref={textareaRef}
            className="kanban-card-title-input"
            value={editValue}
            autoFocus
            rows={2}
            onChange={e => setEditValue(e.target.value)}
            onBlur={handleEditSubmit}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleEditSubmit();
              }
              if (e.key === 'Escape') {
                setEditValue(card.title);
                setEditing(false);
              }
            }}
            onClick={e => e.stopPropagation()}
          />
        ) : (
          <p
            className="kanban-card-title"
            onDoubleClick={e => {
              e.stopPropagation();
              setEditing(true);
              setEditValue(card.title);
            }}
            title="Double-click to edit"
          >
            {card.title}
          </p>
        )}
      </div>

      <button
        className="kanban-card-delete"
        title="Delete card"
        onPointerDown={e => e.stopPropagation()}
        onClick={e => {
          e.stopPropagation();
          onDelete(card.id, columnId);
        }}
      >
        ✕
      </button>
    </div>
  );
};

export default KanbanCardComponent;
