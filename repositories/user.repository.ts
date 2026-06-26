import { db } from "@/lib/db";
import { User, Prisma } from "@/app/generated/prisma/client";

export class UserRepository {
  /**
   * Find a user record by email address.
   */
  async findByEmail(email: string): Promise<User | null> {
    return db.user.findUnique({
      where: { email },
    });
  }

  /**
   * Find a user record by ID.
   */
  async findById(id: string): Promise<User | null> {
    return db.user.findUnique({
      where: { id },
    });
  }

  /**
   * Create a new user record in the database.
   */
  async createUser(data: Prisma.UserCreateInput): Promise<User> {
    return db.user.create({
      data,
    });
  }
}

export const userRepository = new UserRepository();
