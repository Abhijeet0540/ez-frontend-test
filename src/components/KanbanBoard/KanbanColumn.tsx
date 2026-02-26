import React, { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { KanbanColumn } from '../../types/kanban';
import KanbanCardComponent from './KanbanCard';

interface KanbanColumnProps {
  column: KanbanColumn;
  onAddCard: (columnId: string, title: string) => void;
  onDeleteCard: (cardId: string, columnId: string) => void;
  onUpdateCard: (cardId: string, columnId: string, title: string) => void;
}

const columnColors: Record<string, string> = {
  'col-todo': '#f59e0b',
  'col-inprogress': '#6366f1',
  'col-done': '#10b981',
};

const KanbanColumnComponent: React.FC<KanbanColumnProps> = ({
  column, onAddCard, onDeleteCard, onUpdateCard,
}) => {
  const [adding, setAdding] = useState(false);
  const [addValue, setAddValue] = useState('');

  const { setNodeRef, isOver } = useDroppable({ id: column.id, data: { type: 'column', columnId: column.id } });

  const cardIds = column.cards.map(c => c.id);
  const accentColor = columnColors[column.id] ?? '#6366f1';

  const handleAddSubmit = () => {
    const trimmed = addValue.trim();
    if (trimmed) {
      onAddCard(column.id, trimmed);
    }
    setAddValue('');
    setAdding(false);
  };

  return (
    <div className={`kanban-column ${isOver ? 'drag-over' : ''}`}>
      {/* Column header */}
      <div className="kanban-column-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: accentColor,
            display: 'inline-block',
            flexShrink: 0,
          }} />
          <span className="kanban-column-title">{column.title}</span>
        </div>
        <span className="kanban-column-badge">{column.cards.length}</span>
      </div>

      {/* Cards drop zone */}
      <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
        <div className="kanban-cards" ref={setNodeRef}>
          {column.cards.map(card => (
            <KanbanCardComponent
              key={card.id}
              card={card}
              columnId={column.id}
              onDelete={onDeleteCard}
              onUpdate={onUpdateCard}
            />
          ))}
        </div>
      </SortableContext>

      {/* Add card area */}
      <div className="kanban-add-area">
        {adding ? (
          <div className="kanban-add-input-wrap">
            <textarea
              className="kanban-add-input"
              placeholder="Enter card title..."
              value={addValue}
              autoFocus
              rows={2}
              onChange={e => setAddValue(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAddSubmit(); }
                if (e.key === 'Escape') { setAdding(false); setAddValue(''); }
              }}
            />
            <div className="kanban-add-actions">
              <button className="kanban-add-confirm" onClick={handleAddSubmit}>Add Card</button>
              <button className="kanban-add-cancel" onClick={() => { setAdding(false); setAddValue(''); }}>Cancel</button>
            </div>
          </div>
        ) : (
          <button className="kanban-add-btn" onClick={() => setAdding(true)}>
            <span style={{ fontSize: 16, lineHeight: 1 }}>+</span>
            Add a card
          </button>
        )}
      </div>
    </div>
  );
};

export default KanbanColumnComponent;
