
import React from 'react';
import { MousePointer2, X, Archive, Trash2, Tag, Calendar } from 'lucide-react';

interface BulkToolbarProps {
  selectedCount: number;
  onClear: () => void;
  onDelete: () => void;
}

const BulkToolbar: React.FC<BulkToolbarProps> = ({ selectedCount, onClear, onDelete }) => {
  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-6 px-6 py-4 bg-slate-900/90 backdrop-blur-xl border border-indigo-500/30 rounded-[28px] shadow-2xl animate-in slide-in-from-bottom-8 duration-500">
      <div className="flex items-center gap-3 pr-6 border-r border-slate-800">
        <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold text-xs shadow-lg shadow-indigo-500/20">
          {selectedCount}
        </div>
        <span className="text-xs font-bold text-slate-200 uppercase tracking-widest whitespace-nowrap">Projects Selected</span>
        <button 
          onClick={onClear}
          className="p-1 hover:bg-slate-800 rounded-md text-slate-500 hover:text-white transition-all"
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex items-center gap-2">
        {[
          { icon: Archive, label: 'Archive' },
          { icon: Calendar, label: 'Reschedule' },
          { icon: Tag, label: 'Tag' }
        ].map((action, i) => (
          <button 
            key={i}
            className="flex flex-col items-center gap-1.5 px-3 py-1 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-all"
          >
            <action.icon size={16} />
            <span className="text-[9px] font-bold uppercase tracking-widest">{action.label}</span>
          </button>
        ))}
        
        <button 
          onClick={onDelete}
          className="flex flex-col items-center gap-1.5 px-3 py-1 rounded-xl hover:bg-rose-500/10 text-rose-500 transition-all ml-4"
        >
          <Trash2 size={16} />
          <span className="text-[9px] font-bold uppercase tracking-widest">Delete</span>
        </button>
      </div>

      <div className="absolute -top-12 left-1/2 -translate-x-1/2 text-[9px] font-black text-indigo-500/50 uppercase tracking-[0.3em]">
        Batch Operations Mode
      </div>
    </div>
  );
};

export default BulkToolbar;
