// Use Case: Get Uptime Stats
import type { IHealthCheckRepository, IIncidentRepository } from '../../interfaces/repositories/index.js';

export interface UptimeStats {
  targetId: string;
  targetName: string;
  period: '24h' | '7d' | '30d' | 'custom';
  uptimePercentage: number;
  totalChecks: number;
  successfulChecks: number;
  failedChecks: number;
  avgLatencyMs: number;
  minLatencyMs: number;
  maxLatencyMs: number;
  totalIncidents: number;
  avgResolutionTimeSeconds: number;
  lastCheckAt: Date | null;
}

export interface TimeSeriesDataPoint {
  timestamp: Date;
  uptime: number;
  latency: number | null;
}

export interface SlaReport {
  targetId: string;
  targetName: string;
  period: { start: Date; end: Date };
  uptime: UptimeStats;
  incidents: Array<{
    id: string;
    startedAt: Date;
    endedAt: Date | null;
    durationSeconds: number | null;
  }>;
  timeSeries: TimeSeriesDataPoint[];
  slaBreaches: Array<{
    threshold: number;
    actual: number;
    breached: boolean;
  }>;
}

export class GetUptimeStatsUseCase {
  constructor(
    private readonly healthCheckRepository: IHealthCheckRepository,
    private readonly incidentRepository: IIncidentRepository
  ) {}

  async execute(
    targetId: string,
    targetName: string,
    period: '24h' | '7d' | '30d' | 'custom',
    customStartDate?: Date
  ): Promise<SlaReport> {
    const endDate = new Date();
    const startDate = customStartDate ?? this.getPeriodStartDate(period);

    // Get health check stats
    const stats = await this.healthCheckRepository.getStats(targetId, startDate);
    const checks = await this.healthCheckRepository.findByTargetIdInRange(targetId, startDate, endDate);

    // Get incidents
    const incidents = await this.incidentRepository.findByTargetIdInRange(targetId, startDate, endDate);

    // Calculate uptime percentage
    const uptimePercentage = stats.totalChecks > 0
      ? (stats.successfulChecks / stats.totalChecks) * 100
      : 100;

    // Calculate average resolution time
    const resolvedIncidents = incidents.filter(i => i.durationSeconds !== null);
    const avgResolutionTimeSeconds = resolvedIncidents.length > 0
      ? resolvedIncidents.reduce((sum, i) => sum + (i.durationSeconds ?? 0), 0) / resolvedIncidents.length
      : 0;

    // Generate time series data
    const intervalMs = this.getIntervalMs(period);
    const timeSeries = this.generateTimeSeries(checks, startDate, endDate, intervalMs);

    // SLA breaches (99.9% uptime = max 43.8 minutes downtime per month)
    const slaThresholds = [99.9, 99.5, 99];
    const slaBreaches = slaThresholds.map(threshold => ({
      threshold,
      actual: uptimePercentage,
      breached: uptimePercentage < threshold,
    }));

    return {
      targetId,
      targetName,
      period: { start: startDate, end: endDate },
      uptime: {
        targetId,
        targetName,
        period,
        uptimePercentage: Math.round(uptimePercentage * 100) / 100,
        totalChecks: stats.totalChecks,
        successfulChecks: stats.successfulChecks,
        failedChecks: stats.failedChecks,
        avgLatencyMs: Math.round(stats.avgLatencyMs),
        minLatencyMs: Math.round(stats.minLatencyMs),
        maxLatencyMs: Math.round(stats.maxLatencyMs),
        totalIncidents: incidents.length,
        avgResolutionTimeSeconds: Math.round(avgResolutionTimeSeconds),
        lastCheckAt: checks[0]?.checkedAt ?? null,
      },
      incidents: incidents.map(i => ({
        id: i.id,
        startedAt: i.startedAt,
        endedAt: i.endedAt,
        durationSeconds: i.durationSeconds,
      })),
      timeSeries,
      slaBreaches,
    };
  }

  private getPeriodStartDate(period: '24h' | '7d' | '30d' | 'custom'): Date {
    const now = new Date();
    switch (period) {
      case '24h':
        return new Date(now.getTime() - 24 * 60 * 60 * 1000);
      case '7d':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case '30d':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      default:
        return new Date(now.getTime() - 24 * 60 * 60 * 1000);
    }
  }

  private getIntervalMs(period: '24h' | '7d' | '30d' | 'custom'): number {
    switch (period) {
      case '24h':
        return 60 * 60 * 1000; // 1 hour intervals
      case '7d':
        return 6 * 60 * 60 * 1000; // 6 hour intervals
      case '30d':
        return 24 * 60 * 60 * 1000; // 1 day intervals
      default:
        return 60 * 60 * 1000;
    }
  }

  private generateTimeSeries(
    checks: Array<{ checkedAt: Date; healthy: boolean; latencyMs: number | null }>,
    startDate: Date,
    endDate: Date,
    intervalMs: number
  ): TimeSeriesDataPoint[] {
    const timeSeries: TimeSeriesDataPoint[] = [];
    let currentTime = startDate.getTime();
    const endTime = endDate.getTime();

    while (currentTime <= endTime) {
      const nextTime = currentTime + intervalMs;
      const intervalChecks = checks.filter(
        c => c.checkedAt.getTime() >= currentTime && c.checkedAt.getTime() < nextTime
      );

      const successful = intervalChecks.filter(c => c.healthy).length;
      const uptime = intervalChecks.length > 0 ? (successful / intervalChecks.length) * 100 : 100;
      const avgLatency = intervalChecks.length > 0
        ? intervalChecks.reduce((sum, c) => sum + (c.latencyMs ?? 0), 0) / intervalChecks.length
        : null;

      timeSeries.push({
        timestamp: new Date(currentTime),
        uptime: Math.round(uptime * 100) / 100,
        latency: avgLatency !== null ? Math.round(avgLatency) : null,
      });

      currentTime = nextTime;
    }

    return timeSeries;
  }
}
