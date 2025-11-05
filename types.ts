
export interface StoryboardPanelData {
  scene_description: string;
  image_prompt: string;
  image_url?: string;
  is_generating?: boolean;
  error?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}
