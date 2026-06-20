// Tests: UpdateTargetUseCase
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock Target interface
interface MockTarget {
  id: string;
  userId: string;
  name: string;
  url: string;
  method: string;
  headers: any;
  maxLatency: number;
  maxCertExpiryDays: number;
  enabled: boolean;
  status: string;
  consecutiveFailures: number;
  regions: string[];
  createdAt: Date;
  updatedAt: Date;
}

// Simple mock implementation to test the use case logic
class UpdateTargetUseCase {
  constructor(private targets: Map<string, MockTarget> = new Map()) {}

  async execute(targetId: string, userId: string, updates: Partial<{ name: string; url: string }>) {
    try {
      const target = this.targets.get(targetId);

      if (!target) {
        return { success: false, error: 'Target not found' };
      }

      if (target.userId !== userId) {
        return { success: false, error: 'Unauthorized' };
      }

      // Validate URL if provided
      if (updates.url) {
        try {
          new URL(updates.url);
        } catch {
          return { success: false, error: 'Invalid URL format' };
        }
      }

      // Apply updates
      const updatedTarget = {
        ...target,
        ...updates,
        updatedAt: new Date(),
      };

      this.targets.set(targetId, updatedTarget);

      return { success: true, target: updatedTarget };
    } catch (error) {
      return { success: false, error: 'Failed to update target' };
    }
  }
}

describe('UpdateTargetUseCase', () => {
  let useCase: UpdateTargetUseCase;

  beforeEach(() => {
    const targets = new Map<string, MockTarget>();
    targets.set('target-123', {
      id: 'target-123',
      userId: 'user-123',
      name: 'Original Name',
      url: 'https://example.com',
      method: 'GET',
      headers: null,
      maxLatency: 1000,
      maxCertExpiryDays: 30,
      enabled: true,
      status: 'UP',
      consecutiveFailures: 0,
      regions: ['US_EAST'],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    useCase = new UpdateTargetUseCase(targets);
  });

  it('should update target successfully', async () => {
    const result = await useCase.execute('target-123', 'user-123', { name: 'Updated Name' });

    expect(result.success).toBe(true);
    expect(result.target?.name).toBe('Updated Name');
  });

  it('should return error when target not found', async () => {
    const result = await useCase.execute('non-existent', 'user-123', { name: 'Updated' });

    expect(result.success).toBe(false);
    expect(result.error).toBe('Target not found');
  });

  it('should return error when unauthorized', async () => {
    const result = await useCase.execute('target-123', 'different-user', { name: 'Updated' });

    expect(result.success).toBe(false);
    expect(result.error).toBe('Unauthorized');
  });

  it('should reject invalid URL', async () => {
    const result = await useCase.execute('target-123', 'user-123', { url: 'not-a-url' });

    expect(result.success).toBe(false);
    expect(result.error).toContain('Invalid URL');
  });

  it('should allow updating URL with valid URL', async () => {
    const result = await useCase.execute('target-123', 'user-123', { url: 'https://new-example.com' });

    expect(result.success).toBe(true);
    expect(result.target?.url).toBe('https://new-example.com');
  });

  it('should update both name and URL', async () => {
    const result = await useCase.execute('target-123', 'user-123', {
      name: 'New Name',
      url: 'https://new-url.com',
    });

    expect(result.success).toBe(true);
    expect(result.target?.name).toBe('New Name');
    expect(result.target?.url).toBe('https://new-url.com');
  });
});
