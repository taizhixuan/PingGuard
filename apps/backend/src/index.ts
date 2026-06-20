// Main Entry Point
import 'dotenv/config';
import { createApp } from './presentation/app.js';
import { connectDatabase, disconnectDatabase } from './infrastructure/database/prisma.js';
import { config } from './config.js';
import { startHealthCheckScheduler, stopHealthCheckScheduler } from './infrastructure/scheduler/healthCheckScheduler.js';

async function main(): Promise<void> {
  console.log(`
╔═══════════════════════════════════════════════╗
║           PingGuard API v3.0.0               ║
║     Full-Stack Uptime Monitoring Platform     ║
╚═══════════════════════════════════════════════╝
  `);

  // Connect to database
  await connectDatabase();

  // Start health check scheduler
  if (config.nodeEnv !== 'test') {
    startHealthCheckScheduler();
  }

  // Create and start Express app
  const app = createApp();

  const server = app.listen(config.port, () => {
    console.log(`🚀 Server running on http://localhost:${config.port}`);
    console.log(`📊 Metrics available at http://localhost:${config.port}/api/v1/metrics`);
    console.log(`❤️  Health check at http://localhost:${config.port}/health`);
    console.log(`🌍 Environment: ${config.nodeEnv}`);
  });

  // Graceful shutdown
  const shutdown = async (signal: string): Promise<void> => {
    console.log(`\n${signal} received, shutting down gracefully...`);
    stopHealthCheckScheduler();

    server.close(() => {
      console.log('HTTP server closed');
    });

    await disconnectDatabase();
    process.exit(0);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

main().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
