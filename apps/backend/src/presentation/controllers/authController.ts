// Auth Controller
import { Router } from 'express';
import { PrismaUserRepository } from '../../infrastructure/repositories/PrismaUserRepository.js';
import { RegisterUseCase, LoginUseCase } from '../../application/use-cases/auth/index.js';
import { createUserSchema, loginSchema } from '@pingguard/shared';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

const userRepository = new PrismaUserRepository();
const registerUseCase = new RegisterUseCase(userRepository);
const loginUseCase = new LoginUseCase(userRepository);

router.post('/register', async (req, res, next) => {
  try {
    const validated = createUserSchema.parse(req.body);
    const result = await registerUseCase.execute(validated);

    if (!result.success) {
      throw new AppError(400, result.error ?? 'Registration failed');
    }

    res.status(201).json({
      success: true,
      data: {
        user: result.user,
        token: result.token,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const validated = loginSchema.parse(req.body);
    const result = await loginUseCase.execute(validated.email, validated.password);

    if (!result.success) {
      throw new AppError(401, result.error ?? 'Login failed');
    }

    res.json({
      success: true,
      data: {
        user: result.user,
        token: result.token,
      },
    });
  } catch (error) {
    next(error);
  }
});

export { router as authRouter };
