
import React, { useState } from 'react';
import { 
  Sparkles, 
  Plus, 
  Save, 
  ArrowRight, 
  Youtube, 
  Mail, 
  List, 
  Calendar,
  MessageSquare
} from 'lucide-react';

interface ChatCard {
  id: string;
  date: string;
  youtubeLinks: string[];
}

const InfinityContentSystem: React.FC = () => {
  const [chats, setChats] = useState<ChatCard[]>([
    { 
      id: '1', 
      date: '2026-07-02', 
      youtubeLinks: ['https://youtube.com/watch?v=...'] 
    }
  ]);

  const addNewChat = () => {
    const newChat: ChatCard = {
      id: Math.random().toString(36).substring(7),
      date: new Date().toISOString().split('T')[0],
      youtubeLinks: ['https://youtube.com/watch?v=...']
    };
    setChats(prev => [newChat, ...prev]);
  };

  const addYoutubeLink = (chatId: string) => {
    setChats(prev => prev.map(chat => {
      if (chat.id === chatId) {
        return { ...chat, youtubeLinks: [...chat.youtubeLinks, ''] };
      }
      return chat;
    }));
  };

  const updateYoutubeLink = (chatId: string, index: number, value: string) => {
    setChats(prev => prev.map(chat => {
      if (chat.id === chatId) {
        const newLinks = [...chat.youtubeLinks];
        newLinks[index] = value;
        return { ...chat, youtubeLinks: newLinks };
      }
      return chat;
    }));
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] -m-8 p-8 flex flex-col items-center">
      {/* Header */}
      <div className="w-full max-w-4xl flex items-center justify-between mb-12 animate-in fade-in slide-in-from-top-4 duration-500">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Create Content</h1>
          <p className="text-slate-500 text-sm mt-1">Generate high-converting newsletters and lead magnets.</p>
        </div>
        <button 
          onClick={addNewChat}
          className="px-6 py-3 bg-[#007bff] hover:bg-blue-600 text-white rounded-2xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-500/20 active:scale-95"
        >
          <Plus size={18} />
          New Chat
        </button>
      </div>

      {/* Chat Container */}
      <div className="w-full max-w-4xl space-y-8 chat-container pb-20">
        {chats.map((chat) => (
          <div 
            key={chat.id}
            className="w-full bg-gradient-to-b from-[#222222] to-[#1e1e1e] rounded-[32px] border border-white/5 p-8 shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-700"
          >
            {/* Card Header */}
            <div className="flex items-center justify-between mb-10 pb-6 border-b border-white/5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-[#007bff]">
                  <MessageSquare size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Infinity Content System</h3>
                  <div className="flex items-center gap-2 text-slate-500 text-xs mt-1">
                    <Calendar size={12} />
                    <span>{chat.date}</span>
                  </div>
                </div>
              </div>
              <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                AI Powered
              </div>
            </div>

            {/* Section 1: Newsletter Content */}
            <div className="space-y-6 mb-12">
              <div className="flex items-center gap-2 text-[#007bff]">
                <Mail size={18} />
                <h4 className="text-sm font-bold uppercase tracking-widest">Section 1: Newsletter Content</h4>
              </div>
              
              <div className="space-y-4">
                <div className="p-5 bg-white/5 rounded-2xl border border-white/5">
                  <p className="text-sm text-slate-300 leading-relaxed italic">
                    "Most creators focus on the algorithm, but the 1% focus on the asset. Here is how you can build an unbreakable lead generation machine in 2026..."
                  </p>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-slate-400 text-sm">
                    <List size={16} className="text-[#007bff]" />
                    <span>The Psychology of Conversion</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-400 text-sm">
                    <List size={16} className="text-[#007bff]" />
                    <span>Building the Technical Stack</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-400 text-sm">
                    <List size={16} className="text-[#007bff]" />
                    <span>Distribution and Scaling Strategies</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Lead Magnets */}
            <div className="space-y-6 mb-12">
              <div className="flex items-center gap-2 text-[#007bff]">
                <Sparkles size={18} />
                <h4 className="text-sm font-bold uppercase tracking-widest">Section 2: Lead Magnets</h4>
              </div>

              <div className="space-y-4">
                {chat.youtubeLinks.map((link, index) => (
                  <div key={index} className="relative group">
                    <Youtube className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-red-500 transition-colors" size={20} />
                    <input 
                      type="text" 
                      value={link}
                      onChange={(e) => updateYoutubeLink(chat.id, index, e.target.value)}
                      placeholder="https://youtube.com/watch?v=..."
                      className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-slate-200 text-sm focus:outline-none focus:border-[#007bff]/50 focus:ring-4 focus:ring-blue-500/10 transition-all"
                    />
                  </div>
                ))}
                
                <button 
                  onClick={() => addYoutubeLink(chat.id)}
                  className="w-full py-4 border-2 border-dashed border-white/10 hover:border-[#007bff]/30 rounded-2xl text-slate-500 hover:text-[#007bff] text-xs font-bold uppercase tracking-widest transition-all"
                >
                  + Add YouTube Link
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-4 pt-6 border-t border-white/5">
              <button className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-slate-300 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all border border-white/5">
                <Save size={18} />
                Save
              </button>
              <button className="flex-[2] py-4 bg-[#007bff] hover:bg-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20">
                Next Stage
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Styles */}
      <style>{`
        .chat-container::-webkit-scrollbar {
          display: none;
        }
        .chat-container {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default InfinityContentSystem;
