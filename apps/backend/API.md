# PingGuard API Documentation

## Base URL

```
Production: https://api.pingguard.io
Development: http://localhost:3001
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your-token>
```

## Response Format

All responses follow this structure:

```json
{
  "success": true,
  "data": { ... }
}
```

Error responses:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message"
  }
}
```

---

## Authentication

### Register

Create a new user account.

**Endpoint:** `POST /api/v1/auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "john@example.com",
      "name": "John Doe",
      "role": "USER"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

### Login

Authenticate and receive a JWT token.

**Endpoint:** `POST /api/v1/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "john@example.com",
      "name": "John Doe",
      "role": "USER"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

## Targets

### List Targets

Get all targets for the authenticated user.

**Endpoint:** `GET /api/v1/targets`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "My API",
      "url": "https://api.example.com",
      "method": "GET",
      "maxLatency": 1000,
      "maxCertExpiryDays": 30,
      "enabled": true,
      "status": "UP",
      "regions": ["US_EAST"],
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

---

### Create Target

Create a new monitoring target.

**Endpoint:** `POST /api/v1/targets`

**Request Body:**
```json
{
  "name": "My API",
  "url": "https://api.example.com",
  "method": "GET",
  "headers": {
    "Authorization": "Bearer token"
  },
  "maxLatency": 1000,
  "maxCertExpiryDays": 30,
  "regions": ["US_EAST", "EU_WEST"]
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| name | string | Yes | - | Display name for the target |
| url | string | Yes | - | URL to monitor (HTTPS required) |
| method | enum | No | GET | HTTP method |
| headers | object | No | null | Custom headers |
| maxLatency | number | No | 1000 | Max acceptable latency (ms) |
| maxCertExpiryDays | number | No | 30 | Days before SSL warning |
| regions | string[] | No | ["US_EAST"] | Regions to check from |

**Supported Methods:** `GET`, `HEAD`, `POST`, `PUT`, `DELETE`, `PATCH`

**Supported Regions:** `US_EAST`, `US_WEST`, `EU_WEST`, `EU_CENTRAL`, `ASIA_EAST`, `ASIA_SOUTH`, `AUSTRALIA`

---

### Get Target

Get a single target by ID.

**Endpoint:** `GET /api/v1/targets/:id`

---

### Update Target

Update target configuration.

**Endpoint:** `PUT /api/v1/targets/:id`

**Request Body:** (partial update supported)
```json
{
  "name": "Updated Name",
  "enabled": false,
  "maxLatency": 2000,
  "regions": ["US_EAST"]
}
```

---

### Delete Target

Remove a target and all its data.

**Endpoint:** `DELETE /api/v1/targets/:id`

**Response (200):**
```json
{
  "success": true,
  "message": "Target deleted successfully"
}
```

---

## Alerts

### List Alerts

Get all alerts for the authenticated user.

**Endpoint:** `GET /api/v1/alerts`

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| status | string | Filter by status: `PENDING`, `ACKNOWLEDGED`, `RESOLVED` |

---

### Acknowledge Alert

Mark an alert as acknowledged.

**Endpoint:** `PUT /api/v1/alerts/:id/acknowledge`

---

### Get Pending Alerts

Get all unacknowledged alerts.

**Endpoint:** `GET /api/v1/alerts/pending`

---

## Statistics

### Get Target Stats

Get uptime statistics for a target.

**Endpoint:** `GET /api/v1/stats/targets/:id`

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| period | string | 24h | Time period: `24h`, `7d`, `30d` |

**Response (200):**
```json
{
  "success": true,
  "data": {
    "targetId": "uuid",
    "targetName": "My API",
    "period": {
      "start": "2024-01-01T00:00:00.000Z",
      "end": "2024-01-02T00:00:00.000Z"
    },
    "uptime": {
      "uptimePercentage": 99.8,
      "totalChecks": 288,
      "successfulChecks": 287,
      "failedChecks": 1,
      "avgLatencyMs": 150,
      "minLatencyMs": 80,
      "maxLatencyMs": 450,
      "totalIncidents": 1,
      "avgResolutionTimeSeconds": 120,
      "lastCheckAt": "2024-01-02T00:00:00.000Z"
    },
    "incidents": [
      {
        "id": "uuid",
        "startedAt": "2024-01-01T12:00:00.000Z",
        "endedAt": "2024-01-01T12:02:00.000Z",
        "durationSeconds": 120
      }
    ],
    "timeSeries": [
      {
        "timestamp": "2024-01-01T00:00:00.000Z",
        "uptime": 100,
        "latency": 120
      }
    ],
    "slaBreaches": [
      { "threshold": 99.9, "actual": 99.8, "breached": true },
      { "threshold": 99.5, "actual": 99.8, "breached": false },
      { "threshold": 99, "actual": 99.8, "breached": false }
    ]
  }
}
```

---

### Get Overview

Get summary statistics for all targets.

**Endpoint:** `GET /api/v1/stats/overview`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalTargets": 10,
      "healthyTargets": 9,
      "avgUptime": 99.5
    },
    "targets": [
      {
        "targetId": "uuid",
        "name": "My API",
        "url": "https://api.example.com",
        "status": "UP",
        "uptime": 99.8,
        "avgLatency": 150,
        "checks": 288,
        "failures": 1,
        "lastCheck": "2024-01-02T00:00:00.000Z"
      }
    ]
  }
}
```

---

## Metrics

### Prometheus Metrics

Get metrics in Prometheus format.

**Endpoint:** `GET /api/v1/metrics/prometheus`

**No authentication required.**

**Response:**
```
# HELP pingguard_uptime_percentage Uptime percentage for target
# TYPE pingguard_uptime_percentage gauge
pingguard_uptime_percentage{target="My API",url="https://api.example.com"} 0.998

# HELP pingguard_latency_ms Average latency in milliseconds
# TYPE pingguard_latency_ms gauge
pingguard_latency_ms{target="My API",url="https://api.example.com"} 150

# HELP pingguard_status Target status (1=up, 0=down)
# TYPE pingguard_status gauge
pingguard_status{target="My API",url="https://api.example.com"} 1
```

---

## Notifications

### List Preferences

Get notification preferences.

**Endpoint:** `GET /api/v1/notifications`

---

### Update Preference

Update notification channel settings.

**Endpoint:** `PUT /api/v1/notifications`

**Request Body:**
```json
{
  "channel": "SLACK",
  "enabled": true,
  "config": {
    "webhookUrl": "https://hooks.slack.com/..."
  }
}
```

**Supported Channels:** `DISCORD`, `EMAIL`, `SLACK`, `PAGERDUTY`

---

### Delete Preference

Remove a notification channel.

**Endpoint:** `DELETE /api/v1/notifications/:channel`

---

## Health Check

### Health Status

**Endpoint:** `GET /health`

**Response (200):**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "database": "connected"
}
```

### Liveness

**Endpoint:** `GET /health/live`

**Response (200):**
```json
{
  "status": "alive"
}
```

### Readiness

**Endpoint:** `GET /health/ready`

**Response (200):**
```json
{
  "status": "ready"
}
```

---

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| VALIDATION_ERROR | 400 | Invalid request data |
| UNAUTHORIZED | 401 | Missing or invalid token |
| FORBIDDEN | 403 | Access denied |
| NOT_FOUND | 404 | Resource not found |
| ALREADY_EXISTS | 409 | Resource already exists |
| INTERNAL_ERROR | 500 | Server error |

---

## Rate Limiting

- **Authenticated:** 100 requests per 15 minutes
- **Unauthenticated:** 20 requests per 15 minutes

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1704067200
```
