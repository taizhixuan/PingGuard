const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Produce a self-contained build (.next/standalone) for the Docker production image.
  output: 'standalone',
  // In a pnpm monorepo, trace dependencies from the repo root so the standalone
  // bundle includes workspace packages (e.g. @pingguard/shared) and hoisted modules.
  outputFileTracingRoot: path.join(__dirname, '../../'),
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  },
};

module.exports = nextConfig;
