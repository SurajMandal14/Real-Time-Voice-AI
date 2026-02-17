import { AccessToken, RoomServiceClient } from "livekit-server-sdk";
import logger from "../utils/logger";
import sttService from "./stt-service";
import llmService from "./llm-service";
import ttsService from "./tts-service";
import vectorStoreClient from "./vectorstore-client";

export class LiveKitOrchestrator {
  private roomService: RoomServiceClient;
  private apiKey: string;
  private apiSecret: string;
  private wsUrl: string;
  private activeRooms: Map<string, any> = new Map();

  constructor() {
    this.apiKey = process.env.LIVEKIT_API_KEY || "";
    this.apiSecret = process.env.LIVEKIT_API_SECRET || "";
    this.wsUrl = process.env.LIVEKIT_WS_URL || "";

    if (!this.apiKey || !this.apiSecret || !this.wsUrl) {
      logger.error("LiveKit credentials not properly configured", {
        hasApiKey: !!this.apiKey,
        hasApiSecret: !!this.apiSecret,
        hasWsUrl: !!this.wsUrl,
      });
    }

    // Extract just the host from the WebSocket URL for RoomServiceClient
    const host = this.wsUrl.replace(/^wss?:\/\//, "");
    const serviceUrl = `https://${host}`;

    logger.info("Initializing LiveKit RoomServiceClient", { serviceUrl });

    this.roomService = new RoomServiceClient(
      serviceUrl,
      this.apiKey,
      this.apiSecret,
    );
  }

  async generateToken(
    roomName: string,
    participantName: string,
  ): Promise<string> {
    const at = new AccessToken(this.apiKey, this.apiSecret, {
      identity: participantName,
      ttl: "24h",
    });

    at.addGrant({
      room: roomName,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
    });

    const jwt = await at.toJwt();
    logger.info("Token generated", {
      jwt: jwt.substring(0, 30) + "...",
      apiKeyLength: this.apiKey.length,
      apiSecretLength: this.apiSecret.length,
    });

    return jwt;
  }

  async createRoom(roomName: string): Promise<any> {
    try {
      const room = await this.roomService.createRoom({
        name: roomName,
        emptyTimeout: 3600,
        maxParticipants: 10,
      });

      logger.info("Room created", { roomName });
      return room;
    } catch (error: any) {
      logger.error("Error creating room:", error);
      throw new Error(`Failed to create room: ${error.message}`);
    }
  }

  async processVoiceInput(
    roomName: string,
    audioBuffer: Buffer,
    systemPrompt?: string,
  ): Promise<{ audioResponse: Buffer; transcript: string; llmResponse: any }> {
    try {
      logger.info("Processing voice input", { roomName });

      // Step 1: STT - Convert audio to text
      const transcriptResult = await sttService.transcribeAudio(audioBuffer);
      const userText = transcriptResult.text;

      logger.info("Transcription complete", { userText });

      // Step 2: Retrieve relevant KB chunks
      const retrievedChunks = await vectorStoreClient.retrieve(userText);

      logger.info("Retrieved chunks", { count: retrievedChunks.length });

      // Step 3: LLM - Generate response with RAG
      const llmResponse = await llmService.generateResponse(
        userText,
        retrievedChunks,
        systemPrompt,
      );

      logger.info("LLM response generated", {
        sources: llmResponse.sources_used,
        confidence: llmResponse.confidence,
      });

      // Step 4: TTS - Convert response to audio
      const audioResponse = await ttsService.synthesizeSpeech(
        llmResponse.answer,
        llmResponse.speakable_ssml,
      );

      logger.info("TTS synthesis complete");

      return {
        audioResponse,
        transcript: userText,
        llmResponse,
      };
    } catch (error: any) {
      logger.error("Error processing voice input:", error);
      throw new Error(`Voice processing failed: ${error.message}`);
    }
  }

  async listRooms(): Promise<any[]> {
    try {
      const rooms = await this.roomService.listRooms();
      return rooms;
    } catch (error: any) {
      logger.error("Error listing rooms:", error);
      throw new Error(`Failed to list rooms: ${error.message}`);
    }
  }

  async deleteRoom(roomName: string): Promise<void> {
    try {
      await this.roomService.deleteRoom(roomName);
      this.activeRooms.delete(roomName);
      logger.info("Room deleted", { roomName });
    } catch (error: any) {
      logger.error("Error deleting room:", error);
      throw new Error(`Failed to delete room: ${error.message}`);
    }
  }
}

export default new LiveKitOrchestrator();
