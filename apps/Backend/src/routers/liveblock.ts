import express, { Request, Response } from "express";
import { Liveblocks } from "@liveblocks/node";
import { db } from "../prismalib/prisma";
import { v4 as uuidv4 } from 'uuid';

const live = express.Router();
//@ts-ignore
live.post("/api/liveblocks-auth", async (req: Request, res: Response) => {
  try {
    const { userId, roomId } = req.body;
    if (!userId || !roomId) {
      return res.status(400).json({ error: "userId and roomId are required" });
    }
    const user = await db.user.findUnique({ where: { clerkId: userId }});
    if (!user) {
      return res.status(403).json({ error: "User not found" });
    }
    const hasRoom = await db.board.findUnique({ where: { roomId:roomId}});
    if (hasRoom) {
      console.log("User has access to the room");
    } else {
      return res.status(403).json({ error: "Wrong Code Meeting Don't Exist" });
    }
    const mockToken = uuidv4(); // or use any other token generation method
    
    return res.status(200).json({ 
      token: mockToken,
      user: {
        id: user.clerkId,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error("Liveblocks Auth Error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default live;
