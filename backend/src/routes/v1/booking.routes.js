const express = require('express');
const bookingController = require('../../controllers/booking.controller');
const authMiddleware = require('../../middleware/auth.middleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/', bookingController.bookSlot);
router.get('/', bookingController.getMyBookings);
router.put('/:id/cancel', bookingController.cancelBooking);
router.put('/:id/reschedule', bookingController.rescheduleBooking);

module.exports = router;
