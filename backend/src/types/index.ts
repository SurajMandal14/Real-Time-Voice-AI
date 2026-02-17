export interface TranscriptResult {
  text: string;
  isFinal: boolean;
  confidence?: number;
}

export interface RetrievalResult {
  docId: string;
  chunk: string;
  score: number;
  source: string;
  metadata?: Record<string, any>;
}

export interface LLMResponse {
  answer: string;
  sources_used: string[];
  speakable_ssml: string;
  confidence: "low" | "medium" | "high";
}

export interface KBDocument {
  docId: string;
  title: string;
  contentType: string;
  uploadedAt: string;
  chunks: number;
}

export interface AudioChunk {
  data: Buffer;
  timestamp: number;
}

export interface SystemPrompt {
  content: string;
  updatedAt: string;
}
