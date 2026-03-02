
import React, { useState, useEffect } from 'react';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { ContentPiece, ContentStage } from '../../types';
import KanbanColumn from './KanbanColumn';

interface KanbanBoardProps {
  pieces: ContentPiece[];
  onUpdate: (pieces: ContentPiece[]) => void;
  onMoveCard: (id: string, from: ContentStage, to: ContentStage, pos: number) => Promise<void>;
  onDeleteCard: (id: string) => Promise<void>;
  onAddCard: (piece: Partial<ContentPiece>) => Promise<any>;
}

const STAGES: Array<{ id: ContentStage; label: string; color: string }> = [
  { id: 'idea', label: 'Ideas', color: '#8b5cf6' },
  { id: 'outline', label: 'Outline', color: '#3b82f6' },
  { id: 'writing', label: 'Writing', color: '#06b6d4' },
  { id: 'design', label: 'Design', color: '#10b981' },
  { id: 'film', label: 'Film', color: '#f43f5e' },
  { id: 'edit', label: 'Edit', color: '#f59e0b' },
  { id: 'publish', label: 'Publish', color: '#6366f1' },
];

const KanbanBoard: React.FC<KanbanBoardProps> = ({ pieces, onMoveCard, onDeleteCard, onAddCard }) => {
  const [columns, setColumns] = useState<Record<ContentStage, ContentPiece[]>>({} as any);

  useEffect(() => {
    const grouped = STAGES.reduce((acc, stage) => {
      acc[stage.id] = pieces
        .filter(p => p.stage === stage.id)
        .sort((a, b) => a.position - b.position);
      return acc;
    }, {} as Record<ContentStage, ContentPiece[]>);
    setColumns(grouped);
  }, [pieces]);

  const handleDragEnd = async (result: DropResult) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    await onMoveCard(
      draggableId,
      source.droppableId as ContentStage,
      destination.droppableId as ContentStage,
      destination.index
    );
  };

  return (
    <div className="w-full flex justify-start h-full">
      <div className="max-w-[1340px] w-full h-full overflow-x-auto overflow-y-hidden pb-4 custom-scrollbar">
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="inline-flex gap-6 p-2 min-h-full">
            {STAGES.map((stage) => (
              <KanbanColumn
                key={stage.id}
                stage={stage}
                cards={columns[stage.id] || []}
                onAddCard={(p) => onAddCard({ ...p, stage: stage.id })}
                onDeleteCard={onDeleteCard}
              />
            ))}
          </div>
        </DragDropContext>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          height: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(3, 7, 18, 0.5);
          border-radius: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(31, 41, 55, 0.8);
          border-radius: 5px;
          border: 2px solid #030712;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(99, 102, 241, 0.4);
        }
      `}</style>
    </div>
  );
};

export default KanbanBoard;
