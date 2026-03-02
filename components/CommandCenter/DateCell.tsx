
import React, { useState } from 'react';
import { format } from 'date-fns';
import { Plus } from 'lucide-react';
import { ContentChip } from './ContentChip';
import { ContentPiece } from '../../types';

interface DateCellProps {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  contentItems: ContentPiece[];
}

export const DateCell: React.FC<DateCellProps> = ({ date, isCurrentMonth, isToday, contentItems }) => {
  const [isHovered, setIsHovered] = useState(false);
  const dateNumber = format(date, 'd');
  
  // Limit visible items
  const visibleItems = contentItems.slice(0, 3);
  const remainingCount = contentItems.length - visibleItems.length;
  
  return (
    <div
      className={`
        date-cell group flex flex-col p-3 relative bg-gray-900/40
        ${!isCurrentMonth ? 'other-month' : ''}
        ${isToday ? 'today' : ''}
      `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Date Cell Header */}
      <div className="flex items-start justify-between mb-3">
        <span className={`
          inline-flex items-center justify-center w-8 h-8 text-sm font-bold rounded-xl transition-all
          ${isToday 
            ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' 
            : isCurrentMonth ? 'text-gray-300' : 'text-gray-600'
          }
        `}>
          {dateNumber}
        </span>
        
        {/* Quick Add Button (shows on hover) */}
        {isHovered && isCurrentMonth && (
          <button className="w-8 h-8 flex items-center justify-center bg-gray-800/50 hover:bg-cyan-500/10 hover:text-cyan-400 rounded-xl transition-all border border-transparent hover:border-cyan-500/20 text-gray-500 shadow-sm animate-in fade-in duration-200">
            <Plus size={16} />
          </button>
        )}
      </div>
      
      {/* Date Cell Content (Chips) */}
      <div className="flex-1 flex flex-col gap-1.5 overflow-hidden">
        {visibleItems.map(item => (
          <ContentChip key={item.id} content={item} />
        ))}
        
        {/* Show more indicator */}
        {remainingCount > 0 && (
          <button className="w-full px-2 py-1.5 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-gray-300 bg-gray-800/20 hover:bg-gray-800/40 rounded-lg transition-colors text-center border border-transparent hover:border-gray-800">
            +{remainingCount} more
          </button>
        )}
      </div>
    </div>
  );
};
