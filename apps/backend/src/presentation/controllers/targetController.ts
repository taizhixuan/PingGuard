// Target Controller
import { Router } from 'express';
import { PrismaTargetRepository, PrismaHealthCheckRepository, PrismaAlertRepository, PrismaIncidentRepository } from '../../infrastructure/repositories/index.js';
import { CreateTargetUseCase, UpdateTargetUseCase, DeleteTargetUseCase, GetTargetUseCase } from '../../application/use-cases/targets/index.js';
import { HealthCheckService } from '../../application/services/HealthCheckService.js';
import { NotificationRouterService } from '../../infrastructure/services/NotificationRouterService.js';
import { config } from '../../config.js';
import { authMiddleware, type AuthRequest } from '../middleware/index.js';
import { AppError } from '../middleware/errorHandler.js';
import { createTargetSchema } from '@pingguard/shared';

const router = Router();

const targetRepository = new PrismaTargetRepository();
const healthCheckRepository = new PrismaHealthCheckRepository();
const alertRepository = new PrismaAlertRepository();
const incidentRepository = new PrismaIncidentRepository();
const createTargetUseCase = new CreateTargetUseCase(targetRepository);
const updateTargetUseCase = new UpdateTargetUseCase(targetRepository);
const deleteTargetUseCase = new DeleteTargetUseCase(targetRepository);
const getTargetUseCase = new GetTargetUseCase(targetRepository, healthCheckRepository);
const healthCheckService = new HealthCheckService(
  targetRepository,
  healthCheckRepository,
  alertRepository,
  new NotificationRouterService(),
  incidentRepository,
  { requestTimeout: config.healthCheck.defaultTimeout },
);

router.use(authMiddleware);

router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const userId = req.userId!;
    const targets = await targetRepository.findByUserId(userId);

    res.json({
      success: true,
      data: targets.map((t) => t.toJSON()),
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req: AuthRequest, res, next) => {
  try {
    const userId = req.userId!;
    const validated = createTargetSchema.parse(req.body);
    const result = await createTargetUseCase.execute({ ...validated, userId });

    if (!result.success) {
      throw new AppError(400, result.error ?? 'Failed to create target');
    }

    res.status(201).json({
      success: true,
      data: result.target!.toJSON(),
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;
    const result = await getTargetUseCase.execute(id, userId);

    if (!result.success) {
      throw new AppError(404, result.error ?? 'Target not found');
    }

    res.json({
      success: true,
      data: result.target!.toJSON(),
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;
    const result = await updateTargetUseCase.execute(id, userId, req.body);

    if (!result.success) {
      throw new AppError(404, result.error ?? 'Failed to update target');
    }

    res.json({
      success: true,
      data: result.target!.toJSON(),
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;
    const result = await deleteTargetUseCase.execute(id, userId);

    if (!result.success) {
      throw new AppError(404, result.error ?? 'Failed to delete target');
    }

    res.json({
      success: true,
      message: 'Target deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

// Manually run a health check now (used by the dashboard "trigger check").
router.post('/:id/check', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;
    const result = await getTargetUseCase.execute(id, userId);

    if (!result.success || !result.target) {
      throw new AppError(404, result.error ?? 'Target not found');
    }

    const checkResult = await healthCheckService.checkTarget(result.target);

    res.json({
      success: true,
      data: {
        targetId: id,
        healthy: checkResult.healthCheck.healthy,
        statusCode: checkResult.healthCheck.statusCode,
        latencyMs: checkResult.healthCheck.latencyMs,
        status: checkResult.target.status,
      },
    });
  } catch (error) {
    next(error);
  }
});

export { router as targetRouter };
