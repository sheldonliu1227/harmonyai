export interface Note {
  name: string;
  octave?: number;
}

export interface TheoryData {
  root: string;
  type: 'scale' | 'chord' | 'interval' | 'generic';
  name: string;
  notes: string[]; // List of note names, e.g., ["C", "E", "G"]
  description: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export enum ImageSize {
  SIZE_1K = '1K',
  SIZE_2K = '2K',
  SIZE_4K = '4K'
}

export interface GeneratedImage {
  url: string;
  prompt: string;
  size: ImageSize;
}
