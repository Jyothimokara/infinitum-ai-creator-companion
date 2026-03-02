
import React, { useState, useRef, useEffect } from 'react';
import { X } from 'lucide-react';

interface QuickAddCardProps {
  onCancel: () => void;
  onSubmit: (title: string) => void;
}

const QuickAddCard: React.FC<QuickAddCardProps> = ({ onCancel, onSubmit }) => {
  const [title, setTitle] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const handleFormSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (title.trim()) {
      onSubmit(title.trim());
      setTitle('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleFormSubmit();
    }
    if (e.key === 'Escape') {
      onCancel();
    }
  };

  return (
    <div className="bg-gray-900/60 backdrop-blur-md rounded-xl border border-cyan-500/30 p-2.5 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
      <textarea
        ref={textareaRef}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Enter card title..."
        className="w-full px-3 py-2 bg-gray-950/60 text-sm text-gray-100 border border-gray-800 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500/50 placeholder:text-gray-600 custom-scrollbar"
        rows={3}
      />
      
      <div className="mt-3 flex items-center gap-2">
        <button
          onClick={() => handleFormSubmit()}
          disabled={!title.trim()}
          className="px-4 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg text-xs font-bold shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/30 transition-all disabled:opacity-50 disabled:shadow-none"
        >
          Add card
        </button>
        <button
          onClick={onCancel}
          className="p-1.5 text-gray-500 hover:text-gray-200 hover:bg-gray-800 rounded-lg transition-colors"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default QuickAddCard;
