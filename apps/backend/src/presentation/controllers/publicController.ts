// Public Status Page Controller (no authentication)
import { Router } from 'express';
import { PrismaUserRepository, PrismaTargetRepository } from '../../infrastructure/repositories/index.js';

const router = Router();

const userRepository = new PrismaUserRepository();
const targetRepository = new PrismaTargetRepository();

// Public status page for a user's monitored services.
router.get('/status/:userId', async (req, res, next) => {
  try {
    const { userId } = req.params;
    const user = await userRepository.findById(userId);

    if (!user) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Status page not found' },
      });
      return;
    }

    const targets = (await targetRepository.findByUserId(userId)).filter((t) => t.enabled);

    res.json({
      success: true,
      data: {
        title: `${user.name}`,
        generatedAt: new Date().toISOString(),
        services: targets.map((t) => ({
          name: t.name,
          status: t.status,
          lastCheckedAt: t.lastCheckedAt,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});

export { router as publicRouter };
