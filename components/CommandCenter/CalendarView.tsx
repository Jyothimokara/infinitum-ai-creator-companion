
import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Search, 
  Filter
} from 'lucide-react';
import { 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval,
  format,
  isSameMonth,
  isToday,
  startOfWeek,
  endOfWeek,
  parseISO
} from 'date-fns';
import { CalendarGrid } from './CalendarGrid';
import { ContentPiece } from '../../types';

interface CalendarViewProps {
  pieces: ContentPiece[];
}

const CalendarView: React.FC<CalendarViewProps> = ({ pieces }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  
  const calendarDays = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd
  });
  
  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + (direction === 'next' ? 1 : -1));
      return newDate;
    });
  };
  
  const goToToday = () => {
    setCurrentDate(new Date());
  };
  
  const filteredPieces = useMemo(() => {
    return pieces.filter(p => 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [pieces, searchQuery]);

  // Group content by scheduled_date
  const contentByDate = useMemo(() => {
    return filteredPieces.reduce((acc, piece) => {
      if (piece.scheduled_date) {
        try {
          const dateKey = format(parseISO(piece.scheduled_date), 'yyyy-MM-dd');
          if (!acc[dateKey]) acc[dateKey] = [];
          acc[dateKey].push(piece);
        } catch (e) {
          console.error("Invalid date for piece", piece);
        }
      }
      return acc;
    }, {} as Record<string, ContentPiece[]>);
  }, [filteredPieces]);
  
  return (
    <div className="h-full flex flex-col glass rounded-3xl border border-gray-800/30 overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="flex-shrink-0 px-8 py-6 border-b border-gray-800/30">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          {/* Month Navigation */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 hover:bg-gray-800/50 rounded-lg transition-colors border border-transparent hover:border-gray-800"
            >
              <ChevronLeft size={20} className="text-gray-400" />
            </button>
            
            <h2 className="text-2xl font-bold text-white min-w-[200px] text-center tracking-tight">
              {format(currentDate, 'MMMM yyyy')}
            </h2>
            
            <button
              onClick={() => navigateMonth('next')}
              className="p-2 hover:bg-gray-800/50 rounded-lg transition-colors border border-transparent hover:border-gray-800"
            >
              <ChevronRight size={20} className="text-gray-400" />
            </button>
          </div>
          
          {/* Today Button */}
          <button
            onClick={goToToday}
            className="px-6 py-2 bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-300 rounded-xl text-sm font-bold transition-all active:scale-95"
          >
            TODAY
          </button>
        </div>
        
        {/* Search and Filter */}
        <div className="flex items-center gap-3">
          <div className="flex-1 relative group">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyan-400 transition-colors" />
            <input
              type="text"
              placeholder="Search pieces in calendar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-950/50 border border-gray-800/30 rounded-xl text-sm text-gray-300 placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500/50 transition-all"
            />
          </div>
          <button className="p-2.5 bg-gray-950/50 border border-gray-800/30 hover:bg-gray-800/50 rounded-xl transition-colors text-gray-400">
            <Filter size={18} />
          </button>
        </div>
      </div>
      
      {/* Calendar Grid Container */}
      <div className="flex-1 overflow-auto custom-scrollbar p-6">
        <CalendarGrid
          days={calendarDays}
          currentMonth={currentDate}
          contentByDate={contentByDate}
        />
      </div>
    </div>
  );
};

export default CalendarView;
