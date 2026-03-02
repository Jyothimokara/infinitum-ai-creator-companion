
import React, { useState } from 'react';
import { 
  Sparkles, 
  LayoutGrid, 
  Calendar as CalendarIcon, 
  BarChart3,
  Search,
  Filter
} from 'lucide-react';
import { useContentPieces } from '../hooks/useContentPieces';
import KanbanBoard from '../components/CommandCenter/KanbanBoard';
import CalendarView from '../components/CommandCenter/CalendarView';
import AnalyticsDashboard from '../components/CommandCenter/AnalyticsDashboard';
import AddContentModal from '../components/CommandCenter/AddContentModal';

const CommandCenter: React.FC = () => {
  const [activeView, setActiveView] = useState<'board' | 'calendar' | 'analytics'>('board');
  const [showAddModal, setShowAddModal] = useState(false);
  const { pieces, loading, createPiece, updatePiece, moveCard, deletePiece } = useContentPieces();

  const handleAddPiece = async (piece: any) => {
    await createPiece(piece);
    setShowAddModal(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-2rem)] animate-in fade-in duration-500 overflow-hidden">
      {/* Header */}
      <header className="flex-shrink-0 mb-6 border-b border-gray-800/30 bg-gray-900/10 backdrop-blur-sm p-4 rounded-3xl">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">
              Content Command Center
            </h1>
            <p className="text-gray-400 text-sm">
              Manage your content pipeline from idea to publication.
            </p>
          </div>
          
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-2xl font-bold flex items-center gap-2 px-6 py-3 shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/30 transition-all hover:scale-[1.02] active:scale-95"
          >
            <Sparkles size={18} />
            New Content
          </button>
        </div>
        
        <div className="flex items-center justify-between gap-4">
          <div className="flex bg-gray-900/50 p-1 rounded-xl border border-gray-800/50">
            {[
              { id: 'board', icon: LayoutGrid, label: 'Board View' },
              { id: 'calendar', icon: CalendarIcon, label: 'Calendar View' },
              { id: 'analytics', icon: BarChart3, label: 'Analytics View' }
            ].map(v => (
              <button
                key={v.id}
                onClick={() => setActiveView(v.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeView === v.id 
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30' 
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
                }`}
              >
                <v.icon size={16} />
                <span className="hidden sm:inline">{v.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative group hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyan-400 transition-colors" size={16} />
              <input 
                type="text" 
                placeholder="Search pieces..."
                className="pl-9 pr-4 py-2 bg-gray-900/50 border border-gray-800 rounded-xl text-sm text-gray-200 focus:outline-none focus:border-cyan-500/50 transition-all w-48 focus:w-64"
              />
            </div>
            <button className="p-2 text-gray-400 hover:text-gray-200 hover:bg-gray-800/50 rounded-xl transition-all border border-transparent hover:border-gray-800">
              <Filter size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* View Content */}
      <div className="flex-1 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-8 h-8 border-4 border-gray-800 border-t-cyan-500 rounded-full animate-spin"></div>
          </div>
        ) : (
          <>
            {activeView === 'board' && (
              <KanbanBoard 
                pieces={pieces} 
                onUpdate={(updated) => {/* handled by hook */}} 
                onMoveCard={moveCard}
                onDeleteCard={deletePiece}
                onAddCard={createPiece}
              />
            )}
            {activeView === 'calendar' && (
              <CalendarView pieces={pieces} />
            )}
            {activeView === 'analytics' && (
              <AnalyticsDashboard pieces={pieces} />
            )}
          </>
        )}
      </div>

      {showAddModal && (
        <AddContentModal 
          onClose={() => setShowAddModal(false)}
          onSubmit={handleAddPiece}
        />
      )}
    </div>
  );
};

export default CommandCenter;
