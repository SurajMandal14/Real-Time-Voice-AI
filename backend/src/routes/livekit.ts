import { Router, Request, Response } from "express";
import livekitOrchestrator from "../services/livekit-orchestrator";
import logger from "../utils/logger";

const router = Router();

// Generate access token for LiveKit room
router.post("/token", async (req: Request, res: Response) => {
  try {
    const { roomName, participantName } = req.body;

    if (!roomName || !participantName) {
      return res
        .status(400)
        .json({ error: "roomName and participantName are required" });
    }

    const token = await livekitOrchestrator.generateToken(
      roomName,
      participantName,
    );

    logger.info("Generated token", {
      token: token.substring(0, 20) + "...",
    });

    res.json({
      token,
      wsUrl: process.env.LIVEKIT_WS_URL,
    });
  } catch (error: any) {
    logger.error("Token generation error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Create a new room
router.post("/room", async (req: Request, res: Response) => {
  try {
    const { roomName } = req.body;

    if (!roomName) {
      return res.status(400).json({ error: "roomName is required" });
    }

    const room = await livekitOrchestrator.createRoom(roomName);

    res.json({ room });
  } catch (error: any) {
    logger.error("Room creation error:", error);
    res.status(500).json({ error: error.message });
  }
});

// List all active rooms
router.get("/rooms", async (req: Request, res: Response) => {
  try {
    const rooms = await livekitOrchestrator.listRooms();
    res.json({ rooms });
  } catch (error: any) {
    logger.error("List rooms error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Delete a room
router.delete("/room/:roomName", async (req: Request, res: Response) => {
  try {
    const { roomName } = req.params;
    await livekitOrchestrator.deleteRoom(roomName);
    res.json({ status: "ok", message: "Room deleted" });
  } catch (error: any) {
    logger.error("Room deletion error:", error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
