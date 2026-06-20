// Alert Controller
import { Router } from 'express';
import { PrismaAlertRepository } from '../../infrastructure/repositories/PrismaAlertRepository.js';
import { authMiddleware, type AuthRequest } from '../middleware/index.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

const alertRepository = new PrismaAlertRepository();

router.use(authMiddleware);

router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const userId = req.userId!;
    const status = req.query.status as 'PENDING' | 'ACKNOWLEDGED' | 'RESOLVED' | undefined;
    const alerts = await alertRepository.findByUserId(userId, status);

    res.json({
      success: true,
      data: alerts.map((a) => a.toJSON()),
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id/acknowledge', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;
    const alert = await alertRepository.findById(id);

    if (!alert) {
      throw new AppError(404, 'Alert not found');
    }

    if (alert.userId !== userId) {
      throw new AppError(403, 'Unauthorized');
    }

    alert.acknowledge(userId);
    await alertRepository.update(alert);

    res.json({
      success: true,
      data: alert.toJSON(),
    });
  } catch (error) {
    next(error);
  }
});

router.get('/pending', async (req: AuthRequest, res, next) => {
  try {
    const userId = req.userId!;
    const alerts = await alertRepository.findPending();
    const userAlerts = alerts.filter((a) => a.userId === userId);

    res.json({
      success: true,
      data: userAlerts.map((a) => a.toJSON()),
    });
  } catch (error) {
    next(error);
  }
});

export { router as alertRouter };
