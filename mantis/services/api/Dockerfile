# =============================================================================
# Mantis API — Dockerfile
# =============================================================================
#
# WHY DOCKER?
# Docker packages your app + its dependencies into a "container."
# The container runs identically on your laptop, on AWS, on Kubernetes.
# "It works on my machine" is no longer an excuse.
#
# WHY MULTI-STAGE BUILD?
# Stage 1 (builder): installs ALL dependencies including dev tools
# Stage 2 (production): copies only what's needed to run the app
# Result: production image is ~180MB instead of ~1.2GB
# Smaller image = faster deploy, smaller attack surface, cheaper storage.
# =============================================================================

# --- STAGE 1: Builder ---
# WHY node:20-alpine?
# Alpine Linux is a minimal OS (~5MB vs Ubuntu's ~200MB).
# node:20 = Node.js version 20 (LTS = Long Term Support = stable).
# Always pin a specific version. "node:latest" will break your builds
# when a new major version releases.
FROM node:20-alpine AS builder

# WHY WORKDIR?
# Sets the working directory inside the container.
# All subsequent commands run from /app.
# Without this, files go to root (/) — messy and risky.
WORKDIR /app

# WHY COPY package*.json FIRST (before copying all code)?
# Docker builds in layers. It caches each layer.
# If package.json hasn't changed, Docker reuses the cached npm install layer.
# This makes rebuilds 10x faster — you only wait for npm install when
# you actually add/remove a dependency.
COPY package*.json ./

# WHY npm ci instead of npm install?
# npm ci = "clean install" — uses package-lock.json exactly.
# Faster, reproducible, designed for CI/CD pipelines.
# npm install might update versions unexpectedly.
RUN npm ci

# Now copy the actual source code
COPY . .

# --- STAGE 2: Production ---
FROM node:20-alpine AS production

WORKDIR /app

# WHY --omit=dev?
# In production we don't need Jest, nodemon, etc.
# Only production dependencies. Keeps the final image lean.
COPY package*.json ./
RUN npm ci --omit=dev

# Copy only the source from the builder stage
# We do NOT copy node_modules from builder (it has dev deps)
COPY --from=builder /app/src ./src

# WHY create a non-root user?
# By default Docker runs as root. If someone exploits your app,
# they get root access to the container. Running as a non-root
# user limits the blast radius. This is a security requirement at
# most companies and required for Kubernetes PodSecurityPolicy.
RUN addgroup -g 1001 -S mantis && \
    adduser -S mantis -u 1001
USER mantis

# Document which port this container listens on.
# EXPOSE is documentation only — Docker doesn't actually open the port.
# The actual port mapping happens in docker-compose or Kubernetes.
EXPOSE 3000

# WHY HEALTHCHECK?
# Docker and Kubernetes use this to know if the container is healthy.
# If /health/live returns non-200 → container is marked unhealthy.
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health/live || exit 1

# Start the app
CMD ["node", "src/index.js"]
