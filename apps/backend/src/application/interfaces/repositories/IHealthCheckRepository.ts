// Repository Interface: HealthCheck Repository
import type { HealthCheck } from '../../../domain/entities/index.js';

export interface IHealthCheckRepository {
  findById(id: string): Promise<HealthCheck | null>;
  findByTargetId(targetId: string, limit?: number): Promise<HealthCheck[]>;
  findByTargetIdInRange(targetId: string, startDate: Date, endDate: Date): Promise<HealthCheck[]>;
  save(healthCheck: HealthCheck): Promise<HealthCheck>;
  deleteOldChecks(olderThan: Date): Promise<number>;
  getStats(targetId: string, since: Date): Promise<HealthCheckStats>;
}

export interface HealthCheckStats {
  totalChecks: number;
  successfulChecks: number;
  failedChecks: number;
  avgLatencyMs: number;
  minLatencyMs: number;
  maxLatencyMs: number;
}
