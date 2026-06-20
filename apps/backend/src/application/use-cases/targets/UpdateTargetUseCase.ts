// Use Case: Update Target
import type { ITargetRepository } from '../../interfaces/repositories/ITargetRepository.js';
import { Target } from '../../../domain/entities/index.js';
import type { UpdateTargetInput } from '@pingguard/shared';

export interface UpdateTargetResult {
  success: boolean;
  target?: Target;
  error?: string;
}

export class UpdateTargetUseCase {
  constructor(private readonly targetRepository: ITargetRepository) {}

  async execute(targetId: string, userId: string, input: UpdateTargetInput): Promise<UpdateTargetResult> {
    try {
      const target = await this.targetRepository.findById(targetId);

      if (!target) {
        return { success: false, error: 'Target not found' };
      }

      if (target.userId !== userId) {
        return { success: false, error: 'Unauthorized' };
      }

      target.updateName(input.name ?? target.name);
      target.updateUrl(input.url ?? target.url);
      target.updateConfig({
        method: input.method,
        headers: input.headers !== undefined ? (input.headers ?? null) : target.headers,
        maxLatency: input.maxLatency,
        maxCertExpiryDays: input.maxCertExpiryDays,
        enabled: input.enabled,
        checkIntervalSeconds: input.checkIntervalSeconds,
        expectedStatusMin: input.expectedStatusMin,
        expectedStatusMax: input.expectedStatusMax,
        bodyKeyword: input.bodyKeyword,
      });

      const updated = await this.targetRepository.update(target);

      return { success: true, target: updated };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update target',
      };
    }
  }
}
