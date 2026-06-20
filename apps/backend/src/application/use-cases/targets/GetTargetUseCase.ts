// Use Case: Get Target
import type { ITargetRepository, IHealthCheckRepository, HealthCheckStats } from '../../interfaces/repositories/index.js';
import { Target, HealthCheck } from '../../../domain/entities/index.js';

export interface GetTargetResult {
  success: boolean;
  target?: Target;
  recentChecks?: HealthCheck[];
  stats?: HealthCheckStats;
  error?: string;
}

export class GetTargetUseCase {
  constructor(
    private readonly targetRepository: ITargetRepository,
    private readonly healthCheckRepository: IHealthCheckRepository
  ) {}

  async execute(targetId: string, userId: string): Promise<GetTargetResult> {
    try {
      const target = await this.targetRepository.findById(targetId);

      if (!target) {
        return { success: false, error: 'Target not found' };
      }

      if (target.userId !== userId) {
        return { success: false, error: 'Unauthorized' };
      }

      const recentChecks = await this.healthCheckRepository.findByTargetId(targetId, 100);
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const stats = await this.healthCheckRepository.getStats(targetId, oneDayAgo);

      return {
        success: true,
        target,
        recentChecks,
        stats,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get target',
      };
    }
  }
}
