// Metrics Controller
import { Router } from 'express';
import { PrismaTargetRepository, PrismaHealthCheckRepository } from '../../infrastructure/repositories/index.js';
import { authMiddleware, type AuthRequest } from '../middleware/index.js';

const router = Router();

const targetRepository = new PrismaTargetRepository();
const healthCheckRepository = new PrismaHealthCheckRepository();

router.get('/json', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const userId = req.userId!;
    const targets = await targetRepository.findByUserId(userId);

    const metrics = await Promise.all(
      targets.map(async (target) => {
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const stats = await healthCheckRepository.getStats(target.id, oneDayAgo);
        const recentChecks = await healthCheckRepository.findByTargetId(target.id, 1);

        return {
          targetId: target.id,
          name: target.name,
          url: target.url,
          status: target.status,
          uptimePercentage: stats.totalChecks > 0
            ? Math.round((stats.successfulChecks / stats.totalChecks) * 10000) / 100
            : 100,
          avgLatencyMs: Math.round(stats.avgLatencyMs),
          lastCheckAt: recentChecks[0]?.checkedAt ?? null,
        };
      })
    );

    res.json({
      success: true,
      data: metrics,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/prometheus', async (_req, res) => {
  try {
    const targets = await targetRepository.findAll();

    const lines: string[] = [];

    for (const target of targets) {
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const stats = await healthCheckRepository.getStats(target.id, oneDayAgo);

      lines.push(`# HELP pingguard_uptime_percentage Uptime percentage for target`);
      lines.push(`# TYPE pingguard_uptime_percentage gauge`);
      lines.push(`pingguard_uptime_percentage{target="${target.name}",url="${target.url}"} ${stats.totalChecks > 0 ? stats.successfulChecks / stats.totalChecks : 1}`);

      lines.push(`# HELP pingguard_latency_ms Average latency in milliseconds`);
      lines.push(`# TYPE pingguard_latency_ms gauge`);
      lines.push(`pingguard_latency_ms{target="${target.name}",url="${target.url}"} ${stats.avgLatencyMs}`);

      lines.push(`# HELP pingguard_status Target status (1=up, 0=down)`);
      lines.push(`# TYPE pingguard_status gauge`);
      lines.push(`pingguard_status{target="${target.name}",url="${target.url}"} ${target.status === 'UP' ? 1 : 0}`);
    }

    res.set('Content-Type', 'text/plain');
    res.send(lines.join('\n'));
  } catch {
    res.status(500).send('Error collecting metrics');
  }
});

export { router as metricsRouter };
