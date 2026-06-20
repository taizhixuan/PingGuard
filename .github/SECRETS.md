# GitHub Actions Secrets

## Required Secrets for Deployment

### Staging Environment
Configure these in GitHub Settings > Secrets and Variables > Actions:

```
STAGING_SSH_KEY        # SSH key for staging server
STAGING_HOST           # Staging server hostname
STAGING_USER          # SSH user for staging
```

### Production Environment
Configure these in GitHub Settings > Secrets and Variables > Actions:

```
PRODUCTION_SSH_KEY     # SSH key for production server
PRODUCTION_HOST       # Production server hostname
PRODUCTION_USER       # SSH user for production
```

### Container Registry (Docker Hub / GHCR)
```
DOCKER_USERNAME        # Docker Hub username (if using Docker Hub)
DOCKER_PASSWORD       # Docker Hub password or access token
```

Or for GitHub Container Registry:
```
GHCR_TOKEN            # GitHub Personal Access Token with package:write scope
```

### Monitoring
```
SENTRY_DSN            # Sentry DSN for error tracking
DATADOG_API_KEY       # DataDog API key (optional)
```

## Setup Instructions

1. Go to your repository Settings
2. Navigate to "Secrets and Variables" > "Actions"
3. Add each secret with the appropriate value
4. Secrets are encrypted and not visible in logs

## Optional: Require Approval for Production

To require manual approval before production deployment:

1. Go to repository Settings > Environments
2. Create a new environment called "production"
3. Add required reviewers (e.g., team leads)
4. The workflow will pause until approved
