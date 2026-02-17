import { Router, Request, Response } from "express";
import multer from "multer";
import kbIngestService from "../services/kb-ingest";
import vectorStoreClient from "../services/vectorstore-client";
import logger from "../utils/logger";

const router = Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.UPLOAD_DIR || "./uploads");
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "application/pdf",
      "text/plain",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only PDF, TXT, and DOCX are allowed."));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

// Ingest documents into KB
router.post(
  "/ingest",
  upload.array("files", 10),
  async (req: Request, res: Response) => {
    try {
      const files = req.files as Express.Multer.File[];

      if (!files || files.length === 0) {
        return res.status(400).json({ error: "No files provided" });
      }

      const results = [];

      for (const file of files) {
        try {
          const document = await kbIngestService.ingestDocument(file);
          results.push({
            status: "success",
            docId: document.docId,
            title: document.title,
            chunks: document.chunks,
          });
        } catch (error: any) {
          results.push({
            status: "error",
            title: file.originalname,
            error: error.message,
          });
        }
      }

      res.json({
        status: "ok",
        ingested: results.filter((r) => r.status === "success"),
        failed: results.filter((r) => r.status === "error"),
      });
    } catch (error: any) {
      logger.error("KB ingest error:", error);
      res.status(500).json({ error: error.message });
    }
  },
);

// Retrieve documents from KB
router.post("/retrieve", async (req: Request, res: Response) => {
  try {
    const { query, top_k } = req.body;

    if (!query) {
      return res.status(400).json({ error: "query is required" });
    }

    const results = await vectorStoreClient.retrieve(query, top_k);

    res.json({ results });
  } catch (error: any) {
    logger.error("KB retrieve error:", error);
    res.status(500).json({ error: error.message });
  }
});

// List all documents in KB
router.get("/documents", async (req: Request, res: Response) => {
  try {
    const documents = kbIngestService.listDocuments();
    res.json({ documents });
  } catch (error: any) {
    logger.error("KB list error:", error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
