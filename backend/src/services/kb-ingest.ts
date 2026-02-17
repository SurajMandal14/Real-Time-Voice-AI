import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import pdfParse from "pdf-parse";
import mammoth from "mammoth";
import logger from "../utils/logger";
import { KBDocument } from "../types";
import vectorStoreClient from "./vectorstore-client";

export class KBIngestService {
  private uploadDir = process.env.UPLOAD_DIR || "./uploads";
  private chunkSize = parseInt(process.env.CHUNK_SIZE || "500");
  private chunkOverlap = parseInt(process.env.CHUNK_OVERLAP || "100");

  constructor() {
    // Ensure upload directory exists
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async ingestDocument(file: Express.Multer.File): Promise<KBDocument> {
    try {
      const docId = uuidv4();
      const title = file.originalname;
      const contentType = file.mimetype;

      logger.info("Starting document ingestion", { docId, title, contentType });

      // Extract text from document
      const text = await this.extractText(file);

      // Chunk the document
      const chunks = this.chunkText(text);

      logger.info(`Document chunked into ${chunks.length} pieces`, { docId });

      // Store chunks in vector database
      await vectorStoreClient.storeChunks(docId, title, chunks);

      // Save metadata
      const document: KBDocument = {
        docId,
        title,
        contentType,
        uploadedAt: new Date().toISOString(),
        chunks: chunks.length,
      };

      this.saveDocumentMetadata(document);

      logger.info("Document ingestion completed", {
        docId,
        chunks: chunks.length,
      });

      return document;
    } catch (error: any) {
      logger.error("Document ingestion error:", error);
      throw new Error(`Ingestion failed: ${error.message}`);
    }
  }

  private async extractText(file: Express.Multer.File): Promise<string> {
    const filePath = file.path;
    const ext = path.extname(file.originalname).toLowerCase();

    try {
      if (ext === ".pdf") {
        const dataBuffer = fs.readFileSync(filePath);
        const pdfData = await pdfParse(dataBuffer);
        return pdfData.text;
      } else if (ext === ".docx") {
        const result = await mammoth.extractRawText({ path: filePath });
        return result.value;
      } else if (ext === ".txt") {
        return fs.readFileSync(filePath, "utf-8");
      } else {
        throw new Error(`Unsupported file type: ${ext}`);
      }
    } finally {
      // Clean up uploaded file
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  }

  private chunkText(text: string): string[] {
    const chunks: string[] = [];
    const words = text.split(/\s+/);

    let currentChunk: string[] = [];
    let currentSize = 0;

    for (const word of words) {
      currentChunk.push(word);
      currentSize++;

      if (currentSize >= this.chunkSize) {
        chunks.push(currentChunk.join(" "));

        // Keep overlap words for context
        const overlapStart = Math.max(
          0,
          currentChunk.length - this.chunkOverlap,
        );
        currentChunk = currentChunk.slice(overlapStart);
        currentSize = currentChunk.length;
      }
    }

    // Add remaining chunk
    if (currentChunk.length > 0) {
      chunks.push(currentChunk.join(" "));
    }

    return chunks;
  }

  private saveDocumentMetadata(document: KBDocument): void {
    const metadataPath = path.join(this.uploadDir, "metadata.json");

    let metadata: KBDocument[] = [];
    if (fs.existsSync(metadataPath)) {
      const data = fs.readFileSync(metadataPath, "utf-8");
      metadata = JSON.parse(data);
    }

    metadata.push(document);
    fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
  }

  listDocuments(): KBDocument[] {
    const metadataPath = path.join(this.uploadDir, "metadata.json");

    if (!fs.existsSync(metadataPath)) {
      return [];
    }

    const data = fs.readFileSync(metadataPath, "utf-8");
    return JSON.parse(data);
  }
}

export default new KBIngestService();
