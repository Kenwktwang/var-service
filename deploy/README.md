# Cloud Deployment Configurations

This folder contains deployment configurations for various cloud platforms.

## Available Configurations

| Platform | File | Description |
|----------|------|-------------|
| Render | `render.yaml` | Blueprint for render.com deployment |
| Railway | `railway.yaml` | Configuration for railway.app |
| Fly.io | `fly.toml` | Configuration for fly.io |

## Quick Reference

### Render.com

```bash
# Deploy using blueprint
render blueprint apply render.yaml
```

**Features:**
- Automatic deployments from Git
- Free tier available
- Built-in SSL/HTTPS
- Health checks

### Railway.app

```bash
# Login and deploy
railway login
railway up
```

**Features:**
- Easy GitHub integration
- Automatic scaling
- Environment variables management
- Free tier available

### Fly.io

```bash
# Deploy
flyctl deploy --config deploy/fly.toml
```

**Features:**
- Edge deployment
- Auto-scaling
- Built-in load balancing
- Generous free tier

## Environment Variables

Make sure to set the following environment variables on your chosen platform:

### Required
- `VITE_API_URL` - URL of the backend API (frontend)
- `CORS_ORIGINS` - Allowed CORS origins (backend)

### Optional
- `LOG_LEVEL` - Logging level (default: info)
- `CACHE_TTL` - Cache TTL in seconds (default: 300)
- `RATE_LIMIT_REQUESTS` - Rate limit per window (default: 100)

## Platform-Specific Notes

### Render.com
- Uses `render.yaml` blueprint
- Supports Docker deployments
- Automatic HTTPS
- Free tier: 750 hours/month

### Railway.app
- Uses `railway.yaml` configuration
- Supports Docker and native builds
- Automatic scaling
- Free tier: $5 credit/month

### Fly.io
- Uses `fly.toml` configuration
- Docker-based deployment
- Edge locations worldwide
- Free tier: 3 shared-cpu-1x VMs

## Troubleshooting

### Common Issues

1. **CORS errors**: Update `CORS_ORIGINS` with your frontend URL
2. **Build failures**: Check Dockerfile paths and build context
3. **Health check failures**: Ensure `/health` endpoint returns 200

### Getting Help

- Render: https://render.com/docs
- Railway: https://docs.railway.app/
- Fly.io: https://fly.io/docs/
