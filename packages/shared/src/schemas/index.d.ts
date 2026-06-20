import { z } from 'zod';
export declare const httpMethodSchema: z.ZodEnum<["GET", "HEAD", "POST", "PUT", "DELETE", "PATCH"]>;
export declare const alertTypeSchema: z.ZodEnum<["DOWN", "RECOVERED", "HIGH_LATENCY", "TLS_EXPIRING"]>;
export declare const alertStatusSchema: z.ZodEnum<["PENDING", "ACKNOWLEDGED", "RESOLVED"]>;
export declare const targetStatusSchema: z.ZodEnum<["UP", "DOWN", "PENDING"]>;
export declare const targetSchema: z.ZodObject<{
    id: z.ZodString;
    userId: z.ZodString;
    name: z.ZodString;
    url: z.ZodString;
    method: z.ZodDefault<z.ZodEnum<["GET", "HEAD", "POST", "PUT", "DELETE", "PATCH"]>>;
    headers: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    maxLatency: z.ZodDefault<z.ZodNumber>;
    maxCertExpiryDays: z.ZodDefault<z.ZodNumber>;
    enabled: z.ZodDefault<z.ZodBoolean>;
    status: z.ZodDefault<z.ZodEnum<["UP", "DOWN", "PENDING"]>>;
    consecutiveFailures: z.ZodDefault<z.ZodNumber>;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
}, "strip", z.ZodTypeAny, {
    url: string;
    id: string;
    userId: string;
    name: string;
    method: "GET" | "HEAD" | "POST" | "PUT" | "DELETE" | "PATCH";
    status: "DOWN" | "UP" | "PENDING";
    maxLatency: number;
    maxCertExpiryDays: number;
    enabled: boolean;
    consecutiveFailures: number;
    createdAt: Date;
    updatedAt: Date;
    headers?: Record<string, string> | undefined;
}, {
    url: string;
    id: string;
    userId: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
    method?: "GET" | "HEAD" | "POST" | "PUT" | "DELETE" | "PATCH" | undefined;
    status?: "DOWN" | "UP" | "PENDING" | undefined;
    headers?: Record<string, string> | undefined;
    maxLatency?: number | undefined;
    maxCertExpiryDays?: number | undefined;
    enabled?: boolean | undefined;
    consecutiveFailures?: number | undefined;
}>;
export declare const createTargetSchema: z.ZodObject<{
    name: z.ZodString;
    url: z.ZodString;
    method: z.ZodDefault<z.ZodEnum<["GET", "HEAD", "POST", "PUT", "DELETE", "PATCH"]>>;
    headers: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    maxLatency: z.ZodDefault<z.ZodNumber>;
    maxCertExpiryDays: z.ZodDefault<z.ZodNumber>;
    enabled: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    url: string;
    name: string;
    method: "GET" | "HEAD" | "POST" | "PUT" | "DELETE" | "PATCH";
    maxLatency: number;
    maxCertExpiryDays: number;
    enabled: boolean;
    headers?: Record<string, string> | undefined;
}, {
    url: string;
    name: string;
    method?: "GET" | "HEAD" | "POST" | "PUT" | "DELETE" | "PATCH" | undefined;
    headers?: Record<string, string> | undefined;
    maxLatency?: number | undefined;
    maxCertExpiryDays?: number | undefined;
    enabled?: boolean | undefined;
}>;
export declare const updateTargetSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    url: z.ZodOptional<z.ZodString>;
    method: z.ZodOptional<z.ZodDefault<z.ZodEnum<["GET", "HEAD", "POST", "PUT", "DELETE", "PATCH"]>>>;
    headers: z.ZodOptional<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>>;
    maxLatency: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    maxCertExpiryDays: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
} & {
    enabled: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    url?: string | undefined;
    name?: string | undefined;
    method?: "GET" | "HEAD" | "POST" | "PUT" | "DELETE" | "PATCH" | undefined;
    headers?: Record<string, string> | undefined;
    maxLatency?: number | undefined;
    maxCertExpiryDays?: number | undefined;
    enabled?: boolean | undefined;
}, {
    url?: string | undefined;
    name?: string | undefined;
    method?: "GET" | "HEAD" | "POST" | "PUT" | "DELETE" | "PATCH" | undefined;
    headers?: Record<string, string> | undefined;
    maxLatency?: number | undefined;
    maxCertExpiryDays?: number | undefined;
    enabled?: boolean | undefined;
}>;
export declare const healthCheckSchema: z.ZodObject<{
    id: z.ZodString;
    targetId: z.ZodString;
    statusCode: z.ZodNullable<z.ZodNumber>;
    latencyMs: z.ZodNullable<z.ZodNumber>;
    healthy: z.ZodBoolean;
    error: z.ZodNullable<z.ZodString>;
    checkedAt: z.ZodDate;
}, "strip", z.ZodTypeAny, {
    error: string | null;
    id: string;
    targetId: string;
    statusCode: number | null;
    latencyMs: number | null;
    healthy: boolean;
    checkedAt: Date;
}, {
    error: string | null;
    id: string;
    targetId: string;
    statusCode: number | null;
    latencyMs: number | null;
    healthy: boolean;
    checkedAt: Date;
}>;
export declare const alertSchema: z.ZodObject<{
    id: z.ZodString;
    targetId: z.ZodString;
    userId: z.ZodString;
    type: z.ZodEnum<["DOWN", "RECOVERED", "HIGH_LATENCY", "TLS_EXPIRING"]>;
    message: z.ZodString;
    metadata: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    status: z.ZodDefault<z.ZodEnum<["PENDING", "ACKNOWLEDGED", "RESOLVED"]>>;
    sentAt: z.ZodDate;
    acknowledgedAt: z.ZodNullable<z.ZodDate>;
    acknowledgedBy: z.ZodNullable<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    message: string;
    id: string;
    userId: string;
    type: "DOWN" | "RECOVERED" | "HIGH_LATENCY" | "TLS_EXPIRING";
    status: "PENDING" | "ACKNOWLEDGED" | "RESOLVED";
    targetId: string;
    metadata: Record<string, unknown>;
    sentAt: Date;
    acknowledgedAt: Date | null;
    acknowledgedBy: string | null;
}, {
    message: string;
    id: string;
    userId: string;
    type: "DOWN" | "RECOVERED" | "HIGH_LATENCY" | "TLS_EXPIRING";
    targetId: string;
    metadata: Record<string, unknown>;
    sentAt: Date;
    acknowledgedAt: Date | null;
    acknowledgedBy: string | null;
    status?: "PENDING" | "ACKNOWLEDGED" | "RESOLVED" | undefined;
}>;
export declare const paginationSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
}, {
    page?: number | undefined;
    limit?: number | undefined;
}>;
export declare const userSchema: z.ZodObject<{
    id: z.ZodString;
    email: z.ZodString;
    name: z.ZodString;
    role: z.ZodDefault<z.ZodEnum<["ADMIN", "USER"]>>;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
}, "strip", z.ZodTypeAny, {
    id: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
    email: string;
    role: "ADMIN" | "USER";
}, {
    id: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
    email: string;
    role?: "ADMIN" | "USER" | undefined;
}>;
export declare const createUserSchema: z.ZodObject<{
    email: z.ZodString;
    name: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    email: string;
    password: string;
}, {
    name: string;
    email: string;
    password: string;
}>;
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
}, {
    email: string;
    password: string;
}>;
export type CreateTargetInput = z.infer<typeof createTargetSchema>;
export type UpdateTargetInput = z.infer<typeof updateTargetSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
//# sourceMappingURL=index.d.ts.map