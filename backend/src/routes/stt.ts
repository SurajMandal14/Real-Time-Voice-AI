import { Router, Request, Response } from "express";
import multer from "multer";
import sttService from "../services/stt-service";
import logger from "../utils/logger";

const router = Router();
const upload = multer({ dest: "temp/" });

// Transcribe audio file
router.post(
  "/transcribe",
  upload.single("audio"),
  async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No audio file provided" });
      }

      const audioBuffer = require("fs").readFileSync(req.file.path);
      const result = await sttService.transcribeAudio(
        audioBuffer,
        req.file.originalname,
      );

      res.json(result);
    } catch (error: any) {
      logger.error("STT error:", error);
      res.status(500).json({ error: error.message });
    }
  },
);

export default router;
