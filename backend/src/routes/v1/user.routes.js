const express = require('express');
const userController = require('../../controllers/user.controller');
const authMiddleware = require('../../middleware/auth.middleware');

const router = express.Router();

// Protected routes
router.use(authMiddleware);

router.get('/profile', userController.getProfile);
router.get('/', userController.getAllUsers);

module.exports = router;
