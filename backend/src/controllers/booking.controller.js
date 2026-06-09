const bookingService = require('../services/booking.service');

class BookingController {
  async bookSlot(req, res) {
    try {
      const { slotId } = req.body;
      if (!slotId) {
        return res.status(400).json({ message: 'Please provide slotId' });
      }

      const booking = await bookingService.bookSlot(req.user.id, slotId);
      res.status(201).json({ message: 'Slot booked successfully', booking });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async getMyBookings(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const offset = (page - 1) * limit;

      const bookings = await bookingService.getMyBookings(req.user.id);
      
      const paginatedBookings = bookings.slice(offset, offset + limit);

      res.json({
        bookings: paginatedBookings,
        total: bookings.length,
        page,
        limit,
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  async cancelBooking(req, res) {
    try {
      const { id } = req.params;
      const result = await bookingService.cancelBooking(req.user.id, id);
      res.json(result);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async rescheduleBooking(req, res) {
    try {
      const { id } = req.params;
      const { newSlotId } = req.body;
      
      if (!newSlotId) {
        return res.status(400).json({ message: 'Please provide newSlotId' });
      }

      const booking = await bookingService.rescheduleBooking(req.user.id, id, newSlotId);
      res.json({ message: 'Booking rescheduled successfully', booking });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
}

module.exports = new BookingController();
