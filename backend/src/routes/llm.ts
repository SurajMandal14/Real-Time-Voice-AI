import { Router, Request, Response } from "express";
import llmService from "../services/llm-service";
import vectorStoreClient from "../services/vectorstore-client";
import logger from "../utils/logger";

const router = Router();

// Generate LLM response with RAG
router.post("/respond", async (req: Request, res: Response) => {
  try {
    const { user_text, system_prompt, top_k } = req.body;

    logger.info("LLM request received", {
      user_text: user_text ? user_text.substring(0, 50) : user_text,
      user_text_type: typeof user_text,
      has_system_prompt: !!system_prompt,
      top_k,
    });

    if (!user_text) {
      return res.status(400).json({ error: "user_text is required" });
    }

    // Retrieve relevant chunks from KB
    const retrievedChunks = await vectorStoreClient.retrieve(user_text, top_k);

    // Generate response
    const response = await llmService.generateResponse(
      user_text,
      retrievedChunks,
      system_prompt,
    );

    res.json({
      ...response,
      retrieved_chunks: retrievedChunks.map((c) => ({
        source: c.source,
        score: c.score,
        preview: c.chunk.substring(0, 100) + "...",
      })),
    });
  } catch (error: any) {
    logger.error("LLM error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Generate response without RAG
router.post("/respond-simple", async (req: Request, res: Response) => {
  try {
    const { user_text, system_prompt } = req.body;

    if (!user_text) {
      return res.status(400).json({ error: "user_text is required" });
    }

    const response = await llmService.generateResponseWithoutRAG(
      user_text,
      system_prompt,
    );

    res.json(response);
  } catch (error: any) {
    logger.error("LLM error:", error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
