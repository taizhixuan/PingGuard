// Use Case: Delete Target
import type { ITargetRepository } from '../../interfaces/repositories/ITargetRepository.js';

export interface DeleteTargetResult {
  success: boolean;
  error?: string;
}

export class DeleteTargetUseCase {
  constructor(private readonly targetRepository: ITargetRepository) {}

  async execute(targetId: string, userId: string): Promise<DeleteTargetResult> {
    try {
      const target = await this.targetRepository.findById(targetId);

      if (!target) {
        return { success: false, error: 'Target not found' };
      }

      if (target.userId !== userId) {
        return { success: false, error: 'Unauthorized' };
      }

      await this.targetRepository.delete(targetId);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete target',
      };
    }
  }
}
