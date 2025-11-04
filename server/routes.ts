import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { insertUserSchema, insertEventSchema, insertSwapRequestSchema } from "@shared/schema";
import { z } from "zod";

const JWT_SECRET = process.env.SESSION_SECRET || "your-secret-key-change-in-production";

interface AuthRequest extends Express.Request {
  userId?: string;
}

function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }

  jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
    if (err) {
      return res.status(403).json({ error: "Invalid or expired token" });
    }
    req.userId = decoded.userId;
    next();
  });
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const data = insertUserSchema.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(data.email);
      if (existingUser) {
        return res.status(400).json({ error: "Email already registered" });
      }

      const hashedPassword = await bcrypt.hash(data.password, 10);
      const user = await storage.createUser({
        ...data,
        password: hashedPassword,
      });

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
      
      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: "Email and password required" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
      
      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/events", authenticateToken, async (req: any, res) => {
    try {
      const events = await storage.getEventsByUserId(req.userId);
      res.json(events);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/events", authenticateToken, async (req: any, res) => {
    try {
      const data = insertEventSchema.parse(req.body);
      const eventData = {
        ...data,
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
      };
      const event = await storage.createEvent(req.userId, eventData);
      res.json(event);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.patch("/api/events/:id/status", authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!["BUSY", "SWAPPABLE", "SWAP_PENDING"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }

      const event = await storage.getEvent(id);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }

      if (event.userId !== req.userId) {
        return res.status(403).json({ error: "Not authorized" });
      }

      const updated = await storage.updateEventStatus(id, status);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/swappable-slots", authenticateToken, async (req: any, res) => {
    try {
      const slots = await storage.getSwappableSlots(req.userId);
      res.json(slots);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/swap-request", authenticateToken, async (req: any, res) => {
    try {
      const { mySlotId, theirSlotId } = req.body;

      if (!mySlotId || !theirSlotId) {
        return res.status(400).json({ error: "Both slot IDs are required" });
      }

      const mySlot = await storage.getEvent(mySlotId);
      const theirSlot = await storage.getEvent(theirSlotId);

      if (!mySlot || !theirSlot) {
        return res.status(404).json({ error: "One or both slots not found" });
      }

      if (mySlot.userId !== req.userId) {
        return res.status(403).json({ error: "You don't own the offered slot" });
      }

      if (mySlot.status !== "SWAPPABLE" || theirSlot.status !== "SWAPPABLE") {
        return res.status(400).json({ error: "Both slots must be swappable" });
      }

      await storage.updateEventStatus(mySlotId, "SWAP_PENDING");
      await storage.updateEventStatus(theirSlotId, "SWAP_PENDING");

      const swapRequest = await storage.createSwapRequest(
        req.userId,
        theirSlot.userId,
        {
          requesterSlotId: mySlotId,
          recipientSlotId: theirSlotId,
        }
      );

      res.json(swapRequest);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/swap-response/:requestId", authenticateToken, async (req: any, res) => {
    try {
      const { requestId } = req.params;
      const { accepted } = req.body;

      if (typeof accepted !== "boolean") {
        return res.status(400).json({ error: "Accepted must be a boolean" });
      }

      const swapRequest = await storage.getSwapRequest(requestId);
      if (!swapRequest) {
        return res.status(404).json({ error: "Swap request not found" });
      }

      if (swapRequest.recipientId !== req.userId) {
        return res.status(403).json({ error: "Not authorized" });
      }

      if (swapRequest.status !== "PENDING") {
        return res.status(400).json({ error: "Swap request already processed" });
      }

      if (accepted) {
        const requesterSlot = await storage.getEvent(swapRequest.requesterSlotId);
        const recipientSlot = await storage.getEvent(swapRequest.recipientSlotId);

        if (!requesterSlot || !recipientSlot) {
          return res.status(404).json({ error: "One or both slots not found" });
        }

        await storage.updateEventOwner(swapRequest.requesterSlotId, swapRequest.recipientId);
        await storage.updateEventOwner(swapRequest.recipientSlotId, swapRequest.requesterId);
        
        await storage.updateEventStatus(swapRequest.requesterSlotId, "BUSY");
        await storage.updateEventStatus(swapRequest.recipientSlotId, "BUSY");
        
        await storage.updateSwapRequestStatus(requestId, "ACCEPTED");
      } else {
        await storage.updateEventStatus(swapRequest.requesterSlotId, "SWAPPABLE");
        await storage.updateEventStatus(swapRequest.recipientSlotId, "SWAPPABLE");
        
        await storage.updateSwapRequestStatus(requestId, "REJECTED");
      }

      const updated = await storage.getSwapRequest(requestId);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/swap-requests/incoming", authenticateToken, async (req: any, res) => {
    try {
      const requests = await storage.getIncomingSwapRequests(req.userId);
      res.json(requests);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/swap-requests/outgoing", authenticateToken, async (req: any, res) => {
    try {
      const requests = await storage.getOutgoingSwapRequests(req.userId);
      res.json(requests);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
