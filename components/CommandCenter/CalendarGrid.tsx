
import React from 'react';
import { format, isSameMonth, isToday } from 'date-fns';
import { DateCell } from './DateCell';
import { ContentPiece } from '../../types';

interface CalendarGridProps {
  days: Date[];
  currentMonth: Date;
  contentByDate: Record<string, ContentPiece[]>;
}

const WEEK_DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export const CalendarGrid: React.FC<CalendarGridProps> = ({ days, currentMonth, contentByDate }) => {
  // Split days into weeks
  const weeks: Date[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }
  
  return (
    <div className="w-full">
      {/* Week Day Headers */}
      <div className="grid grid-cols-7 gap-px bg-gray-800/30 border border-gray-800/40 rounded-t-2xl overflow-hidden shadow-sm">
        {WEEK_DAYS.map(day => (
          <div
            key={day}
            className="bg-gray-900/40 px-4 py-4 text-center text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]"
          >
            {day}
          </div>
        ))}
      </div>
      
      {/* Calendar Rows */}
      <div className="grid grid-cols-7 gap-px bg-gray-800/30 border border-gray-800/40 border-t-0 rounded-b-2xl overflow-hidden shadow-inner">
        {days.map((day, idx) => {
          const dateKey = format(day, 'yyyy-MM-dd');
          const contentItems = contentByDate[dateKey] || [];
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isTodayDate = isToday(day);
          
          return (
            <DateCell
              key={idx}
              date={day}
              isCurrentMonth={isCurrentMonth}
              isToday={isTodayDate}
              contentItems={contentItems}
            />
          );
        })}
      </div>
    </div>
  );
};
