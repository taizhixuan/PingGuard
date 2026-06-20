// Use Case: Register User
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import type { IUserRepository } from '../../interfaces/repositories/IUserRepository.js';
import { User } from '../../../domain/entities/index.js';
import { config } from '../../../config.js';
import type { CreateUserInput } from '@pingguard/shared';

export interface RegisterResult {
  success: boolean;
  user?: { id: string; email: string; name: string };
  token?: string;
  error?: string;
}

export class RegisterUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(input: CreateUserInput): Promise<RegisterResult> {
    try {
      const existingUser = await this.userRepository.findByEmail(input.email);
      if (existingUser) {
        return { success: false, error: 'Email already registered' };
      }

      const passwordHash = await bcrypt.hash(input.password, 12);

      const user = User.create({
        email: input.email,
        name: input.name,
        passwordHash,
        role: 'USER',
      });

      await this.userRepository.save(user);

      const token = this.generateToken(user.id);

      return {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
        token,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Registration failed',
      };
    }
  }

  private generateToken(userId: string): string {
    // Sign a real HS256 JWT with the same secret authMiddleware verifies against.
    return jwt.sign({ userId }, config.jwtSecret, { expiresIn: '7d' });
  }
}
