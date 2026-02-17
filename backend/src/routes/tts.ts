import { Router, Request, Response } from "express";
import ttsService from "../services/tts-service";
import logger from "../utils/logger";

const router = Router();

// Synthesize speech from text
router.post("/synthesize", async (req: Request, res: Response) => {
  try {
    const { text, ssml } = req.body;

    if (!text && !ssml) {
      return res.status(400).json({ error: "text or ssml is required" });
    }

    const audioBuffer = await ttsService.synthesizeSpeech(text, ssml);

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Length", audioBuffer.length);
    res.send(audioBuffer);
  } catch (error: any) {
    logger.error("TTS error:", error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
