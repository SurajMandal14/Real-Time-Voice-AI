import OpenAI from "openai";
import logger from "../utils/logger";
import { TranscriptResult } from "../types";
import fs from "fs";
import path from "path";

// OpenAI is optional now - if not provided, frontend can use browser Speech Recognition
// Only create OpenAI client if API key is provided and not a placeholder
const isValidApiKey =
  process.env.OPENAI_API_KEY &&
  process.env.OPENAI_API_KEY.startsWith("sk-") &&
  !process.env.OPENAI_API_KEY.includes("your_openai");

const openai = isValidApiKey
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })
  : null;

export class STTService {
  async transcribeAudio(
    audioBuffer: Buffer,
    filename: string = "audio.webm",
  ): Promise<TranscriptResult> {
    try {
      // If OpenAI is not configured, return a message
      if (!openai) {
        logger.warn(
          "OpenAI not configured for STT - using frontend speech recognition",
        );
        return {
          text: "STT service not available on backend. Use frontend speech recognition.",
          isFinal: true,
          confidence: 0,
        };
      }

      // Save buffer to temporary file (Whisper API requires a file)
      const tempDir = path.join(__dirname, "../../temp");
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }

      const tempFilePath = path.join(tempDir, filename);
      fs.writeFileSync(tempFilePath, audioBuffer);

      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(tempFilePath),
        model: "whisper-1",
        language: "en",
        response_format: "verbose_json",
      });

      // Clean up temp file
      fs.unlinkSync(tempFilePath);

      logger.info("Transcription completed", { text: transcription.text });

      return {
        text: transcription.text,
        isFinal: true,
        confidence: 0.95, // Whisper doesn't provide confidence, using default
      };
    } catch (error: any) {
      logger.error("STT transcription error:", error);
      throw new Error(`STT failed: ${error.message}`);
    }
  }

  async transcribeStream(audioChunks: Buffer[]): Promise<TranscriptResult[]> {
    // For streaming, we'll process chunks as they come
    // This is a simplified implementation - production would use streaming Whisper
    const results: TranscriptResult[] = [];

    for (const chunk of audioChunks) {
      try {
        const result = await this.transcribeAudio(
          chunk,
          `chunk-${Date.now()}.webm`,
        );
        results.push(result);
      } catch (error) {
        logger.error("Stream transcription error:", error);
      }
    }

    return results;
  }
}

export default new STTService();
