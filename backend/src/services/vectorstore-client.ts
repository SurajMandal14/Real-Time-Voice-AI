import { Pinecone } from "@pinecone-database/pinecone";
import { GoogleGenerativeAI } from "@google/generative-ai";
import logger from "../utils/logger";
import { RetrievalResult } from "../types";

// Initialize Gemini for embeddings
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "");

export class VectorStoreClient {
  private pinecone: Pinecone | null = null;
  private indexName = process.env.PINECONE_INDEX_NAME || "voice-ai-kb";
  private topK = parseInt(process.env.TOP_K_RETRIEVAL || "3");
  private usePinecone = !!process.env.PINECONE_API_KEY;
  private localStore: Map<
    string,
    { id: string; values: number[]; metadata: any }[]
  > = new Map();

  constructor() {
    if (this.usePinecone) {
      this.initializePinecone();
    } else {
      logger.info(
        "Using local in-memory vector store (Pinecone not configured)",
      );
    }
  }

  private async initializePinecone() {
    try {
      this.pinecone = new Pinecone({
        apiKey: process.env.PINECONE_API_KEY!,
      });
      logger.info("Pinecone initialized successfully");
    } catch (error) {
      logger.error("Failed to initialize Pinecone:", error);
      this.usePinecone = false;
    }
  }

  async storeChunks(
    docId: string,
    title: string,
    chunks: string[],
  ): Promise<void> {
    try {
      // Generate embeddings for all chunks
      const embeddings = await this.generateEmbeddings(chunks);

      if (this.usePinecone && this.pinecone) {
        await this.storeToPinecone(docId, title, chunks, embeddings);
      } else {
        this.storeLocally(docId, title, chunks, embeddings);
      }

      logger.info(`Stored ${chunks.length} chunks for document ${docId}`);
    } catch (error: any) {
      logger.error("Error storing chunks:", error);
      throw new Error(`Failed to store chunks: ${error.message}`);
    }
  }

  private async generateEmbeddings(texts: string[]): Promise<number[][]> {
    const embeddings: number[][] = [];
    let failureCount = 0;

    // Use Gemini embedding model
    const model = genAI.getGenerativeModel({
      model: "text-embedding-004",
    });

    // Process in batches to avoid rate limits
    const batchSize = 100;
    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize);

      for (const text of batch) {
        try {
          const result = await model.embedContent(text);
          embeddings.push(result.embedding.values);
        } catch (error) {
          logger.error("Error generating embedding:", error);
          failureCount++;

          // Use simple text-based embedding as fallback
          // This creates a basic frequency vector that still allows some matching
          const simpleEmbedding = this.createSimpleEmbedding(text);
          embeddings.push(simpleEmbedding);
        }
      }
    }

    if (failureCount > 0) {
      logger.warn(
        `Generated ${failureCount} fallback embeddings due to API errors. ` +
          `Similarity scores may be less accurate. Please check your GOOGLE_API_KEY.`,
      );
    }

    return embeddings;
  }

  // Simple text-based embedding fallback when Gemini API fails
  // Creates a 768-dimensional vector based on text characteristics
  private createSimpleEmbedding(text: string): number[] {
    const dim = 768;
    const embedding = new Array(dim).fill(0);

    // Normalize text
    const normalized = text.toLowerCase().trim();

    // Create a pseudo-embedding based on character codes and word patterns
    const words = normalized.split(/\s+/);

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      for (let j = 0; j < word.length; j++) {
        const charCode = word.charCodeAt(j);
        const idx = (charCode + i + j) % dim;
        embedding[idx] += 1;
      }
    }

    // Normalize the vector
    const norm = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    if (norm > 0) {
      for (let i = 0; i < dim; i++) {
        embedding[i] /= norm;
      }
    }

    return embedding;
  }

  private async storeToPinecone(
    docId: string,
    title: string,
    chunks: string[],
    embeddings: number[][],
  ): Promise<void> {
    const index = this.pinecone!.index(this.indexName);

    const vectors = chunks.map((chunk, i) => ({
      id: `${docId}-chunk-${i}`,
      values: embeddings[i],
      metadata: {
        docId,
        title,
        chunkIndex: i,
        text: chunk,
      },
    }));

    // Upsert in batches
    const batchSize = 100;
    for (let i = 0; i < vectors.length; i += batchSize) {
      const batch = vectors.slice(i, i + batchSize);
      await index.upsert(batch);
    }
  }

  private storeLocally(
    docId: string,
    title: string,
    chunks: string[],
    embeddings: number[][],
  ): void {
    const vectors = chunks.map((chunk, i) => ({
      id: `${docId}-chunk-${i}`,
      values: embeddings[i],
      metadata: {
        docId,
        title,
        chunkIndex: i,
        text: chunk,
      },
    }));

    this.localStore.set(docId, vectors);
  }

  async retrieve(query: string, topK?: number): Promise<RetrievalResult[]> {
    try {
      const k = topK || this.topK;

      // Generate query embedding
      const queryEmbedding = await this.generateEmbeddings([query]);

      if (this.usePinecone && this.pinecone) {
        return await this.retrieveFromPinecone(queryEmbedding[0], k);
      } else {
        return this.retrieveLocally(queryEmbedding[0], k);
      }
    } catch (error: any) {
      logger.error("Error retrieving chunks:", error);
      throw new Error(`Failed to retrieve: ${error.message}`);
    }
  }

  private async retrieveFromPinecone(
    queryEmbedding: number[],
    topK: number,
  ): Promise<RetrievalResult[]> {
    const index = this.pinecone!.index(this.indexName);

    const queryResponse = await index.query({
      vector: queryEmbedding,
      topK,
      includeMetadata: true,
    });

    return queryResponse.matches.map((match) => ({
      docId: match.metadata?.docId as string,
      chunk: match.metadata?.text as string,
      score: match.score || 0,
      source: match.metadata?.title as string,
      metadata: match.metadata,
    }));
  }

  private retrieveLocally(
    queryEmbedding: number[],
    topK: number,
  ): RetrievalResult[] {
    const allVectors: Array<{ id: string; values: number[]; metadata: any }> =
      [];

    // Collect all vectors from local store
    for (const vectors of this.localStore.values()) {
      allVectors.push(...vectors);
    }

    // Calculate cosine similarity for each vector
    const scored = allVectors.map((vector) => ({
      vector,
      score: this.cosineSimilarity(queryEmbedding, vector.values),
    }));

    // Sort by score and take top K
    scored.sort((a, b) => b.score - a.score);
    const topResults = scored.slice(0, topK);

    return topResults.map((result) => ({
      docId: result.vector.metadata.docId,
      chunk: result.vector.metadata.text,
      score: result.score,
      source: result.vector.metadata.title,
      metadata: result.vector.metadata,
    }));
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }
}

export default new VectorStoreClient();
