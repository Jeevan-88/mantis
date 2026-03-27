/**
 * Mantis API — Environments Routes
 *
 * WHY DOES THIS ROUTE EXIST?
 * This is the CORE feature of the IDP. A developer hits this API
 * to spin up a new Kubernetes namespace (environment) on demand.
 * In Month 4, we'll connect this to the real Kubernetes API.
 * Today on Day 1: we build the shape of the API first.
 *
 * This is a real engineering practice: define the contract first,
 * implement the logic later. It's how teams work in parallel.
 */

const express = require('express');
const router = express.Router();

// In-memory store for now — Day 1 mock.
// Month 4: this becomes a real PostgreSQL database.
// WHY MOCK FIRST? Get the API shape right, then add persistence.
const environments = [];

// GET /api/v1/environments
// Returns all environments for the requesting team.
router.get('/', (req, res) => {
    res.json({
        data: environments,
        total: environments.length,
        message: environments.length === 0
            ? 'No environments yet. Create your first one!'
            : `${environments.length} environment(s) found`,
    });
});

// POST /api/v1/environments
// Creates a new Kubernetes namespace/environment.
// Month 4: this will call the Kubernetes API.
router.post('/', (req, res) => {
    const { name, team, ttl } = req.body;

    // Basic validation — Month 4 will use express-validator for real validation
    if (!name || !team) {
        return res.status(400).json({
            error: 'Bad Request',
            message: 'name and team are required fields',
        });
    }

    // Name must be Kubernetes-safe: lowercase, alphanumeric, hyphens only
    // WHY? Kubernetes namespace names have strict naming rules.
    const k8sNameRegex = /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/;
    if (!k8sNameRegex.test(name)) {
        return res.status(400).json({
            error: 'Validation Error',
            message: 'name must be lowercase, 3-63 chars, alphanumeric and hyphens only',
        });
    }

    const env = {
        id: `env-${Date.now()}`,
        name,
        team,
        ttl: ttl || '24h',            // How long until auto-deleted
        status: 'provisioning',       // provisioning → active → deleted
        createdAt: new Date().toISOString(),
        // Month 4: these will be real K8s namespace URLs
        url: `https://${name}.mantis.internal`,
        dashboardUrl: `https://grafana.mantis.internal/d/${name}`,
    };

    environments.push(env);

    // 201 Created — not 200. WHY?
    // HTTP 201 specifically means "resource was created."
    // 200 means "ok, here's your data." Semantics matter in REST APIs.
    res.status(201).json({
        data: env,
        message: `Environment "${name}" is being provisioned for team "${team}"`,
    });
});

// GET /api/v1/environments/:id
// Returns a single environment's status.
router.get('/:id', (req, res) => {
    const env = environments.find(e => e.id === req.params.id);
    if (!env) {
        return res.status(404).json({ error: 'Environment not found' });
    }
    res.json({ data: env });
});

// DELETE /api/v1/environments/:id
// Tears down the environment. Month 4: deletes the K8s namespace.
router.delete('/:id', (req, res) => {
    const index = environments.findIndex(e => e.id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Environment not found' });
    }

    const [removed] = environments.splice(index, 1);
    res.json({
        data: removed,
        message: `Environment "${removed.name}" has been deleted`,
    });
});

module.exports = router;
