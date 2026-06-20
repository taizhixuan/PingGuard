// Prisma Repository: User Repository
import { prisma } from '../database/prisma.js';
import type { IUserRepository } from '../../application/interfaces/repositories/IUserRepository.js';
import { User } from '../../domain/entities/User.js';

export class PrismaUserRepository implements IUserRepository {
  async findById(id: string): Promise<User | null> {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return null;
    return this.mapToEntity(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return null;
    return this.mapToEntity(user);
  }

  async save(user: User): Promise<User> {
    const data = user.toPublicJSON();
    const created = await prisma.user.create({
      data: {
        id: data.id,
        email: data.email,
        name: data.name,
        passwordHash: user.passwordHash,
        role: data.role,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      },
    });
    return this.mapToEntity(created);
  }

  async update(user: User): Promise<User> {
    const data = user.toPublicJSON();
    const updated = await prisma.user.update({
      where: { id: data.id },
      data: {
        email: data.email,
        name: data.name,
        role: data.role,
        updatedAt: data.updatedAt,
      },
    });
    return this.mapToEntity(updated);
  }

  async delete(id: string): Promise<void> {
    await prisma.user.delete({ where: { id } });
  }

  private mapToEntity(data: {
    id: string;
    email: string;
    name: string;
    passwordHash: string;
    role: string;
    createdAt: Date;
    updatedAt: Date;
  }): User {
    return new User({
      id: data.id,
      email: data.email,
      name: data.name,
      passwordHash: data.passwordHash,
      role: data.role as 'ADMIN' | 'USER',
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    });
  }
}
