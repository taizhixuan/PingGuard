// Health Check Scheduler - Background cron job
import cron from 'node-cron';
import { config } from '../../config.js';
import { PrismaTargetRepository, PrismaHealthCheckRepository, PrismaAlertRepository, PrismaIncidentRepository } from '../repositories/index.js';
import { NotificationRouterService } from '../services/NotificationRouterService.js';
import { HealthCheckService } from '../../application/services/HealthCheckService.js';

let isRunning = false;

export function startHealthCheckScheduler(): void {
  // Scheduler tick frequency; per-target checkIntervalSeconds gates actual checks.
  const interval = process.env.DEFAULT_CHECK_INTERVAL ?? '* * * * *';

  if (!cron.validate(interval)) {
    console.error(`[Scheduler] Invalid cron expression: ${interval}`);
    return;
  }

  console.log(`[Scheduler] Health check scheduler started with interval: ${interval}`);

  cron.schedule(interval, async () => {
    if (isRunning) {
      console.log('[Scheduler] Previous health check still running, skipping...');
      return;
    }

    isRunning = true;
    const startTime = Date.now();

    try {
      console.log('[Scheduler] Running health checks...');

      const targetRepository = new PrismaTargetRepository();
      const healthCheckRepository = new PrismaHealthCheckRepository();
      const alertRepository = new PrismaAlertRepository();
      const incidentRepository = new PrismaIncidentRepository();
      const notificationService = new NotificationRouterService();
      const healthCheckService = new HealthCheckService(
        targetRepository,
        healthCheckRepository,
        alertRepository,
        notificationService,
        incidentRepository,
        { requestTimeout: config.healthCheck.defaultTimeout }
      );

      const results = await healthCheckService.checkDueTargets();

      const duration = Date.now() - startTime;
      const successCount = results.filter((r) => r.healthCheck.healthy).length;
      const alertCount = results.filter((r) => r.shouldAlert).length;

      console.log(
        `[Scheduler] Completed in ${duration}ms - ${successCount}/${results.length} healthy, ${alertCount} alerts`
      );
    } catch (error) {
      console.error('[Scheduler] Health check failed:', error);
    } finally {
      isRunning = false;
    }
  });
}

export function stopHealthCheckScheduler(): void {
  console.log('[Scheduler] Health check scheduler stopped');
}
