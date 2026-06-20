// Prisma Repository: HealthCheck Repository
import { prisma } from '../database/prisma.js';
import type { IHealthCheckRepository, HealthCheckStats } from '../../application/interfaces/repositories/IHealthCheckRepository.js';
import { HealthCheck } from '../../domain/entities/HealthCheck.js';

export class PrismaHealthCheckRepository implements IHealthCheckRepository {
  async findById(id: string): Promise<HealthCheck | null> {
    const check = await prisma.healthCheck.findUnique({ where: { id } });
    if (!check) return null;
    return this.mapToEntity(check);
  }

  async findByTargetId(targetId: string, limit = 100): Promise<HealthCheck[]> {
    const checks = await prisma.healthCheck.findMany({
      where: { targetId },
      orderBy: { checkedAt: 'desc' },
      take: limit,
    });
    return checks.map(this.mapToEntity);
  }

  async findByTargetIdInRange(targetId: string, startDate: Date, endDate: Date): Promise<HealthCheck[]> {
    const checks = await prisma.healthCheck.findMany({
      where: {
        targetId,
        checkedAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { checkedAt: 'asc' },
    });
    return checks.map(this.mapToEntity);
  }

  async save(healthCheck: HealthCheck): Promise<HealthCheck> {
    const data = healthCheck.toJSON();
    const created = await prisma.healthCheck.create({
      data: {
        id: data.id,
        targetId: data.targetId,
        statusCode: data.statusCode,
        latencyMs: data.latencyMs,
        healthy: data.healthy,
        error: data.error,
        checkedAt: data.checkedAt,
      },
    });
    return this.mapToEntity(created);
  }

  async deleteOldChecks(olderThan: Date): Promise<number> {
    const result = await prisma.healthCheck.deleteMany({
      where: { checkedAt: { lt: olderThan } },
    });
    return result.count;
  }

  async getStats(targetId: string, since: Date): Promise<HealthCheckStats> {
    const checks = await prisma.healthCheck.findMany({
      where: {
        targetId,
        checkedAt: { gte: since },
      },
    });

    const totalChecks = checks.length;
    const successfulChecks = checks.filter((c) => c.healthy).length;
    const failedChecks = totalChecks - successfulChecks;
    const latencyValues = checks.filter((c) => c.latencyMs !== null).map((c) => c.latencyMs!);

    return {
      totalChecks,
      successfulChecks,
      failedChecks,
      avgLatencyMs: latencyValues.length > 0
        ? latencyValues.reduce((a, b) => a + b, 0) / latencyValues.length
        : 0,
      minLatencyMs: latencyValues.length > 0 ? Math.min(...latencyValues) : 0,
      maxLatencyMs: latencyValues.length > 0 ? Math.max(...latencyValues) : 0,
    };
  }

  private mapToEntity(data: {
    id: string;
    targetId: string;
    statusCode: number | null;
    latencyMs: number | null;
    healthy: boolean;
    error: string | null;
    checkedAt: Date;
  }): HealthCheck {
    return new HealthCheck({
      id: data.id,
      targetId: data.targetId,
      statusCode: data.statusCode,
      latencyMs: data.latencyMs,
      healthy: data.healthy,
      error: data.error,
      checkedAt: data.checkedAt,
    });
  }
}
