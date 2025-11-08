
export type View =
  | 'dashboard'
  | 'video-generation'
  | 'image-generation'
  | 'image-editor'
  | 'content-analyzer'
  | 'chatbot'
  | 'live-conversation'
  | 'text-to-speech';

export interface Message {
  role: 'user' | 'model';
  text: string;
  sources?: GroundingSource[];
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export type ChatMode = 'lite' | 'standard' | 'thinking' | 'web' | 'maps';

// Fix: Define and export the AIStudio interface to resolve type conflicts for window.aistudio.
export interface AIStudio {
  hasSelectedApiKey: () => Promise<boolean>;
  openSelectKey: () => Promise<void>;
}

declare global {
  interface Window {
    webkitAudioContext: typeof AudioContext;
    aistudio?: AIStudio;
  }
}
