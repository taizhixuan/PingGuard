// Service: Health Check Service - Performs actual HTTP health checks
import type { ITargetRepository, IHealthCheckRepository, IAlertRepository, IIncidentRepository } from '../interfaces/repositories/index.js';
import type { INotificationService } from '../interfaces/services/index.js';
import { Target, HealthCheck, Alert, Incident } from '../../domain/entities/index.js';
import type { HealthCheckResult } from '../interfaces/services/IHealthCheckService.js';

export class HealthCheckService {
  private readonly requestTimeout: number;

  constructor(
    private readonly targetRepository: ITargetRepository,
    private readonly healthCheckRepository: IHealthCheckRepository,
    private readonly alertRepository: IAlertRepository,
    private readonly notificationService: INotificationService,
    private readonly incidentRepository: IIncidentRepository,
    options?: { requestTimeout?: number }
  ) {
    this.requestTimeout = options?.requestTimeout ?? 10000;
  }

  async checkTarget(target: Target): Promise<HealthCheckResult> {
    const startTime = performance.now();
    let statusCode: number | null = null;
    let latencyMs: number | null = null;
    let healthy = false;
    let error: string | null = null;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.requestTimeout);

      const response = await fetch(target.url, {
        method: target.method,
        headers: target.headers ?? {},
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const endTime = performance.now();
      latencyMs = Math.round(endTime - startTime);
      statusCode = response.status;

      // Status assertion: explicit expected range if configured, else default 2xx.
      const min = target.expectedStatusMin;
      const max = target.expectedStatusMax;
      const statusOk =
        min !== null || max !== null
          ? response.status >= (min ?? 0) && response.status <= (max ?? 599)
          : response.ok;

      // Body keyword assertion (only when configured; requires a response body).
      let bodyOk = true;
      if (statusOk && target.bodyKeyword) {
        const body = await response.text();
        bodyOk = body.includes(target.bodyKeyword);
      }

      healthy = statusOk && bodyOk;
      error = healthy
        ? null
        : !statusOk
          ? `HTTP ${response.status} ${response.statusText}`
          : `Response body missing keyword "${target.bodyKeyword}"`;
    } catch (err) {
      const endTime = performance.now();
      latencyMs = Math.round(endTime - startTime);
      healthy = false;
      error = err instanceof Error ? err.message : 'Unknown error';
    }

    const healthCheck = HealthCheck.create({
      targetId: target.id,
      statusCode,
      latencyMs,
      healthy,
      error,
    });

    await this.healthCheckRepository.save(healthCheck);

    // Record when this target was last checked (drives per-target intervals).
    target.markChecked();

    // TLS certificate expiry monitoring (https targets only).
    await this.checkTls(target);

    const FAILURE_THRESHOLD = 2;
    let alertType: 'DOWN' | 'HIGH_LATENCY' | 'TLS_EXPIRING' | undefined;
    let shouldAlert = false;

    if (!healthCheck.healthy) {
      // Always count the failure, then alert once we cross the threshold and
      // aren't already marked DOWN. (Previously the increment was gated behind
      // the alert condition, so the counter never advanced and DOWN never fired.)
      target.incrementFailures();
      if (target.consecutiveFailures >= FAILURE_THRESHOLD && target.status !== 'DOWN') {
        alertType = 'DOWN';
        shouldAlert = true;
        await this.sendDownAlert(target, healthCheck); // marks down, persists, notifies
      } else {
        await this.targetRepository.update(target);
      }
    } else if (target.status === 'DOWN') {
      // Recovery: was down, now healthy. Close the open incident + report downtime.
      target.markUp();
      await this.targetRepository.update(target);
      const activeIncident = await this.incidentRepository.findActive(target.id);
      let downtimeMs: number | undefined;
      if (activeIncident) {
        const endedAt = new Date();
        await this.incidentRepository.end(activeIncident, endedAt);
        downtimeMs = endedAt.getTime() - activeIncident.startedAt.getTime();
      }
      await this.notificationService.sendRecoveryAlert(target, downtimeMs);
    } else {
      // Healthy and already up: clear any partial failure streak, then latency.
      if (target.consecutiveFailures > 0) {
        target.markUp();
      }
      if (latencyMs !== null && latencyMs > target.maxLatency) {
        alertType = 'HIGH_LATENCY';
        shouldAlert = true;
        await this.notificationService.sendHighLatencyAlert(target, latencyMs);
      }
      await this.targetRepository.update(target);
    }

    return { target, healthCheck, shouldAlert, alertType };
  }

  async checkAllTargets(): Promise<HealthCheckResult[]> {
    const targets = await this.targetRepository.findEnabled();
    const results: HealthCheckResult[] = [];

    for (const target of targets) {
      const result = await this.checkTarget(target);
      results.push(result);
    }

    return results;
  }

  /** Check only targets whose per-target interval has elapsed (default 300s). */
  async checkDueTargets(): Promise<HealthCheckResult[]> {
    const targets = await this.targetRepository.findEnabled();
    const now = Date.now();
    const results: HealthCheckResult[] = [];

    for (const target of targets) {
      const intervalMs = (target.checkIntervalSeconds ?? 300) * 1000;
      if (target.lastCheckedAt && now - target.lastCheckedAt.getTime() < intervalMs) {
        continue;
      }
      results.push(await this.checkTarget(target));
    }

    return results;
  }

  private async checkTls(target: Target): Promise<void> {
    if (!target.url.startsWith('https://')) return;
    const validTo = await this.getCertExpiry(target.url);
    if (!validTo) return;

    const prevExpiry = target.certExpiresAt;
    target.setCertExpiry(validTo);

    const dayMs = 24 * 60 * 60 * 1000;
    const days = Math.ceil((validTo.getTime() - Date.now()) / dayMs);
    const prevDays = prevExpiry
      ? Math.ceil((prevExpiry.getTime() - Date.now()) / dayMs)
      : Infinity;

    // Warn once when the certificate first enters the warning window.
    if (days >= 0 && days <= target.maxCertExpiryDays && prevDays > target.maxCertExpiryDays) {
      await this.notificationService.sendTlsWarning(target, days);
    }
  }

  private async getCertExpiry(targetUrl: string): Promise<Date | null> {
    try {
      const url = new URL(targetUrl);
      if (url.protocol !== 'https:') return null;
      const tls = await import('tls');
      const port = url.port ? Number(url.port) : 443;
      return await new Promise<Date | null>((resolve) => {
        const socket = tls.connect(
          { host: url.hostname, port, servername: url.hostname, timeout: this.requestTimeout },
          () => {
            const cert = socket.getPeerCertificate();
            socket.end();
            resolve(cert && cert.valid_to ? new Date(cert.valid_to) : null);
          },
        );
        socket.on('error', () => resolve(null));
        socket.on('timeout', () => {
          socket.destroy();
          resolve(null);
        });
      });
    } catch {
      return null;
    }
  }

  private async sendDownAlert(target: Target, healthCheck: HealthCheck): Promise<void> {
    target.markDown();
    await this.targetRepository.update(target);

    // Open an incident for this outage if one isn't already active.
    const activeIncident = await this.incidentRepository.findActive(target.id);
    if (!activeIncident) {
      await this.incidentRepository.save(Incident.create(target.id));
    }

    const alert = Alert.create({
      targetId: target.id,
      userId: target.userId,
      type: 'DOWN',
      message: `${target.name} is down`,
      metadata: {
        url: target.url,
        statusCode: healthCheck.statusCode,
        error: healthCheck.error,
        latencyMs: healthCheck.latencyMs,
      },
    });

    await this.alertRepository.save(alert);

    // Actually deliver the alert (Discord/Slack/Email). Previously the DOWN path
    // created the Alert record but never notified — unlike the high-latency and
    // recovery paths.
    await this.notificationService.sendAlert({
      type: 'DOWN',
      userId: target.userId,
      targetName: target.name,
      targetUrl: target.url,
      message: `${target.name} is down`,
      metadata: {
        url: target.url,
        statusCode: healthCheck.statusCode,
        error: healthCheck.error,
        latencyMs: healthCheck.latencyMs,
      },
    });
  }
}
