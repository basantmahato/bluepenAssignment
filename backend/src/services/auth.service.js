const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const userService = require('./user.service');

class AuthService {
  async register(userData) {
    const existingUser = await userService.getUserByEmail(userData.email);
    if (existingUser) {
      throw new Error('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const user = await userService.createUser({
      ...userData,
      password: hashedPassword,
    });

    return { token: this.generateToken(user), role: user.role };
  }

  async login(email, password) {
    const user = await userService.getUserByEmail(email);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error('Invalid email or password');
    }

    return { token: this.generateToken(user), role: user.role };
  }

  generateToken(user) {
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
    };
    return jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    });
  }
}

module.exports = new AuthService();
