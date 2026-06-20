// Config - Environment variables with validation
import 'dotenv/config';

const config = {
  port: parseInt(process.env.PORT ?? '3001', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  databaseUrl: process.env.DATABASE_URL ?? '',
  jwtSecret: process.env.JWT_SECRET ?? 'fallback-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS ?? '900000', 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS ?? '100', 10),
  },
  discordWebhookUrl: process.env.DISCORD_WEBHOOK_URL ?? '',
  healthCheck: {
    defaultTimeout: parseInt(process.env.DEFAULT_REQUEST_TIMEOUT_MS ?? '10000', 10),
    retryDelay: parseInt(process.env.DEFAULT_RETRY_DELAY_MS ?? '10000', 10),
    maxConsecutiveFailures: parseInt(process.env.DEFAULT_MAX_CONSECUTIVE_FAILURES ?? '2', 10),
    concurrentChecks: parseInt(process.env.DEFAULT_CONCURRENT_CHECKS ?? '5', 10),
  },
  metrics: {
    enabled: process.env.ENABLE_METRICS_SERVER === 'true',
    port: parseInt(process.env.METRICS_PORT ?? '9090', 10),
  },
};

if (!config.databaseUrl && config.nodeEnv !== 'test') {
  console.warn('⚠️  DATABASE_URL not set - database operations will fail');
}

export { config };
