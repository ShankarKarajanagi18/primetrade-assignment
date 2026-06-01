# Scalability Note

## Current Architecture

```
Client (React)
    │
    ▼
Nginx / Load Balancer
    │
    ├── Node.js Instance 1 ─┐
    ├── Node.js Instance 2 ─┼── MongoDB Replica Set
    └── Node.js Instance N ─┘
              │
           Redis (cache + queues)
```

---

## 1. Stateless JWT → Free Horizontal Scaling

Because every request carries its own JWT (no server-side sessions), **any Node.js instance can handle any request**. You can spin up as many instances as needed:

```bash
# PM2 cluster mode — uses all CPU cores
pm2 start server.js -i max
```

Behind a load balancer (Nginx, AWS ALB, GCP Cloud Load Balancing) this gives linear throughput scaling with zero coordination between instances.

---

## 2. Caching with Redis

Heavy `GET /tasks` queries that run on every page load are the first scaling bottleneck. A Redis cache layer eliminates repeat DB hits:

```
Request → Cache HIT  → return cached JSON (< 1 ms)
        → Cache MISS → query MongoDB → store in Redis (TTL 60 s) → return
```

**Invalidation strategy**: when a task is created, updated, or deleted, delete the user's cache key. Because keys are namespaced by user ID (`tasks:user:{userId}:*`), invalidation is surgical and never over-broad.

Estimated impact: reduces MongoDB read load by **60–80 %** for active users.

---

## 3. Database Scalability (MongoDB)

### Indexing (already in place)
```js
taskSchema.index({ user: 1, status: 1 });
taskSchema.index({ user: 1, priority: 1 });
taskSchema.index({ user: 1, createdAt: -1 });
```
These compound indexes make paginated user-scoped queries O(log n) instead of O(n).

### Read Replicas
MongoDB replica sets provide read replicas with `readPreference: 'secondaryPreferred'`. Read-heavy routes (list tasks, admin stats) can be directed to replicas, leaving the primary for writes only.

### Sharding
When the tasks collection exceeds ~10 M documents, shard on `{ user: 1 }` — this keeps each user's tasks co-located on one shard and avoids scatter-gather queries.

---

## 4. Microservices Decomposition

The current codebase is already structured for easy extraction:

| Current module | Future microservice | Communication |
|----------------|--------------------|-|
| `auth.*`  | Auth Service (port 3001) | REST / gRPC |
| `task.*`  | Task Service (port 3002) | REST / gRPC |
| `admin.*` | Admin Service (port 3003) | REST / gRPC |

An **API Gateway** (Kong, AWS API Gateway, or a lightweight Express proxy) handles routing, JWT validation, and rate limiting at the edge so individual services stay lean.

---

## 5. Async Work via Message Queues

Operations that don't need to block the HTTP response should be offloaded:

- Email notifications (task due-date reminders)
- Audit logging (who changed what and when)
- Report generation

**Recommended stack**: Bull (Redis-backed) for self-hosted, or AWS SQS for managed.

```js
// Example: enqueue a notification job instead of sending inline
await notificationQueue.add('taskDueSoon', { taskId, userId });
```

---

## 6. Docker & Container Deployment

A `Dockerfile` and `docker-compose.yml` are included. For production:

```bash
# Build and run everything
docker-compose up --build -d

# Scale Node.js workers
docker-compose up --scale backend=4 -d
```

Kubernetes (EKS / GKE) is the next step — each service becomes a `Deployment` with a `HorizontalPodAutoscaler` that scales on CPU / request-rate metrics.

---

## 7. Rate Limiting & DDoS Protection

- Current: `express-rate-limit` (100 req / 15 min / IP) on all `/api` routes.
- Production upgrade: move rate limiting to the **edge** (Cloudflare, AWS WAF) so it's enforced before traffic even reaches Node.js.
- Auth routes can have a tighter limiter (e.g. 10 req / 15 min) to prevent brute-force attacks.

---

## Summary Table

| Concern | Solution | Effort |
|---------|----------|--------|
| More traffic | PM2 cluster + load balancer | Low |
| DB read pressure | Redis cache (TTL + invalidation) | Medium |
| DB write pressure | MongoDB replica set | Low |
| DB storage | MongoDB sharding on `user` field | High |
| Async tasks | Bull + Redis queues | Medium |
| Multi-service | API Gateway + microservices | High |
| Deployment | Docker → Kubernetes | Medium |
| Edge protection | Cloudflare / AWS WAF | Low |
