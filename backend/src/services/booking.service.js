const db = require('../config/database');
const { slots, bookings, users } = require('../db/schema');
const { eq } = require('drizzle-orm');

class BookingService {
  async bookSlot(userId, slotId) {
    return await db.transaction(async (tx) => {
      // 1. Lock the slot row using FOR UPDATE
      const [slot] = await tx.select()
        .from(slots)
        .where(eq(slots.id, slotId))
        .for('update'); // Row-level lock

      if (!slot) {
        throw new Error('Slot not found');
      }

      if (slot.isBooked) {
        throw new Error('Slot is already booked');
      }

      // 2. Mark slot as booked
      await tx.update(slots)
        .set({ isBooked: true, updatedAt: new Date() })
        .where(eq(slots.id, slotId));

      // 3. Create booking
      const [booking] = await tx.insert(bookings).values({
        userId,
        slotId,
        status: 'booked',
      }).returning();

      return booking;
    });
  }

  async getMyBookings(userId) {
    // Join bookings with slots and provider details
    return await db.select({
      bookingId: bookings.id,
      status: bookings.status,
      createdAt: bookings.createdAt,
      slot: {
        id: slots.id,
        startTime: slots.startTime,
        endTime: slots.endTime,
      },
      provider: {
        id: users.id,
        username: users.username,
        email: users.email,
      }
    })
    .from(bookings)
    .innerJoin(slots, eq(bookings.slotId, slots.id))
    .innerJoin(users, eq(slots.providerId, users.id))
    .where(eq(bookings.userId, userId));
  }

  async cancelBooking(userId, bookingId) {
    return await db.transaction(async (tx) => {
      const [booking] = await tx.select().from(bookings).where(eq(bookings.id, bookingId));
      
      if (!booking) {
        throw new Error('Booking not found');
      }

      if (booking.userId !== userId) {
        throw new Error('Unauthorized');
      }

      if (booking.status === 'cancelled') {
        throw new Error('Booking is already cancelled');
      }

      // Update booking status
      await tx.update(bookings)
        .set({ status: 'cancelled', updatedAt: new Date() })
        .where(eq(bookings.id, bookingId));

      // Free up the slot
      await tx.update(slots)
        .set({ isBooked: false, updatedAt: new Date() })
        .where(eq(slots.id, booking.slotId));

      return { message: 'Booking cancelled successfully' };
    });
  }

  async rescheduleBooking(userId, oldBookingId, newSlotId) {
    // Cancel old and book new within a single transaction
    return await db.transaction(async (tx) => {
      // 1. Validate old booking
      const [oldBooking] = await tx.select().from(bookings).where(eq(bookings.id, oldBookingId));
      if (!oldBooking || oldBooking.userId !== userId || oldBooking.status === 'cancelled') {
        throw new Error('Invalid or cancelled existing booking');
      }

      // 2. Lock and validate new slot
      const [newSlot] = await tx.select()
        .from(slots)
        .where(eq(slots.id, newSlotId))
        .for('update');
      
      if (!newSlot || newSlot.isBooked) {
        throw new Error('New slot is not available');
      }

      // 3. Cancel old booking
      await tx.update(bookings)
        .set({ status: 'cancelled', updatedAt: new Date() })
        .where(eq(bookings.id, oldBookingId));

      await tx.update(slots)
        .set({ isBooked: false, updatedAt: new Date() })
        .where(eq(slots.id, oldBooking.slotId));

      // 4. Book new slot
      await tx.update(slots)
        .set({ isBooked: true, updatedAt: new Date() })
        .where(eq(slots.id, newSlotId));

      const [newBooking] = await tx.insert(bookings).values({
        userId,
        slotId: newSlotId,
        status: 'booked',
      }).returning();

      return newBooking;
    });
  }
}

module.exports = new BookingService();
