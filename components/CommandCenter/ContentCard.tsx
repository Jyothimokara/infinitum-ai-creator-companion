
import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { 
  Calendar, 
  Clock, 
  AlertCircle, 
  Trash2, 
  Edit3 
} from 'lucide-react';
import { format, isPast, parseISO } from 'date-fns';
import { ContentPiece, Platform } from '../../types';

interface ContentCardProps {
  card: ContentPiece;
  index: number;
  onDelete: () => void;
}

const PLATFORM_COLORS: Record<Platform, string> = {
  YouTube: '#ef4444',
  Instagram: '#ec4899',
  TikTok: '#06b6d4',
  Twitter: '#3b82f6',
  LinkedIn: '#0ea5e9',
  Newsletter: '#8b5cf6',
  Skool: '#f59e0b'
};

const ContentCard: React.FC<ContentCardProps> = ({ card, index, onDelete }) => {
  const isOverdue = card.due_date && isPast(parseISO(card.due_date));
  
  return (
    <Draggable draggableId={card.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`group relative p-4 bg-gray-900/60 backdrop-blur-md rounded-xl border border-gray-800/40 transition-all duration-200 ${
            snapshot.isDragging 
              ? 'rotate-2 scale-105 shadow-2xl shadow-cyan-500/20 opacity-90 border-cyan-500/40' 
              : 'hover:bg-gray-900/90 hover:border-gray-700/60 hover:shadow-lg hover:translate-y-[-1px]'
          }`}
        >
          {/* Quick Actions (Hover Only) */}
          <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button className="p-1.5 text-gray-500 hover:text-cyan-400 hover:bg-cyan-500/10 rounded-md transition-colors">
              <Edit3 size={12} />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
              className="p-1.5 text-gray-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-md transition-colors"
            >
              <Trash2 size={12} />
            </button>
          </div>

          {/* Platform indicators as colored dots */}
          <div className="flex items-center gap-1.5 mb-3">
            {card.platforms?.slice(0, 4).map((platform, idx) => (
              <div
                key={idx}
                className="w-2.5 h-1.5 rounded-full"
                style={{ backgroundColor: PLATFORM_COLORS[platform] || '#6b7280' }}
                title={platform}
              />
            ))}
            {card.platforms && card.platforms.length > 4 && (
              <span className="text-[8px] text-gray-500 font-bold">+{card.platforms.length - 4}</span>
            )}
            
            {/* Priority indicator */}
            {card.priority === 'High' && (
              <div className="ml-auto flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                <span className="text-[8px] font-bold text-rose-500 uppercase tracking-tighter">High</span>
              </div>
            )}
          </div>
          
          {/* Card Title */}
          <h4 className="text-[13px] font-semibold text-gray-100 leading-snug mb-1.5 line-clamp-2">
            {card.title}
          </h4>
          
          {/* Card Description Preview */}
          {card.description && (
            <p className="text-[11px] text-gray-500 leading-relaxed line-clamp-2 mb-3">
              {card.description}
            </p>
          )}
          
          {/* Footer Badges */}
          <div className="flex items-center gap-2 flex-wrap mt-auto">
            {card.due_date && (
              <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-medium transition-colors ${
                isOverdue 
                  ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' 
                  : 'bg-gray-800/40 text-gray-400 border border-gray-800/30'
              }`}>
                <Calendar size={10} />
                <span>{format(parseISO(card.due_date), 'MMM d')}</span>
              </div>
            )}
            
            {card.priority === 'High' && (
              <div className="px-2 py-1 bg-rose-500/10 rounded-md text-rose-400">
                <AlertCircle size={10} />
              </div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
};

export default ContentCard;
