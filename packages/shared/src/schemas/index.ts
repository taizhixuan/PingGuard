// Validation Schemas using Zod
import { z } from 'zod';

export const httpMethodSchema = z.enum(['GET', 'HEAD', 'POST', 'PUT', 'DELETE', 'PATCH']);

export const alertTypeSchema = z.enum(['DOWN', 'RECOVERED', 'HIGH_LATENCY', 'TLS_EXPIRING']);

export const alertStatusSchema = z.enum(['PENDING', 'ACKNOWLEDGED', 'RESOLVED']);

export const targetStatusSchema = z.enum(['UP', 'DOWN', 'PENDING']);

export const targetSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  name: z.string().min(1).max(255),
  url: z.string().url(),
  method: httpMethodSchema.default('HEAD'),
  headers: z.record(z.string()).optional(),
  maxLatency: z.number().int().positive().default(1000),
  maxCertExpiryDays: z.number().int().positive().default(30),
  enabled: z.boolean().default(true),
  status: targetStatusSchema.default('PENDING'),
  consecutiveFailures: z.number().int().min(0).default(0),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const createTargetSchema = z.object({
  name: z.string().min(1).max(255),
  url: z.string().url(),
  method: httpMethodSchema.default('HEAD'),
  headers: z.record(z.string()).optional(),
  maxLatency: z.number().int().positive().min(100).max(60000).default(1000),
  maxCertExpiryDays: z.number().int().positive().min(1).max(365).default(30),
  enabled: z.boolean().default(true),
  regions: z.array(z.string()).optional().default([]),
  checkIntervalSeconds: z.number().int().min(30).max(86400).optional(),
  expectedStatusMin: z.number().int().min(100).max(599).optional(),
  expectedStatusMax: z.number().int().min(100).max(599).optional(),
  bodyKeyword: z.string().max(255).optional(),
});

export const updateTargetSchema = createTargetSchema.partial().extend({
  enabled: z.boolean().optional(),
});

export const healthCheckSchema = z.object({
  id: z.string().uuid(),
  targetId: z.string().uuid(),
  statusCode: z.number().int().nullable(),
  latencyMs: z.number().positive().nullable(),
  healthy: z.boolean(),
  error: z.string().nullable(),
  checkedAt: z.date(),
});

export const alertSchema = z.object({
  id: z.string().uuid(),
  targetId: z.string().uuid(),
  userId: z.string().uuid(),
  type: alertTypeSchema,
  message: z.string(),
  metadata: z.record(z.unknown()),
  status: alertStatusSchema.default('PENDING'),
  sentAt: z.date(),
  acknowledgedAt: z.date().nullable(),
  acknowledgedBy: z.string().nullable(),
});

export const paginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

export const userSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string().min(1).max(255),
  role: z.enum(['ADMIN', 'USER']).default('USER'),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(255),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// Type exports
export type CreateTargetInput = z.infer<typeof createTargetSchema>;
export type UpdateTargetInput = z.infer<typeof updateTargetSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
