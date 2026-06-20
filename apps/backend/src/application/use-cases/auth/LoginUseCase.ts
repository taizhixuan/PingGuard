// Use Case: Login
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import type { IUserRepository } from '../../interfaces/repositories/IUserRepository.js';
import { config } from '../../../config.js';

export interface LoginResult {
  success: boolean;
  user?: { id: string; email: string; name: string; role: string };
  token?: string;
  error?: string;
}

export class LoginUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(email: string, password: string): Promise<LoginResult> {
    try {
      const user = await this.userRepository.findByEmail(email);
      if (!user) {
        return { success: false, error: 'Invalid credentials' };
      }

      const isValid = await bcrypt.compare(password, user.passwordHash);
      if (!isValid) {
        return { success: false, error: 'Invalid credentials' };
      }

      const token = this.generateToken(user.id);

      return {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        token,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Login failed',
      };
    }
  }

  private generateToken(userId: string): string {
    // Sign a real HS256 JWT with the same secret authMiddleware verifies against.
    return jwt.sign({ userId }, config.jwtSecret, { expiresIn: '7d' });
  }
}
