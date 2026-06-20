// Service Interface: Health Check Service
import type { Target, HealthCheck } from '../../../domain/entities/index.js';

export interface HealthCheckResult {
  target: Target;
  healthCheck: HealthCheck;
  shouldAlert: boolean;
  alertType?: 'DOWN' | 'HIGH_LATENCY' | 'TLS_EXPIRING';
}

export interface IHealthCheckService {
  checkTarget(target: Target): Promise<HealthCheck>;
  checkAllTargets(): Promise<HealthCheckResult[]>;
}
