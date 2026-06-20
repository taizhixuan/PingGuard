// Stats Controller
import { Router } from 'express';
import { PrismaTargetRepository, PrismaHealthCheckRepository, PrismaIncidentRepository } from '../../infrastructure/repositories/index.js';
import { GetUptimeStatsUseCase } from '../../application/use-cases/stats/GetUptimeStatsUseCase.js';
import { authMiddleware, type AuthRequest } from '../middleware/index.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

const targetRepository = new PrismaTargetRepository();
const healthCheckRepository = new PrismaHealthCheckRepository();
const incidentRepository = new PrismaIncidentRepository();
const getUptimeStatsUseCase = new GetUptimeStatsUseCase(healthCheckRepository, incidentRepository);

router.use(authMiddleware);

router.get('/targets/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const { period = '24h' } = req.query;

    const target = await targetRepository.findById(id);

    if (!target) {
      throw new AppError(404, 'Target not found');
    }

    if (target.userId !== req.userId) {
      throw new AppError(403, 'Unauthorized');
    }

    const validPeriods = ['24h', '7d', '30d'];
    const periodValue = validPeriods.includes(period as string) ? period : '24h';

    const stats = await getUptimeStatsUseCase.execute(
      target.id,
      target.name,
      periodValue as '24h' | '7d' | '30d' | 'custom'
    );

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/overview', async (req: AuthRequest, res, next) => {
  try {
    const userId = req.userId!;
    const targets = await targetRepository.findByUserId(userId);

    const stats = await Promise.all(
      targets.map(async (target) => {
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const healthStats = await healthCheckRepository.getStats(target.id, oneDayAgo);
        const recentChecks = await healthCheckRepository.findByTargetId(target.id, 10);

        return {
          targetId: target.id,
          name: target.name,
          url: target.url,
          status: target.status,
          uptime: healthStats.totalChecks > 0
            ? Math.round((healthStats.successfulChecks / healthStats.totalChecks) * 10000) / 100
            : 100,
          avgLatency: Math.round(healthStats.avgLatencyMs),
          checks: healthStats.totalChecks,
          failures: healthStats.failedChecks,
          lastCheck: recentChecks[0]?.checkedAt ?? null,
        };
      })
    );

    const totalTargets = stats.length;
    const healthyTargets = stats.filter((s) => s.status === 'UP').length;
    const avgUptime = totalTargets > 0
      ? Math.round(stats.reduce((sum, s) => sum + s.uptime, 0) / totalTargets)
      : 100;

    res.json({
      success: true,
      data: {
        summary: {
          totalTargets,
          healthyTargets,
          avgUptime,
        },
        targets: stats,
      },
    });
  } catch (error) {
    next(error);
  }
});

export { router as statsRouter };
