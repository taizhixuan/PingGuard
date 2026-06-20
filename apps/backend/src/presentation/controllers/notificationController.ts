// Notification Preferences Controller
import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware, type AuthRequest } from '../middleware/index.js';
import { AppError } from '../middleware/errorHandler.js';
import { prisma } from '../../infrastructure/database/prisma.js';
import { NotificationRouterService } from '../../infrastructure/services/NotificationRouterService.js';

const router = Router();

const VALID_CHANNELS = ['DISCORD', 'EMAIL', 'SLACK', 'PAGERDUTY'];

const updatePreferencesSchema = z.object({
  channel: z.enum(['DISCORD', 'EMAIL', 'SLACK', 'PAGERDUTY']),
  enabled: z.boolean().optional(),
  config: z.object({
    webhookUrl: z.string().url().optional(),
    email: z.string().email().optional(),
    channelId: z.string().optional(),
    routingKey: z.string().optional(),
  }).optional(),
});

router.use(authMiddleware);

// Get all notification preferences
router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const userId = req.userId!;

    const preferences = await prisma.notificationPreference.findMany({
      where: { userId },
    });

    res.json({
      success: true,
      data: preferences,
    });
  } catch (error) {
    next(error);
  }
});

// Update notification preference
router.put('/', async (req: AuthRequest, res, next) => {
  try {
    const userId = req.userId!;
    const parsed = updatePreferencesSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError(400, 'Invalid request body');
    }

    const { channel, enabled, config } = parsed.data;

    const preference = await prisma.notificationPreference.upsert({
      where: {
        userId_channel: {
          userId,
          channel,
        },
      },
      create: {
        userId,
        channel,
        enabled: enabled ?? true,
        config: config ?? undefined,
      },
      update: {
        enabled: enabled ?? undefined,
        config: config ?? undefined,
      },
    });

    res.json({
      success: true,
      data: preference,
    });
  } catch (error) {
    next(error);
  }
});

// Delete notification preference
router.delete('/:channel', async (req: AuthRequest, res, next) => {
  try {
    const userId = req.userId!;
    const { channel } = req.params;

    await prisma.notificationPreference.deleteMany({
      where: {
        userId,
        channel,
      },
    });

    res.json({
      success: true,
      message: 'Notification preference deleted',
    });
  } catch (error) {
    next(error);
  }
});

// Send a test notification to a single channel using the user's saved config.
router.post('/test', async (req: AuthRequest, res, next) => {
  try {
    const userId = req.userId!;
    const channel = String(req.body?.channel ?? '');
    if (!VALID_CHANNELS.includes(channel)) {
      throw new AppError(400, 'Invalid channel');
    }
    const sent = await new NotificationRouterService().sendTest(userId, channel);
    if (!sent) {
      throw new AppError(400, `${channel} is not configured`);
    }
    res.json({ success: true, message: 'Test notification sent' });
  } catch (error) {
    next(error);
  }
});

export { router as notificationRouter };
