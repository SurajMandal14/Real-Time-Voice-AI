import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:3001/api";

export interface UploadResponse {
  status: string;
  ingested: Array<{
    status: string;
    docId: string;
    title: string;
    chunks: number;
  }>;
  failed: Array<{
    status: string;
    title: string;
    error: string;
  }>;
}

export interface RetrievalResult {
  source: string;
  score: number;
  preview: string;
}

export interface LLMResponse {
  answer: string;
  sources_used: string[];
  speakable_ssml: string;
  confidence: string;
  retrieved_chunks: RetrievalResult[];
}

export interface LiveKitTokenResponse {
  token: string;
  wsUrl: string;
}

class ApiClient {
  // Knowledge Base APIs
  async uploadDocuments(files: FileList): Promise<UploadResponse> {
    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append("files", file);
    });

    const response = await axios.post(`${API_BASE_URL}/kb/ingest`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  }

  async retrieveFromKB(
    query: string,
    topK: number = 3,
  ): Promise<RetrievalResult[]> {
    const response = await axios.post(`${API_BASE_URL}/kb/retrieve`, {
      query,
      top_k: topK,
    });

    return response.data.results;
  }

  async listDocuments(): Promise<any[]> {
    const response = await axios.get(`${API_BASE_URL}/kb/documents`);
    return response.data.documents;
  }

  // LLM APIs
  async generateResponse(
    userText: string,
    systemPrompt?: string,
    topK?: number,
  ): Promise<LLMResponse> {
    const response = await axios.post(`${API_BASE_URL}/llm/respond`, {
      user_text: userText,
      system_prompt: systemPrompt,
      top_k: topK,
    });

    return response.data;
  }

  // TTS APIs
  async synthesizeSpeech(text: string, ssml?: string): Promise<Blob> {
    const response = await axios.post(
      `${API_BASE_URL}/tts/synthesize`,
      { text, ssml },
      { responseType: "blob" },
    );

    return response.data;
  }

  // LiveKit APIs
  async getLiveKitToken(
    roomName: string,
    participantName: string,
  ): Promise<LiveKitTokenResponse> {
    const response = await axios.post(`${API_BASE_URL}/livekit/token`, {
      roomName,
      participantName,
    });

    return response.data;
  }

  async createRoom(roomName: string): Promise<any> {
    const response = await axios.post(`${API_BASE_URL}/livekit/room`, {
      roomName,
    });

    return response.data;
  }

  async listRooms(): Promise<any[]> {
    const response = await axios.get(`${API_BASE_URL}/livekit/rooms`);
    return response.data.rooms;
  }
}

export default new ApiClient();
