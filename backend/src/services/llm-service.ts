import { GoogleGenerativeAI } from "@google/generative-ai";
import Groq from "groq-sdk";
import logger from "../utils/logger";
import { LLMResponse, RetrievalResult } from "../types";

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "");

// Initialize Groq (free alternative)
const groq = process.env.GROQ_API_KEY
  ? new Groq({ apiKey: process.env.GROQ_API_KEY })
  : null;

export class LLMService {
  private defaultSystemPrompt = `You are a helpful, concise, and friendly voice assistant for a product demo. 
Constraints:
- Keep voice responses short and clear (max 40 seconds of speech).
- If you include facts from the knowledge base, add a "SOURCES:" section listing doc titles or chunk IDs.
- When the user asks for procedural steps, number them.
- If the answer needs clarification, ask 1 short follow-up question.
- Return machine-readable metadata in JSON format.
- Avoid phrases like "As an AI" or "I might be wrong."`;

  buildRagPrompt(
    userText: string,
    retrievedChunks: RetrievalResult[],
    systemPrompt?: string,
  ): string {
    const contextText = retrievedChunks
      .map(
        (c, i) =>
          `[${i + 1}] ${c.source} (score: ${c.score.toFixed(2)}):\n${c.chunk}`,
      )
      .join("\n\n");

    return `${systemPrompt || this.defaultSystemPrompt}

RETRIEVED KNOWLEDGE BASE CHUNKS:
${contextText}

User Question: ${userText}

CRITICAL: Your response must be ONLY valid JSON. Do not include any text before or after the JSON object.
Do not write explanations, comments, or conversational text. Output ONLY the JSON below:

Instructions:
1. Use the retrieved chunks to answer the user's question accurately.
2. If multiple chunks conflict, prefer the one with the highest retrieval score.
3. Produce a short answer suitable for speech synthesis.
4. List the sources you used in a SOURCES field.
5. Create speakable_ssml optimized for TTS with appropriate pauses.

Output this exact JSON format (nothing else):
{
  "answer": "your concise answer here",
  "sources_used": ["source1", "source2"],
  "speakable_ssml": "<speak>your answer with SSML tags</speak>",
  "confidence": "high"
}`;
  }

  async generateResponse(
    userText: string,
    retrievedChunks: RetrievalResult[],
    systemPrompt?: string,
  ): Promise<LLMResponse> {
    try {
      const prompt = this.buildRagPrompt(
        userText,
        retrievedChunks,
        systemPrompt,
      );

      // Try multiple Gemini models in order of preference
      const modelsToTry = [
        "gemini-1.5-flash",
        "gemini-1.5-flash-002",
        "gemini-1.5-pro",
        "gemini-pro",
        "gemini-1.0-pro",
      ];

      let responseText = "";
      let lastError: any = null;

      for (const modelName of modelsToTry) {
        try {
          logger.info(`Trying Gemini model: ${modelName}`);
          const model = genAI.getGenerativeModel({ model: modelName });
          const result = await model.generateContent(prompt);
          const response = await result.response;
          responseText = response.text();
          logger.info(`Successfully used model: ${modelName}`);
          break; // Success! Exit the loop
        } catch (modelError: any) {
          logger.warn(`Model ${modelName} failed: ${modelError.message}`);
          lastError = modelError;
          continue; // Try next model
        }
      }

      if (!responseText && lastError) {
        // Try Groq as fallback if Gemini fails and Groq is configured
        if (groq) {
          try {
            logger.info("Gemini failed, trying Groq fallback");
            const completion = await groq.chat.completions.create({
              messages: [{ role: "user", content: prompt }],
              model: "llama-3.3-70b-versatile", // Free Groq model
              temperature: 0.7,
              max_tokens: 1024,
            });
            responseText = completion.choices[0]?.message?.content || "";
            logger.info("Successfully used Groq fallback");
          } catch (groqError: any) {
            logger.error("Groq also failed:", groqError);
            throw lastError; // Return original Gemini error
          }
        } else {
          throw lastError; // All models failed and no Groq configured
        }
      }

      // Parse JSON response
      let parsedResponse: LLMResponse;
      try {
        // Try to extract JSON from markdown code blocks first
        let jsonMatch = responseText.match(/```json\s*([\s\S]*?)\s*```/);
        let jsonText = jsonMatch ? jsonMatch[1] : responseText;

        // If no markdown block, try to find JSON object with curly braces
        if (!jsonMatch) {
          const objectMatch = responseText.match(/\{[\s\S]*\}/);
          if (objectMatch) {
            jsonText = objectMatch[0];
          }
        }

        parsedResponse = JSON.parse(jsonText);
      } catch (parseError) {
        // If JSON parsing fails, create a structured response from the text
        logger.warn("Failed to parse LLM JSON response, creating fallback", {
          responseText,
        });

        // Extract just the text before any JSON-like structure
        let cleanText = responseText.replace(/\{[\s\S]*\}/, "").trim();
        if (!cleanText) {
          cleanText = responseText;
        }

        parsedResponse = {
          answer: cleanText,
          sources_used: retrievedChunks.map((c) => c.source),
          speakable_ssml: `<speak>${cleanText}</speak>`,
          confidence: "medium",
        };
      }

      logger.info("Gemini response generated", {
        sources: parsedResponse.sources_used,
        confidence: parsedResponse.confidence,
      });

      return parsedResponse;
    } catch (error: any) {
      logger.error("Gemini generation error:", error);
      throw new Error(`LLM failed: ${error.message}`);
    }
  }

  async generateResponseWithoutRAG(
    userText: string,
    systemPrompt?: string,
  ): Promise<LLMResponse> {
    // For queries that don't need RAG
    return this.generateResponse(userText, [], systemPrompt);
  }
}

export default new LLMService();
