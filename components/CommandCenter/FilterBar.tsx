
import React from 'react';
import { Search, Filter, X, FilterX } from 'lucide-react';
import { Platform, ContentType, Priority } from '../../types';

interface FilterBarProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeFilters: {
    platforms: Platform[];
    types: ContentType[];
    priorities: Priority[];
  };
  setActiveFilters: React.Dispatch<React.SetStateAction<{
    platforms: Platform[];
    types: ContentType[];
    priorities: Priority[];
  }>>;
}

const FilterBar: React.FC<FilterBarProps> = ({ searchQuery, setSearchQuery, activeFilters, setActiveFilters }) => {
  const platforms: Platform[] = ['YouTube', 'Instagram', 'TikTok', 'Twitter', 'LinkedIn', 'Newsletter'];
  const priorities: Priority[] = ['High', 'Medium', 'Low'];

  const toggleFilter = (type: 'platforms' | 'priorities', value: any) => {
    setActiveFilters(prev => {
      const list = prev[type] as any[];
      const newList = list.includes(value) ? list.filter(v => v !== value) : [...list, value];
      return { ...prev, [type]: newList };
    });
  };

  const hasActiveFilters = activeFilters.platforms.length > 0 || activeFilters.priorities.length > 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search content repository..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-2xl text-sm text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-3 bg-slate-900 border border-slate-800 rounded-2xl text-slate-400 hover:text-slate-200 transition-all">
            <Filter size={18} />
            <span className="text-sm font-bold">Filters</span>
          </button>
          {hasActiveFilters && (
            <button 
              onClick={() => setActiveFilters({ platforms: [], types: [], priorities: [] })}
              className="p-3 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-2xl hover:bg-rose-500 hover:text-white transition-all"
            >
              <FilterX size={18} />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mr-2">PLATFORMS:</span>
        {platforms.map(plt => (
          <button
            key={plt}
            onClick={() => toggleFilter('platforms', plt)}
            className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all border ${
              activeFilters.platforms.includes(plt) 
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20' 
                : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-700'
            }`}
          >
            {plt}
          </button>
        ))}

        <div className="w-px h-4 bg-slate-800 mx-2 hidden sm:block"></div>

        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mr-2">PRIORITY:</span>
        {priorities.map(p => (
          <button
            key={p}
            onClick={() => toggleFilter('priorities', p)}
            className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all border ${
              activeFilters.priorities.includes(p) 
                ? 'bg-amber-600 border-amber-500 text-white' 
                : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-700'
            }`}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
};

export default FilterBar;
