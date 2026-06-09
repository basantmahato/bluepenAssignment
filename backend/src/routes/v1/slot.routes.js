const express = require('express');
const slotController = require('../../controllers/slot.controller');
const authMiddleware = require('../../middleware/auth.middleware');

const router = express.Router();

// Public / Authenticated route to view available slots
router.get('/', slotController.getAvailableSlots);

// Protected route for providers to create slots
router.use(authMiddleware);
router.get('/me', slotController.getMySlots);
router.post('/', slotController.createSlot);

module.exports = router;
