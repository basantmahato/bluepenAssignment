const db = require('../config/database');
const { slots } = require('../db/schema');
const { eq, and, gte, lte } = require('drizzle-orm');

class SlotService {
  async createSlot(providerId, startTime, endTime) {
    const [slot] = await db.insert(slots).values({
      providerId,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
    }).returning();
    return slot;
  }

  async getAvailableSlots(filters = {}) {
    let conditions = [eq(slots.isBooked, false)];
    
    if (filters.providerId) {
      conditions.push(eq(slots.providerId, filters.providerId));
    }
    
    if (filters.startDate) {
      conditions.push(gte(slots.startTime, new Date(filters.startDate)));
    }

    if (filters.endDate) {
      conditions.push(lte(slots.endTime, new Date(filters.endDate)));
    }

    return await db.select().from(slots).where(and(...conditions));
  }

  async getMySlots(providerId) {
    return await db.select().from(slots).where(eq(slots.providerId, providerId));
  }
}

module.exports = new SlotService();
