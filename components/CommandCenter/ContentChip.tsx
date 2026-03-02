
import React from 'react';
import { ContentPiece, Platform, ContentStage } from '../../types';

interface ContentChipProps {
  content: ContentPiece;
}

const PLATFORM_COLORS: Record<string, string> = {
  YouTube: '#ef4444',
  Instagram: '#ec4899',
  TikTok: '#06b6d4',
  Twitter: '#3b82f6',
  LinkedIn: '#0ea5e9',
  Newsletter: '#8b5cf6',
  Skool: '#f59e0b',
};

const STAGE_COLORS: Record<string, string> = {
  idea: '#8b5cf6',
  outline: '#3b82f6',
  writing: '#06b6d4',
  design: '#10b981',
  film: '#f43f5e',
  edit: '#f59e0b',
  publish: '#6366f1',
};

export const ContentChip: React.FC<ContentChipProps> = ({ content }) => {
  const primaryPlatform = content.platforms?.[0] || 'Newsletter';
  const chipColor = STAGE_COLORS[content.stage] || '#6b7280';
  
  return (
    <button
      className="content-chip w-full px-2 py-2 bg-gray-800/40 hover:bg-gray-800/60 rounded-xl border-l-4 text-left shadow-sm group transition-all"
      style={{
        borderLeftColor: chipColor
      }}
    >
      <div className="flex items-center gap-2 min-w-0">
        {/* Platform dot */}
        <div
          className="w-1.5 h-1.5 rounded-full flex-shrink-0 shadow-sm"
          style={{ backgroundColor: PLATFORM_COLORS[primaryPlatform] || '#6b7280' }}
        />
        
        {/* Title */}
        <span className="text-[11px] font-bold text-gray-300 truncate group-hover:text-white transition-colors tracking-tight">
          {content.title}
        </span>
      </div>
    </button>
  );
};
