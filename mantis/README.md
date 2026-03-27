# 🦐 Mantis

> *The mantis shrimp sees 16 colors. Humans see 3. Mantis sees every dimension of your infrastructure.*

A GitOps-native developer platform for multi-cluster Kubernetes with real-time cost intelligence.

## What It Does

- **Self-serve environments** — developer clicks a button, a real Kubernetes namespace spins up in seconds
- **GitOps deploys** — push to Git → ArgoCD auto-deploys to EKS. No manual `kubectl apply` ever.
- **16-dimension observability** — metrics (Prometheus), logs (Loki), traces (Jaeger), costs (AWS API)
- **Canary deployments** — traffic splits automatically, rolls back if error rate spikes
- **Cost Intelligence** — real-time AWS cost per team, per service, per environment

## Architecture

```
mantis/
├── services/
│   ├── api/              ← IDP backend (Node.js/Express)
│   └── cost-service/     ← AWS Cost Intelligence (Python)
├── frontend/             ← Developer portal (Next.js) — Month 5
├── infrastructure/       ← Terraform (all AWS infra as code)
├── kubernetes/           ← K8s manifests, Helm charts, ArgoCD apps
├── .github/workflows/    ← CI/CD pipelines
└── docs/                 ← Architecture diagrams, ADRs, runbooks
```

## Local Development (Day 1)

```bash
# Clone
git clone https://github.com/YOUR_USERNAME/mantis
cd mantis

# Start API + Postgres + Redis locally
docker compose up

# API running at http://localhost:3000
# Health check: http://localhost:3000/health
```

## Build Progress

| Phase | Status | Description |
|-------|--------|-------------|
| Month 1 | 🔨 In Progress | Docker → Kubernetes → EKS → ArgoCD |
| Month 2 | ⏳ Upcoming | GitHub Actions, Jenkins, Multi-cluster |
| Month 3 | ⏳ Upcoming | Prometheus, Grafana, Loki, Jaeger |
| Month 4 | ⏳ Upcoming | Cost Intelligence, IDP Backend |
| Month 5 | ⏳ Upcoming | React Portal, Canary Deploys, Demo |

## Tech Stack

`AWS EKS` `Terraform` `ArgoCD` `Argo Rollouts` `GitHub Actions` `Jenkins`  
`Prometheus` `Grafana` `Loki` `Jaeger` `OpenTelemetry` `Helm` `Kustomize`  
`Node.js` `Express` `PostgreSQL` `Redis` `Docker` `Kubernetes`

---

*Named after the mantis shrimp — the only creature with 16-color vision. This platform sees what others can't.*
