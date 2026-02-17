import axios from "axios";
import logger from "../utils/logger";
import OpenAI from "openai";

// OpenAI and ElevenLabs are optional - if not provided, frontend can use browser TTS
const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })
  : null;

export class TTSService {
  private elevenLabsApiKey = process.env.ELEVENLABS_API_KEY;
  private elevenLabsVoiceId = process.env.ELEVENLABS_VOICE_ID;
  private useOpenAI = !!openai && !this.elevenLabsApiKey;
  private useElevenLabs = !!this.elevenLabsApiKey;

  async synthesizeSpeech(text: string, ssml?: string): Promise<Buffer> {
    try {
      // Remove SSML tags for now (most TTS services need custom handling for SSML)
      const cleanText = ssml ? this.stripSSML(ssml) : text;

      // If no TTS provider configured, return empty buffer
      // Frontend will use browser TTS instead
      if (!this.useOpenAI && !this.useElevenLabs) {
        logger.warn(
          "No TTS provider configured - frontend will use browser TTS",
        );
        return Buffer.from(""); // Empty buffer signals frontend to use browser TTS
      }

      if (this.useElevenLabs) {
        return await this.synthesizeWithElevenLabs(cleanText);
      } else if (this.useOpenAI) {
        if (!openai) {
          throw new Error("OpenAI not configured");
        }

        return await this.synthesizeWithOpenAI(cleanText);
      }

      return Buffer.from("");
    } catch (error: any) {
      logger.error("TTS synthesis error:", error);
      throw new Error(`TTS failed: ${error.message}`);
    }
  }

  private async synthesizeWithOpenAI(text: string): Promise<Buffer> {
    logger.info("Using OpenAI TTS");

    const mp3 = await openai.audio.speech.create({
      model: "tts-1",
      voice: "alloy",
      input: text,
      speed: 1.0,
    });

    const buffer = Buffer.from(await mp3.arrayBuffer());
    return buffer;
  }

  private async synthesizeWithElevenLabs(text: string): Promise<Buffer> {
    logger.info("Using ElevenLabs TTS");

    const response = await axios.post(
      `https://api.elevenlabs.io/v1/text-to-speech/${this.elevenLabsVoiceId}`,
      {
        text,
        model_id: "eleven_monolingual_v1",
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
        },
      },
      {
        headers: {
          "xi-api-key": this.elevenLabsApiKey,
          "Content-Type": "application/json",
        },
        responseType: "arraybuffer",
      },
    );

    return Buffer.from(response.data);
  }

  private stripSSML(ssml: string): string {
    // Remove SSML tags for simple text
    return ssml
      .replace(/<speak>/g, "")
      .replace(/<\/speak>/g, "")
      .replace(/<break[^>]*>/g, ", ")
      .replace(/<emphasis[^>]*>/g, "")
      .replace(/<\/emphasis>/g, "")
      .replace(/<[^>]+>/g, "");
  }

  async streamSpeech(text: string): Promise<NodeJS.ReadableStream> {
    // For streaming TTS (advanced feature)
    // This would return a stream instead of a buffer
    throw new Error("Streaming TTS not yet implemented");
  }
}

export default new TTSService();
