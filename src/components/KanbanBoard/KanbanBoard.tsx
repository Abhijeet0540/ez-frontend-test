import React, { useState, useCallback } from 'react';
import {
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import type { KanbanColumn, KanbanCard } from '../../types/kanban';
import { initialKanbanData } from '../../data/kanbanData';
import KanbanColumnComponent from './KanbanColumn';
import './KanbanBoard.css';

const generateId = () => `card-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

const KanbanBoard: React.FC = () => {
  const [columns, setColumns] = useState<KanbanColumn[]>(() => {
    try {
      const saved = localStorage.getItem('kanban_data');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to parse kanban data from localStorage', e);
    }
    return initialKanbanData;
  });

  React.useEffect(() => {
    localStorage.setItem('kanban_data', JSON.stringify(columns));
  }, [columns]);

  const [activeCard, setActiveCard] = useState<KanbanCard | null>(null);
  const [activeColumnId, setActiveColumnId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  // ── Add card ──────────────────────────────────────────────────────────────
  const handleAddCard = useCallback((columnId: string, title: string) => {
    const newCard: KanbanCard = { id: generateId(), title };
    setColumns(prev =>
      prev.map(col =>
        col.id === columnId ? { ...col, cards: [...col.cards, newCard] } : col
      )
    );
  }, []);

  // ── Delete card ───────────────────────────────────────────────────────────
  const handleDeleteCard = useCallback((cardId: string, columnId: string) => {
    setColumns(prev =>
      prev.map(col =>
        col.id === columnId
          ? { ...col, cards: col.cards.filter(c => c.id !== cardId) }
          : col
      )
    );
  }, []);

  // ── Update card title ─────────────────────────────────────────────────────
  const handleUpdateCard = useCallback((cardId: string, columnId: string, title: string) => {
    setColumns(prev =>
      prev.map(col =>
        col.id === columnId
          ? { ...col, cards: col.cards.map(c => c.id === cardId ? { ...c, title } : c) }
          : col
      )
    );
  }, []);

  // ── DnD: drag start ───────────────────────────────────────────────────────
  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as { card: KanbanCard; columnId: string } | undefined;
    if (data?.card) {
      setActiveCard(data.card);
      setActiveColumnId(data.columnId);
    }
  };

  // ── DnD: drag over (live cross-column movement) ───────────────────────────
  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || !activeCard || !activeColumnId) return;

    const overId = String(over.id);
    const activeId = String(active.id);

    // Find which column "over" belongs to
    let overColumnId: string | null = null;

    // over could be a column or a card
    const overColumn = columns.find(c => c.id === overId);
    if (overColumn) {
      overColumnId = overColumn.id;
    } else {
      for (const col of columns) {
        if (col.cards.some(c => c.id === overId)) {
          overColumnId = col.id;
          break;
        }
      }
    }

    if (!overColumnId || overColumnId === activeColumnId) return;

    setColumns(prev => {
      const srcCol = prev.find(c => c.id === activeColumnId)!;
      const dstCol = prev.find(c => c.id === overColumnId!)!;
      const movingCard = srcCol.cards.find(c => c.id === activeId)!;
      if (!movingCard) return prev;

      const overCardIndex = dstCol.cards.findIndex(c => c.id === overId);
      const insertAt = overCardIndex >= 0 ? overCardIndex : dstCol.cards.length;

      return prev.map(col => {
        if (col.id === activeColumnId) {
          return { ...col, cards: col.cards.filter(c => c.id !== activeId) };
        }
        if (col.id === overColumnId) {
          const newCards = [...col.cards];
          newCards.splice(insertAt, 0, movingCard);
          return { ...col, cards: newCards };
        }
        return col;
      });
    });

    setActiveColumnId(overColumnId);
  };

  // ── DnD: drag end (reorder within column) ────────────────────────────────
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCard(null);
    setActiveColumnId(null);

    if (!over || active.id === over.id) return;

    const overId = String(over.id);
    const activeId = String(active.id);

    setColumns(prev => {
      for (const col of prev) {
        const oldIndex = col.cards.findIndex(c => c.id === activeId);
        const newIndex = col.cards.findIndex(c => c.id === overId);
        if (oldIndex !== -1 && newIndex !== -1) {
          return prev.map(c =>
            c.id === col.id ? { ...c, cards: arrayMove(c.cards, oldIndex, newIndex) } : c
          );
        }
      }
      return prev;
    });
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="kanban-board">
        {columns.map(col => (
          <KanbanColumnComponent
            key={col.id}
            column={col}
            onAddCard={handleAddCard}
            onDeleteCard={handleDeleteCard}
            onUpdateCard={handleUpdateCard}
          />
        ))}
      </div>

      {/* Drag overlay — ghost card while dragging */}
      <DragOverlay>
        {activeCard && (
          <div
            className="kanban-card kanban-card-ghost"
            style={{ cursor: 'grabbing', boxShadow: '0 12px 32px rgba(0,0,0,0.5)' }}
          >
            <div className="kanban-card-content">
              <p className="kanban-card-title">{activeCard.title}</p>
            </div>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
};

export default KanbanBoard;
