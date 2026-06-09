const authService = require('../services/auth.service');

class AuthController {
  async register(req, res) {
    try {
      const { username, email, password, role } = req.body;
      if (!username || !email || !password) {
        return res.status(400).json({ message: 'Please provide username, email, and password' });
      }

      const { token, role: userRole } = await authService.register({ username, email, password, role: role || 'user' });
      res.status(201).json({ message: 'User registered successfully', token, role: userRole });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ message: 'Please provide email and password' });
      }

      const { token, role } = await authService.login(email, password);
      res.json({ message: 'Logged in successfully', token, role });
    } catch (error) {
      res.status(401).json({ message: error.message });
    }
  }
}

module.exports = new AuthController();
