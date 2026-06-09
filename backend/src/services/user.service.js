const db = require('../config/database');
const { users } = require('../db/schema');
const { eq } = require('drizzle-orm');

class UserService {
  async createUser(userData) {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async getUserById(id) {
    const [user] = await db.select({
      id: users.id,
      username: users.username,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt
    }).from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email) {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getAllUsers() {
    return await db.select({
      id: users.id,
      username: users.username,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt
    }).from(users);
  }
}

module.exports = new UserService();
