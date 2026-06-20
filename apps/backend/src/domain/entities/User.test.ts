// Tests: User Entity
import { describe, it, expect, beforeEach } from 'vitest';
import { User } from '../../domain/entities/User.js';

describe('User Entity', () => {
  it('should create a user with USER role', () => {
    const user = User.create({
      email: 'test@example.com',
      name: 'Test User',
      passwordHash: 'hashed-password',
    });

    expect(user.id).toBeDefined();
    expect(user.email).toBe('test@example.com');
    expect(user.name).toBe('Test User');
    expect(user.role).toBe('USER');
    expect(user.passwordHash).toBe('hashed-password');
  });

  it('should create a user with ADMIN role', () => {
    const user = User.create({
      email: 'admin@example.com',
      name: 'Admin User',
      passwordHash: 'hashed-password',
      role: 'ADMIN',
    });

    expect(user.role).toBe('ADMIN');
  });

  it('should check if user is admin', () => {
    const adminUser = User.create({
      email: 'admin@example.com',
      name: 'Admin User',
      passwordHash: 'hashed-password',
      role: 'ADMIN',
    });

    const regularUser = User.create({
      email: 'user@example.com',
      name: 'Regular User',
      passwordHash: 'hashed-password',
    });

    expect(adminUser.isAdmin()).toBe(true);
    expect(regularUser.isAdmin()).toBe(false);
  });

  it('should update profile with email and name', () => {
    const user = User.create({
      email: 'original@example.com',
      name: 'Original Name',
      passwordHash: 'hashed-password',
    });

    user.updateProfile({
      name: 'New Name',
      email: 'new@example.com',
    });

    expect(user.name).toBe('New Name');
    expect(user.email).toBe('new@example.com');
  });

  it('should update profile with name only', () => {
    const user = User.create({
      email: 'test@example.com',
      name: 'Original Name',
      passwordHash: 'hashed-password',
    });

    user.updateProfile({ name: 'New Name' });

    expect(user.name).toBe('New Name');
    expect(user.email).toBe('test@example.com');
  });

  it('should serialize to public JSON without password', () => {
    const user = User.create({
      email: 'test@example.com',
      name: 'Test User',
      passwordHash: 'secret-hash',
    });

    const json = user.toPublicJSON();

    expect(json).toEqual({
      id: user.id,
      email: 'test@example.com',
      name: 'Test User',
      role: 'USER',
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });
    expect((json as any).passwordHash).toBeUndefined();
  });

  it('should have a valid UUID', () => {
    const user = User.create({
      email: 'test@example.com',
      name: 'Test User',
      passwordHash: 'hashed-password',
    });

    // UUID format: 8-4-4-4-12
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    expect(user.id).toMatch(uuidRegex);
  });
});
