# PingGuard - Full-Stack Uptime Monitoring Platform

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React">
  <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js">
  <img src="https://img.shields.io/badge/PostgreSQL-336791?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker">
</p>

A production-ready uptime monitoring platform with multi-region health checks, advanced alerting, and SLA reporting.

## 🚀 Features

### Core Monitoring
- **HTTP/HTTPS Health Checks** - Monitor endpoints with configurable methods (GET, POST, PUT, etc.)
- **Multi-Region Monitoring** - Check from 7 global regions (US, EU, Asia, Australia)
- **SSL Certificate Monitoring** - Get alerts before certificates expire
- **Response Time Tracking** - Monitor latency and set thresholds

### Alerting
- **Multi-Channel Notifications**
  - Discord webhooks
  - Slack integration
  - Email alerts (SMTP)
  - PagerDuty support
- **Smart Alerting** - Avoid alert fatigue with configurable thresholds

### Reporting
- **Uptime Statistics** - 24h, 7d, 30d uptime percentages
- **SLA Breach Detection** - Track 99.9%, 99.5%, 99% thresholds
- **Incident Timeline** - Track downtime duration and resolution

### Developer Experience
- **RESTful API** - Full programmatic access
- **Prometheus Metrics** - Integrate with your monitoring stack
- **Modern Dashboard** - Dark-themed UI built with Next.js

## 📁 Project Structure

```
PingGuard/
├── apps/
│   ├── backend/              # Express.js API server
│   │   ├── prisma/          # Database schema
│   │   └── src/
│   │       ├── application/ # Use cases & services
│   │       ├── domain/      # Business entities
│   │       ├── infrastructure/ # Repositories & external services
│   │       └── presentation/ # Controllers & middleware
│   └── frontend/           # Next.js dashboard
│       ├── app/             # App Router pages
│       ├── components/      # React components
│       └── e2e/             # Playwright E2E tests
├── packages/
│   └── shared/              # Shared types & schemas
└── .github/
    └── workflows/          # CI/CD pipelines
```

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14, React 18, TypeScript |
| Backend | Express.js, TypeScript |
| Database | PostgreSQL, Prisma ORM |
| State | Zustand, React Query |
| Styling | Tailwind CSS, shadcn/ui |
| Charts | Recharts |
| Testing | Vitest, Playwright |
| Container | Docker, Docker Compose |
| CI/CD | GitHub Actions |

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- pnpm 9+

### Installation

```bash
# Clone the repository
git clone https://github.com/taizhixuan/PingGuard.git
cd PingGuard

# Install dependencies
pnpm install

# Copy environment variables
cp apps/backend/.env.example apps/backend/.env

# Generate Prisma client
pnpm db:generate

# Start the development servers
pnpm dev
```

### Environment Variables

Create `apps/backend/.env`:

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/pingguard"

# JWT
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="7d"

# Server
PORT=3001
NODE_ENV=development

# CORS
CORS_ORIGIN="http://localhost:3000"

# Discord Webhook (optional)
DISCORD_WEBHOOK_URL=""

# SMTP (optional)
SMTP_HOST=""
SMTP_PORT=587
SMTP_USER=""
SMTP_PASS=""
SMTP_FROM=""
```

### Database Setup

```bash
# Push schema to database
pnpm db:push

# Start Prisma Studio (optional)
pnpm db:studio
```

## 📡 API Reference

### Authentication

```bash
# Register
POST /api/v1/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword"
}

# Login
POST /api/v1/auth/login
{
  "email": "john@example.com",
  "password": "securepassword"
}
```

### Targets

```bash
# List targets
GET /api/v1/targets
Authorization: Bearer <token>

# Create target
POST /api/v1/targets
{
  "name": "My API",
  "url": "https://api.example.com",
  "method": "GET",
  "maxLatency": 1000,
  "maxCertExpiryDays": 30,
  "regions": ["US_EAST", "EU_WEST"]
}

# Update target
PUT /api/v1/targets/:id
{
  "enabled": false,
  "maxLatency": 2000
}

# Delete target
DELETE /api/v1/targets/:id
```

### Statistics

```bash
# Get target uptime stats
GET /api/v1/stats/targets/:id?period=24h

# Get overview
GET /api/v1/stats/overview
```

### Metrics (Prometheus)

```bash
GET /api/v1/metrics/prometheus
```

## 🐳 Docker Deployment

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Backend unit tests
pnpm test:backend

# E2E tests
pnpm --filter @pingguard/frontend test:e2e

# Run with coverage
pnpm test:coverage
```

## 🚢 Deployment

### GitHub Actions

The project includes a complete CI/CD pipeline:

1. **Lint & Type Check** - ESLint, TypeScript
2. **Unit Tests** - Vitest with PostgreSQL
3. **Build** - Docker images for backend/frontend
4. **Security Scan** - Trivy vulnerability scanning
5. **Deploy Staging** - On push to `develop`
6. **Deploy Production** - On push to `main` (with approval)

### Required Secrets

```bash
# Staging
STAGING_SSH_KEY
STAGING_HOST
STAGING_USER

# Production
PRODUCTION_SSH_KEY
PRODUCTION_HOST
PRODUCTION_USER

# Container Registry
DOCKER_USERNAME
DOCKER_PASSWORD
```

## 📊 Architecture

### Request Flow

1. Client → Express Router (Controller)
2. Controller → Use Case
3. Use Case → Domain Entity
4. Use Case → Repository Interface
5. Repository Implementation → Prisma → PostgreSQL

## 🔒 Security

- **Authentication** - JWT with bcrypt password hashing
- **Authorization** - User-scoped data access
- **Input Validation** - Zod schemas
- **Rate Limiting** - Express rate limiter
- **Security Headers** - Helmet middleware
- **HTTPS Only** - Enforced URL validation

## 📈 Monitoring Regions

| Region | Location |
|--------|----------|
| US_EAST | N. Virginia |
| US_WEST | Oregon |
| EU_WEST | Ireland |
| EU_CENTRAL | Frankfurt |
| ASIA_EAST | Tokyo |
| ASIA_SOUTH | Singapore |
| AUSTRALIA | Sydney |

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) - UI components
- [Recharts](https://recharts.org/) - Chart library
- [Prisma](https://www.prisma.io/) - Database ORM
- [Tailwind CSS](https://tailwindcss.com/) - Styling

