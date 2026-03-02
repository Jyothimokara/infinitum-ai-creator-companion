
import React, { useState } from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { Plus, MoreHorizontal } from 'lucide-react';
import ContentCard from './ContentCard';
import QuickAddCard from './QuickAddCard';
import { ContentPiece, ContentStage } from '../../types';

interface KanbanColumnProps {
  stage: { id: ContentStage; label: string; color: string };
  cards: ContentPiece[];
  onAddCard: (piece: Partial<ContentPiece>) => void;
  onDeleteCard: (id: string) => void;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({ stage, cards, onAddCard, onDeleteCard }) => {
  const [isAdding, setIsAdding] = useState(false);

  return (
    <div className="w-[300px] flex-shrink-0 flex flex-col bg-gray-900/30 backdrop-blur-sm rounded-2xl border border-gray-800/40 overflow-hidden max-h-[calc(100vh-280px)]">
      {/* Column Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800/30 bg-gray-900/40">
        <div className="flex items-center gap-3">
          <div 
            className="w-3 h-3 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.3)]"
            style={{ backgroundColor: stage.color, boxShadow: `0 0 12px ${stage.color}44` }}
          />
          <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider">{stage.label}</h3>
          <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[10px] font-bold bg-gray-800/50 text-gray-500 rounded-full">
            {cards.length}
          </span>
        </div>
        <button className="text-gray-500 hover:text-gray-300 p-1 rounded-md transition-colors hover:bg-gray-800/50">
          <MoreHorizontal size={16} />
        </button>
      </div>

      {/* Cards Area */}
      <Droppable droppableId={stage.id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 overflow-y-auto overflow-x-hidden p-3 space-y-3 custom-scrollbar transition-colors duration-200 ${
              snapshot.isDraggingOver ? 'bg-cyan-500/5' : ''
            }`}
          >
            {cards.map((card, index) => (
              <ContentCard
                key={card.id}
                card={card}
                index={index}
                onDelete={() => onDeleteCard(card.id)}
              />
            ))}
            {provided.placeholder}
            
            {cards.length === 0 && !isAdding && (
              <div className="py-12 flex flex-col items-center justify-center opacity-20 group">
                <div className="w-12 h-12 rounded-full border-2 border-dashed border-gray-500 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <Plus size={20} className="text-gray-500" />
                </div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">No Content</p>
              </div>
            )}
          </div>
        )}
      </Droppable>

      {/* Footer / Add Card */}
      <div className="p-3 bg-gray-900/20 border-t border-gray-800/20">
        {isAdding ? (
          <QuickAddCard 
            onCancel={() => setIsAdding(false)} 
            onSubmit={(title) => {
              onAddCard({ title, stage: stage.id });
              setIsAdding(false);
            }} 
          />
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-500 hover:text-gray-200 hover:bg-gray-800/40 rounded-xl transition-all group"
          >
            <Plus size={16} className="text-gray-600 group-hover:text-cyan-400" />
            <span>Add a card</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default KanbanColumn;
