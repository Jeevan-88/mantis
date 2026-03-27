/**
 * Mantis API — Health Check Routes
 *
 * WHY HEALTH CHECKS MATTER:
 * Kubernetes constantly asks "is this pod alive?" (liveness probe)
 * and "is this pod ready to receive traffic?" (readiness probe).
 * If /health/live fails → K8s restarts the pod.
 * If /health/ready fails → K8s stops sending traffic to this pod.
 * WITHOUT these routes, Kubernetes cannot manage your app.
 * This is one of the most important concepts in cloud-native development.
 */

const express = require('express');
const router = express.Router();

// LIVENESS PROBE — /health/live
// Question: "Is the process alive and not deadlocked?"
// Answer: Just return 200. If this route fails, the process is dead.
// Kubernetes checks this every 10 seconds.
router.get('/live', (req, res) => {
    res.status(200).json({
        status: 'alive',
        timestamp: new Date().toISOString(),
        uptime: `${Math.floor(process.uptime())}s`,
    });
});

// READINESS PROBE — /health/ready
// Question: "Can this pod accept traffic right now?"
// Answer: Check all dependencies (DB, Redis). If any fail → 503.
// Kubernetes checks this before sending any traffic.
router.get('/ready', async (req, res) => {
    const checks = {
        api: 'ok',
        database: 'unchecked', // Will add DB check in Week 3
        cache: 'unchecked',    // Will add Redis check in Week 3
    };

    // In Month 1 we just return ok — we'll add real DB checks later.
    // This teaches you the PATTERN first.
    res.status(200).json({
        status: 'ready',
        timestamp: new Date().toISOString(),
        checks,
    });
});

// GENERAL HEALTH — /health
// Full system info. Used by monitoring dashboards (Grafana).
router.get('/', (req, res) => {
    res.status(200).json({
        service: 'mantis-api',
        version: process.env.APP_VERSION || '1.0.0',
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: `${Math.floor(process.uptime())}s`,
        memory: {
            used: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
            total: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)}MB`,
        },
        environment: process.env.NODE_ENV || 'development',
    });
});

module.exports = router;
