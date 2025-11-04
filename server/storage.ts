import { type User, type InsertUser, type Event, type InsertEvent, type SwapRequest, type InsertSwapRequest } from "@shared/schema";
import { db } from "./db";
import { users, events, swapRequests } from "@shared/schema";
import { eq, and, or } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getEventsByUserId(userId: string): Promise<Event[]>;
  getEvent(id: string): Promise<Event | undefined>;
  createEvent(userId: string, event: InsertEvent): Promise<Event>;
  updateEventStatus(id: string, status: "BUSY" | "SWAPPABLE" | "SWAP_PENDING"): Promise<Event | undefined>;
  updateEventOwner(id: string, newUserId: string): Promise<Event | undefined>;
  
  getSwappableSlots(excludeUserId: string): Promise<(Event & { ownerName: string })[]>;
  
  createSwapRequest(requesterId: string, recipientId: string, data: InsertSwapRequest): Promise<SwapRequest>;
  getSwapRequest(id: string): Promise<SwapRequest | undefined>;
  getIncomingSwapRequests(userId: string): Promise<(SwapRequest & { requesterName: string; requesterSlot: Event; recipientSlot: Event })[]>;
  getOutgoingSwapRequests(userId: string): Promise<(SwapRequest & { recipientName: string; requesterSlot: Event; recipientSlot: Event })[]>;
  updateSwapRequestStatus(id: string, status: "PENDING" | "ACCEPTED" | "REJECTED"): Promise<SwapRequest | undefined>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async getEventsByUserId(userId: string): Promise<Event[]> {
    return await db.select().from(events).where(eq(events.userId, userId));
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const result = await db.select().from(events).where(eq(events.id, id));
    return result[0];
  }

  async createEvent(userId: string, event: InsertEvent): Promise<Event> {
    const result = await db.insert(events).values({ ...event, userId }).returning();
    return result[0];
  }

  async updateEventStatus(id: string, status: "BUSY" | "SWAPPABLE" | "SWAP_PENDING"): Promise<Event | undefined> {
    const result = await db.update(events).set({ status }).where(eq(events.id, id)).returning();
    return result[0];
  }

  async updateEventOwner(id: string, newUserId: string): Promise<Event | undefined> {
    const result = await db.update(events).set({ userId: newUserId }).where(eq(events.id, id)).returning();
    return result[0];
  }

  async getSwappableSlots(excludeUserId: string): Promise<(Event & { ownerName: string })[]> {
    const result = await db
      .select({
        id: events.id,
        userId: events.userId,
        title: events.title,
        startTime: events.startTime,
        endTime: events.endTime,
        status: events.status,
        ownerName: users.name,
      })
      .from(events)
      .innerJoin(users, eq(events.userId, users.id))
      .where(and(eq(events.status, "SWAPPABLE"), eq(users.id, events.userId)));

    return result.filter(event => event.userId !== excludeUserId);
  }

  async createSwapRequest(requesterId: string, recipientId: string, data: InsertSwapRequest): Promise<SwapRequest> {
    const result = await db.insert(swapRequests).values({
      ...data,
      requesterId,
      recipientId,
    }).returning();
    return result[0];
  }

  async getSwapRequest(id: string): Promise<SwapRequest | undefined> {
    const result = await db.select().from(swapRequests).where(eq(swapRequests.id, id));
    return result[0];
  }

  async getIncomingSwapRequests(userId: string): Promise<(SwapRequest & { requesterName: string; requesterSlot: Event; recipientSlot: Event })[]> {
    const result = await db
      .select({
        id: swapRequests.id,
        requesterId: swapRequests.requesterId,
        recipientId: swapRequests.recipientId,
        requesterSlotId: swapRequests.requesterSlotId,
        recipientSlotId: swapRequests.recipientSlotId,
        status: swapRequests.status,
        createdAt: swapRequests.createdAt,
        requesterName: users.name,
      })
      .from(swapRequests)
      .innerJoin(users, eq(swapRequests.requesterId, users.id))
      .where(and(eq(swapRequests.recipientId, userId), eq(swapRequests.status, "PENDING")));

    const enriched = await Promise.all(
      result.map(async (req) => {
        const requesterSlot = await this.getEvent(req.requesterSlotId);
        const recipientSlot = await this.getEvent(req.recipientSlotId);
        return {
          ...req,
          requesterSlot: requesterSlot!,
          recipientSlot: recipientSlot!,
        };
      })
    );

    return enriched;
  }

  async getOutgoingSwapRequests(userId: string): Promise<(SwapRequest & { recipientName: string; requesterSlot: Event; recipientSlot: Event })[]> {
    const result = await db
      .select({
        id: swapRequests.id,
        requesterId: swapRequests.requesterId,
        recipientId: swapRequests.recipientId,
        requesterSlotId: swapRequests.requesterSlotId,
        recipientSlotId: swapRequests.recipientSlotId,
        status: swapRequests.status,
        createdAt: swapRequests.createdAt,
        recipientName: users.name,
      })
      .from(swapRequests)
      .innerJoin(users, eq(swapRequests.recipientId, users.id))
      .where(and(eq(swapRequests.requesterId, userId), eq(swapRequests.status, "PENDING")));

    const enriched = await Promise.all(
      result.map(async (req) => {
        const requesterSlot = await this.getEvent(req.requesterSlotId);
        const recipientSlot = await this.getEvent(req.recipientSlotId);
        return {
          ...req,
          requesterSlot: requesterSlot!,
          recipientSlot: recipientSlot!,
        };
      })
    );

    return enriched;
  }

  async updateSwapRequestStatus(id: string, status: "PENDING" | "ACCEPTED" | "REJECTED"): Promise<SwapRequest | undefined> {
    const result = await db.update(swapRequests).set({ status }).where(eq(swapRequests.id, id)).returning();
    return result[0];
  }
}

export const storage = new DbStorage();
