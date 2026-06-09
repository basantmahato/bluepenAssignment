const slotService = require('../services/slot.service');

class SlotController {
  async createSlot(req, res) {
    try {
      // Ensure user is a provider
      if (req.user.role !== 'provider') {
        return res.status(403).json({ message: 'Only providers can create slots' });
      }

      const { startTime, endTime } = req.body;
      if (!startTime || !endTime) {
        return res.status(400).json({ message: 'Please provide startTime and endTime' });
      }

      const slot = await slotService.createSlot(req.user.id, startTime, endTime);
      res.status(201).json({ message: 'Slot created successfully', slot });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  async getAvailableSlots(req, res) {
    try {
      // E.g., ?providerId=123&startDate=2023-10-01&endDate=2023-10-31
      const filters = {
        providerId: req.query.providerId,
        startDate: req.query.startDate,
        endDate: req.query.endDate,
      };

      // Pagination setup (assuming basic array slicing for now, could be integrated into DB query)
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const offset = (page - 1) * limit;

      const slots = await slotService.getAvailableSlots(filters);
      
      const paginatedSlots = slots.slice(offset, offset + limit);

      res.json({
        slots: paginatedSlots,
        total: slots.length,
        page,
        limit,
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  async getMySlots(req, res) {
    try {
      if (req.user.role !== 'provider') {
        return res.status(403).json({ message: 'Only providers can view their slots' });
      }
      
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const offset = (page - 1) * limit;

      const allSlots = await slotService.getMySlots(req.user.id);
      const paginatedSlots = allSlots.slice(offset, offset + limit);

      res.json({
        slots: paginatedSlots,
        total: allSlots.length,
        page,
        limit,
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
}

module.exports = new SlotController();
