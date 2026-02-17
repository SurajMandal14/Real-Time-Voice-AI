import dotenv from "dotenv";
import path from "path";
import fs from "fs";

// Load environment variables FIRST, before any other imports
const envPath = path.resolve(process.cwd(), ".env");
console.log("CWD:", process.cwd());
console.log("Env path:", envPath);
console.log(".env exists:", fs.existsSync(envPath));
dotenv.config({ path: envPath });
console.log("LIVEKIT_API_KEY loaded:", !!process.env.LIVEKIT_API_KEY);
console.log("LIVEKIT_WS_URL loaded:", process.env.LIVEKIT_WS_URL);

// Now import everything else
import express from "express";
import cors from "cors";
import { createServer } from "http";
import logger from "./utils/logger";
import sttRouter from "./routes/stt";
import llmRouter from "./routes/llm";
import ttsRouter from "./routes/tts";
import kbRouter from "./routes/kb";
import livekitRouter from "./routes/livekit";

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/stt", sttRouter);
app.use("/api/llm", llmRouter);
app.use("/api/tts", ttsRouter);
app.use("/api/kb", kbRouter);
app.use("/api/livekit", livekitRouter);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    logger.error("Server error:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  },
);

httpServer.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV}`);
});

export default app;
