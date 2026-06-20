// Unit Tests for HealthCheck Entity
import { describe, it, expect } from 'vitest';
import { HealthCheck } from './HealthCheck.js';

describe('HealthCheck Entity', () => {
  describe('constructor', () => {
    it('should create a health check with correct properties', () => {
      const check = new HealthCheck({
        id: 'check-1',
        targetId: 'target-1',
        statusCode: 200,
        latencyMs: 150.5,
        healthy: true,
        error: null,
        checkedAt: new Date(),
      });

      expect(check.id).toBe('check-1');
      expect(check.targetId).toBe('target-1');
      expect(check.statusCode).toBe(200);
      expect(check.latencyMs).toBe(150.5);
      expect(check.healthy).toBe(true);
      expect(check.error).toBeNull();
    });
  });

  describe('create', () => {
    it('should create a health check with auto-generated id and timestamp', () => {
      const check = HealthCheck.create({
        targetId: 'target-1',
        statusCode: 200,
        latencyMs: 100,
        healthy: true,
        error: null,
      });

      expect(check.id).toBeDefined();
      expect(check.id.length).toBe(36);
      expect(check.checkedAt).toBeInstanceOf(Date);
    });
  });

  describe('toJSON', () => {
    it('should serialize health check to JSON', () => {
      const check = HealthCheck.create({
        targetId: 'target-1',
        statusCode: 500,
        latencyMs: 500,
        healthy: false,
        error: 'Internal Server Error',
      });

      const json = check.toJSON();

      expect(json.id).toBeDefined();
      expect(json.targetId).toBe('target-1');
      expect(json.statusCode).toBe(500);
      expect(json.healthy).toBe(false);
      expect(json.error).toBe('Internal Server Error');
      expect(json.checkedAt).toBeInstanceOf(Date);
    });
  });

  describe('unhealthy check', () => {
    it('should handle null status code for failed requests', () => {
      const check = HealthCheck.create({
        targetId: 'target-1',
        statusCode: null,
        latencyMs: null,
        healthy: false,
        error: 'Connection refused',
      });

      expect(check.statusCode).toBeNull();
      expect(check.latencyMs).toBeNull();
      expect(check.healthy).toBe(false);
      expect(check.error).toBe('Connection refused');
    });
  });
});
