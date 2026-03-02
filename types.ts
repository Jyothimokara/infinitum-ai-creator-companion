
export type ContentStage = 
  | 'idea' 
  | 'outline' 
  | 'writing' 
  | 'design' 
  | 'film' 
  | 'edit' 
  | 'publish';

export type ContentType = 
  | 'video'
  | 'post'
  | 'article'
  | 'thread'
  | 'podcast'
  | 'newsletter'
  | 'carousel'
  | 'reel'
  | 'short'
  | 'story';

export type Platform = 
  | 'YouTube'
  | 'Instagram'
  | 'TikTok'
  | 'Twitter'
  | 'LinkedIn'
  | 'Newsletter'
  | 'Skool';

export type Priority = 'Low' | 'Medium' | 'High';
export type ContentStatus = 'active' | 'archived' | 'deleted' | 'paused';

export interface ContentPiece {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  content_type: ContentType | null;
  stage: ContentStage;
  stage_entered_at: string;
  position: number;
  platforms: Platform[];
  priority: Priority;
  due_date: string | null;
  scheduled_date: string | null;
  published_date: string | null;
  estimated_hours: number | null;
  actual_hours: number | null;
  tags: string[];
  category: string | null;
  notes: string | null;
  script: string | null;
  thumbnail_url: string | null;
  ai_suggestions: any[];
  ai_generated_content: Record<string, any>;
  seo_title: string | null;
  seo_description: string | null;
  keywords: string[];
  collaborators: string[];
  status: ContentStatus;
  views: number;
  engagement_rate: number | null;
  revenue: number | null;
  source_url: string | null;
  published_url: string | null;
  drive_folder_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface StageHistory {
  id: string;
  content_id: string;
  user_id: string;
  from_stage: ContentStage | null;
  to_stage: ContentStage;
  duration_hours: number | null;
  notes: string | null;
  moved_by: string | null;
  moved_at: string;
}

export interface ContentComment {
  id: string;
  content_id: string;
  user_id: string;
  comment: string;
  comment_type: 'note' | 'feedback' | 'suggestion' | 'approval';
  parent_comment_id: string | null;
  is_resolved: boolean;
  resolved_by: string | null;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  email: string;
  full_name?: string;
}

export interface Task {
  id: string;
  title: string;
  category: 'Content' | 'Marketing' | 'Dev' | 'Design' | 'Planning' | 'Research' | 'Meeting' | 'Other';
  date: string;
  completed: boolean;
}
