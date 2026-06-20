// Tests: Alert Entity
import { describe, it, expect, beforeEach } from 'vitest';
import { Alert } from '../../domain/entities/Alert.js';

describe('Alert Entity', () => {
  it('should create an alert with PENDING status', () => {
    const alert = Alert.create({
      targetId: 'target-123',
      userId: 'user-123',
      type: 'DOWN',
      message: 'Service is down',
      metadata: { statusCode: 500 },
    });

    expect(alert.id).toBeDefined();
    expect(alert.status).toBe('PENDING');
    expect(alert.type).toBe('DOWN');
    expect(alert.targetId).toBe('target-123');
    expect(alert.userId).toBe('user-123');
    expect(alert.acknowledgedAt).toBeNull();
    expect(alert.acknowledgedBy).toBeNull();
  });

  it('should acknowledge an alert', () => {
    const alert = Alert.create({
      targetId: 'target-123',
      userId: 'user-123',
      type: 'DOWN',
      message: 'Service is down',
    });

    alert.acknowledge('admin-user');

    expect(alert.status).toBe('ACKNOWLEDGED');
    expect(alert.acknowledgedBy).toBe('admin-user');
    expect(alert.acknowledgedAt).toBeInstanceOf(Date);
  });

  it('should not acknowledge a resolved alert', () => {
    const alert = Alert.create({
      targetId: 'target-123',
      userId: 'user-123',
      type: 'DOWN',
      message: 'Service is down',
    });

    alert.resolve();

    expect(() => alert.acknowledge('admin')).toThrow('Cannot acknowledge a resolved alert');
  });

  it('should resolve an alert', () => {
    const alert = Alert.create({
      targetId: 'target-123',
      userId: 'user-123',
      type: 'DOWN',
      message: 'Service is down',
    });

    alert.resolve();

    expect(alert.status).toBe('RESOLVED');
  });

  it('should check if alert is pending', () => {
    const alert = Alert.create({
      targetId: 'target-123',
      userId: 'user-123',
      type: 'DOWN',
      message: 'Service is down',
    });

    expect(alert.isPending()).toBe(true);
    
    alert.acknowledge('user');
    expect(alert.isPending()).toBe(false);
  });

  it('should serialize to JSON correctly', () => {
    const alert = Alert.create({
      targetId: 'target-123',
      userId: 'user-123',
      type: 'HIGH_LATENCY',
      message: 'High latency detected',
      metadata: { latency: 5000 },
    });

    const json = alert.toJSON();

    expect(json).toEqual({
      id: expect.any(String),
      targetId: 'target-123',
      userId: 'user-123',
      type: 'HIGH_LATENCY',
      message: 'High latency detected',
      metadata: { latency: 5000 },
      status: 'PENDING',
      sentAt: expect.any(Date),
      acknowledgedAt: null,
      acknowledgedBy: null,
    });
  });

  it('should create alert with RECOVERED type', () => {
    const alert = Alert.create({
      targetId: 'target-123',
      userId: 'user-123',
      type: 'RECOVERED',
      message: 'Service recovered',
    });

    expect(alert.type).toBe('RECOVERED');
    expect(alert.message).toBe('Service recovered');
  });

  it('should create alert with TLS_EXPIRING type', () => {
    const alert = Alert.create({
      targetId: 'target-123',
      userId: 'user-123',
      type: 'TLS_EXPIRING',
      message: 'TLS certificate expiring soon',
      metadata: { daysUntilExpiry: 7 },
    });

    expect(alert.type).toBe('TLS_EXPIRING');
    expect(alert.metadata).toEqual({ daysUntilExpiry: 7 });
  });
});
