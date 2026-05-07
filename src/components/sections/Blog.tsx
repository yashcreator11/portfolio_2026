// src/components/sections/Blog.tsx

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Calendar, Clock } from "lucide-react";

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  tag: string;
  content: string;
}

// ---------------------------------------------------------------------------
// Post content — stored as String.raw to avoid backtick escaping issues
// ---------------------------------------------------------------------------

const POST1_CONTENT = String.raw`
## Why Event-Driven Architecture Wins at Scale

When a monolith crosses ~50 engineers or ~10 million daily active users, two problems compound: **deployment coupling** and **database contention**. Every team ships together; every heavy query shares one connection pool. The usual escape hatch — synchronous REST microservices — trades one kind of coupling for another. A slow downstream HTTP call cascades into a timeout storm.

Event-driven architecture sidesteps both. Producers write events and move on. Consumers read at their own pace. The message broker — in our case **Apache Kafka** — becomes the shared communication substrate, not any single service's database.

This post documents the concrete patterns we use in production, the failure modes we hit, and the tuning knobs that matter.

## The Core Mental Model

Before patterns, fix the vocabulary. In Kafka:

- A **topic** is a distributed, append-only log partitioned across brokers.
- A **partition** is the unit of parallelism. One consumer in a consumer group owns one partition at a time.
- **Offset** is the position of a message in a partition. Consumers commit offsets to track progress.
- **Consumer group** = logical subscriber. Scale a consumer by adding instances to the group (up to the partition count).

\`\`\`mermaid
graph LR
  P1[Producer A] -->|writes| T[(Topic: orders)]
  P2[Producer B] -->|writes| T
  T -->|partition 0| C1[Consumer 1 - fulfillment]
  T -->|partition 1| C2[Consumer 2 - fulfillment]
  T -->|partition 2| C3[Consumer 3 - fulfillment]
  T -->|all partitions| A1[Consumer A - analytics]
\`\`\`

Notice the analytics group gets all events independently. This is the fan-out that makes event-driven so powerful — zero coordination between consumers.

## Pattern 1: Transactional Outbox

The hardest problem in distributed systems is **dual writes** — updating your database and publishing an event atomically. If you write to the DB and then crash before publishing, downstream consumers never see the event. If you publish first and the DB write fails, you have a ghost event.

**The Outbox pattern** solves this using a single local transaction.

\`\`\`mermaid
sequenceDiagram
  participant App
  participant DB
  participant Relay
  participant Kafka

  App->>DB: BEGIN TRANSACTION
  App->>DB: INSERT INTO orders
  App->>DB: INSERT INTO outbox status=PENDING
  App->>DB: COMMIT

  loop every 100ms
    Relay->>DB: SELECT FROM outbox WHERE status=PENDING
    Relay->>Kafka: produce events
    Relay->>DB: UPDATE outbox SET status=SENT
  end
\`\`\`

The relay polls or streams the outbox table and publishes events. Because everything in the app tier is one DB transaction, you get exactly-once semantics into the outbox. Kafka delivery is **at-least-once**, so idempotency keys on consumers are still required.

**Key implementation details:**

- Add a \`published_at\` column — lets you alert on stale rows (relay lag > 5s is a red flag).
- Partition the Kafka topic by the aggregate ID (e.g. \`order_id\`) — guarantees ordering per entity.
- Prune old outbox rows on a schedule; don't let the table balloon.

\`\`\`sql
-- Minimal outbox table
CREATE TABLE outbox (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aggregate    TEXT NOT NULL,
  aggregate_id TEXT NOT NULL,
  event_type   TEXT NOT NULL,
  payload      JSONB NOT NULL,
  status       TEXT DEFAULT 'PENDING',
  created_at   TIMESTAMPTZ DEFAULT now(),
  published_at TIMESTAMPTZ
);

CREATE INDEX idx_outbox_pending ON outbox(status, created_at)
  WHERE status = 'PENDING';
\`\`\`

## Pattern 2: Saga (Choreography vs. Orchestration)

Long-running business transactions span multiple services. A classic example: placing an order requires reserving inventory, charging payment, and scheduling delivery. Any step can fail. **Sagas** manage this with compensating transactions.

### Choreography

Each service listens for events and emits its own. No central coordinator.

\`\`\`mermaid
sequenceDiagram
  participant Orders
  participant Inventory
  participant Payments
  participant Delivery

  Orders->>Kafka: OrderPlaced
  Inventory->>Kafka: StockReserved or StockFailed
  Payments->>Kafka: PaymentCharged or PaymentFailed
  Delivery->>Kafka: DeliveryScheduled
\`\`\`

**Pros:** Simple, no single point of failure.
**Cons:** Hard to trace. Business logic is scattered across services. Debugging a failed saga means reading 6 different service logs.

### Orchestration

A dedicated **Saga Orchestrator** service drives the flow.

\`\`\`mermaid
sequenceDiagram
  participant Orch as SagaOrchestrator
  participant Inv as Inventory
  participant Pay as Payments

  Orch->>Inv: ReserveStock command
  Inv-->>Orch: StockReserved event
  Orch->>Pay: ChargePayment command
  Pay-->>Orch: PaymentFailed event
  Orch->>Inv: ReleaseStock compensating command
\`\`\`

**Pros:** Full visibility. Business logic in one place. Trivial to add observability/tracing.
**Cons:** The orchestrator is a stateful service — needs durable state (a DB, or a workflow engine like **Temporal**).

We use orchestration for all multi-step financial flows and choreography for purely informational fan-out.

## Pattern 3: CQRS + Event Sourcing

**CQRS** (Command Query Responsibility Segregation) splits write and read models. Commands mutate state; queries read a denormalized projection.

\`\`\`mermaid
graph TB
  subgraph Write Side
    CMD[Command PlaceOrder] --> AGG[OrderAggregate]
    AGG --> ES[(Event Store)]
    ES --> KF[Kafka Topic order-events]
  end

  subgraph Read Side
    KF --> P1[Projector order-summary]
    KF --> P2[Projector analytics]
    P1 --> RDB[(Read DB Postgres)]
    P2 --> DW[(ClickHouse)]
  end

  Q[Query] --> RDB
\`\`\`

The event store is the system of record. The read databases are **disposable** — rebuild by replaying events. Schema migrations become: add a new projection, replay, done.

## Consumer Group Tuning

| Config | Default | Production Sweet Spot | Why |
|---|---|---|---|
| fetch.min.bytes | 1 | 64 KB - 1 MB | Reduces broker RTTs |
| fetch.max.wait.ms | 500 | 100-300 | Balance latency vs. batching |
| max.poll.records | 500 | 1000-5000 | Process more per poll loop |
| session.timeout.ms | 45000 | 30000 | Faster rebalance on crash |

The most common mistake: slow processing inside the poll loop causes \`max.poll.interval.ms\` to expire, triggering a rebalance storm. **Rule:** poll fast, process async.

\`\`\`java
while (running) {
  records = consumer.poll(Duration.ofMillis(100));
  futures = records.map(r -> executor.submit(() -> process(r)));
  awaitAll(futures);
  consumer.commitSync();
}
\`\`\`

## Failure Modes We Learned the Hard Way

**1. Poison pill messages.** A malformed event causes a consumer to crash on every attempt. Without a Dead Letter Topic (DLT), the consumer group stalls indefinitely. Solution: on unrecoverable error, publish to \`topic.DLT\` and commit the offset.

**2. Consumer lag spike on deploy.** Rolling restarts trigger multiple rebalances. Use **static group membership** (\`group.instance.id\`) — instances rejoin without triggering a full rebalance.

**3. Uneven partition load.** A single hot partition saturates one consumer. Re-key events by a composite key (merchant_id + time bucket).

**4. Schema drift.** Enforce **Confluent Schema Registry** with \`FULL_TRANSITIVE\` compatibility mode. Reject breaking changes at CI time.

## Observability Checklist

- **Consumer lag per partition** — alert at > 10k, page at > 100k.
- **Poll interval p99** — alert if approaching \`max.poll.interval.ms\`.
- **DLT message count** — any DLT message is a bug; alert immediately.
- **End-to-end event latency** — timestamp in event header vs. processing timestamp.
- **Broker under-replicated partitions** — leading indicator of broker instability.

## When NOT to Use Kafka

- You need request-reply (RPC semantics). Use gRPC or REST.
- Message volume is less than 1k/sec per topic. Use Postgres LISTEN/NOTIFY or BullMQ.
- Your team has no Kafka expertise. Consider Confluent Cloud or MSK.
- You need sub-millisecond latency. Use Redis Streams or NATS JetStream.

## Closing Thoughts

The Outbox pattern eliminates dual-write bugs. Sagas manage distributed transactions without 2PC. CQRS lets read and write loads scale independently. The hardest part isn't Kafka configuration — it's the organizational discipline to maintain event contracts and ownership boundaries.
`;

const POST2_CONTENT = String.raw`
## The Cost of Downtime

A 99.9% SLA allows 43 minutes of downtime per month. Most teams burn that budget not on cascading failures but on **deployments**. A pod that takes 30 seconds to warm up, a readiness probe that's too aggressive, or a missing PodDisruptionBudget can cause dropped requests on every single release.

This post is the playbook I wish I had when we were deploying a Node.js API handling 20k req/s — where even a 200ms blip in p99 was visible to customers.

## The Kubernetes Deployment Lifecycle

\`\`\`mermaid
sequenceDiagram
  participant K8s as Kubernetes Control Plane
  participant Old as Old ReplicaSet v1
  participant New as New ReplicaSet v2
  participant LB as kube-proxy Service

  K8s->>New: Create 1 new pod maxSurge=1
  New->>New: Container starts, runs startupProbe
  New->>New: Passes readinessProbe READY
  K8s->>LB: Add new pod to Endpoints
  K8s->>Old: Terminate 1 old pod maxUnavailable=0
  Old->>Old: Receives SIGTERM graceful shutdown
  loop Until all pods replaced
    K8s->>New: Scale up 1
    K8s->>Old: Scale down 1
  end
\`\`\`

The critical moment is the gap between **Endpoints removal** and **SIGTERM**. kube-proxy propagates endpoint changes asynchronously. A pod can still receive traffic for 1-2 seconds after SIGTERM. Your app must handle in-flight requests during shutdown.

## Readiness vs. Liveness vs. Startup Probes

| Probe | Failure action | Purpose |
|---|---|---|
| startupProbe | Kill and restart pod | Buys time for slow-starting apps |
| readinessProbe | Remove from Service endpoints | Controls traffic routing |
| \`livenessProbe\` | Kill and restart pod | Detects deadlocks and hung processes |

**The most common mistake:** using \`livenessProbe\` with a tight threshold on an endpoint that hits the database. One slow query causes probe failure, pod restart, thundering herd, cascade.

\`\`\`yaml
readinessProbe:
  httpGet:
    path: /health/ready
    port: 3000
  initialDelaySeconds: 5
  periodSeconds: 5
  failureThreshold: 3

livenessProbe:
  httpGet:
    path: /health/live
    port: 3000
  initialDelaySeconds: 30
  periodSeconds: 10
  failureThreshold: 6

startupProbe:
  httpGet:
    path: /health/live
    port: 3000
  failureThreshold: 30
  periodSeconds: 10
\`\`\`

The \`/health/ready\` endpoint checks real dependencies. The \`/health/live\` endpoint only confirms the HTTP server is responding — nothing more.

## maxSurge and maxUnavailable

\`\`\`yaml
strategy:
  type: RollingUpdate
  rollingUpdate:
    maxSurge: 1
    maxUnavailable: 0
\`\`\`

With \`maxUnavailable: 0\`, Kubernetes always brings up a new pod before terminating an old one. This requires spare cluster capacity but guarantees zero dropped capacity during the rollout.

## PodDisruptionBudgets

Node maintenance, cluster upgrades, and spot instance reclamation all evict pods. Without a PDB, Kubernetes can terminate all replicas simultaneously.

\`\`\`yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api-pdb
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: api
\`\`\`

Use \`minAvailable\` (absolute) rather than \`maxUnavailable\` (percentage) for critical services — it's more predictable.

## Graceful Shutdown

\`\`\`mermaid
sequenceDiagram
  participant K8s as Kubernetes
  participant App
  participant LB as Load Balancer

  K8s->>App: SIGTERM
  App->>App: Set readiness = false
  Note over App,LB: Sleep 5s - kube-proxy propagation buffer
  App->>App: Wait for in-flight requests
  App->>App: Close DB connections, flush buffers
  App->>K8s: Exit 0
\`\`\`

\`\`\`js
let isShuttingDown = false;

app.get('/health/ready', (req, res) => {
  if (isShuttingDown) return res.status(503).json({ status: 'shutting_down' });
  res.json({ status: 'ok' });
});

process.on('SIGTERM', async () => {
  isShuttingDown = true;
  await sleep(5000);
  server.close(async () => {
    await db.end();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 50000);
});
\`\`\`

## Blue-Green Deployments

\`\`\`mermaid
graph TB
  LB[Service Ingress] -->|weight 100%| Blue[Blue Deployment v1 - live]
  LB -.->|weight 0%| Green[Green Deployment v2 - staging]
\`\`\`

\`\`\`bash
# Switch from blue to green
kubectl patch service api -p '{"spec": {"selector": {"slot": "green"}}}'

# Rollback is instant
kubectl patch service api -p '{"spec": {"selector": {"slot": "blue"}}}'
\`\`\`

## Canary with Argo Rollouts

\`\`\`mermaid
graph LR
  Ingress -->|95%| Stable[Stable v1]
  Ingress -->|5%| Canary[Canary v2]
  Argo[Argo Rollouts Analysis] -->|check error rate| Prom[(Prometheus)]
  Argo -->|promote or rollback| Ingress
\`\`\`

\`\`\`yaml
spec:
  strategy:
    canary:
      steps:
        - setWeight: 5
        - pause: {duration: 10m}
        - setWeight: 25
        - pause: {duration: 10m}
        - setWeight: 100
\`\`\`

If error rate exceeds 1% at any step, Argo automatically rolls back — no human required at 3 AM.

## Resource Requests and Limits

\`\`\`yaml
resources:
  requests:
    cpu: "250m"
    memory: "256Mi"
  limits:
    cpu: "1000m"
    memory: "512Mi"
\`\`\`

**Do not set CPU limits in production** unless you have a specific reason. CPU limits cause throttling even when the node has spare capacity — a leading cause of mysterious p99 latency spikes.

## The Deployment Safety Checklist

- [ ] Readiness probe hits a real health endpoint (not just /)
- [ ] Liveness probe does NOT check external dependencies
- [ ] maxUnavailable: 0 on all critical services
- [ ] PodDisruptionBudget configured with minAvailable: N-1
- [ ] terminationGracePeriodSeconds greater than graceful shutdown time
- [ ] SIGTERM handler flips readiness false and drains connections
- [ ] Resource requests set based on observed p90 usage
- [ ] Argo Rollout or equivalent for services with > 1k req/s
- [ ] Rollback plan documented and ideally automated
`;

const POST3_CONTENT = String.raw`
## The Gap Between Demo and Production

Every RAG (Retrieval-Augmented Generation) demo looks the same: embed some PDFs, stuff them into a vector DB, call the LLM, get a response. It takes 15 minutes to build and looks impressive in a Jupyter notebook.

Then you deploy it. Users ask slightly different questions than your test set. The retrieved chunks are subtly wrong. The LLM hallucinates because the context window is cluttered. Latency is 8 seconds. You have no idea why specific answers are bad.

This post documents what we changed when migrating a document-QA system from prototype to a system serving 50,000 queries/day with a human-eval score above 90%.

## Architecture Overview

\`\`\`mermaid
graph TB
  subgraph Ingestion Pipeline
    Docs[Raw Documents PDF DOCX HTML] --> Parse[Document Parser]
    Parse --> Clean[Cleaning and Metadata]
    Clean --> Chunk[Chunker Semantic Hierarchical]
    Chunk --> Embed[Embedding Model]
    Embed --> VDB[(Vector DB Pgvector)]
    Clean --> FTS[(Full-Text Index BM25)]
  end

  subgraph Query Pipeline
    Q[User Query] --> QE[Query Expansion HyDE]
    QE --> Hybrid[Hybrid Retrieval Vector + BM25]
    VDB --> Hybrid
    FTS --> Hybrid
    Hybrid --> RR[Cross-Encoder Reranker]
    RR --> Filter[Context Filter Dedup]
    Filter --> LLM[LLM with System Prompt]
    LLM --> Guard[Output Guardrails]
    Guard --> Resp[Response + Citations]
  end
\`\`\`

## Chunking: The Most Underrated Problem

Poor chunking causes more retrieval failures than anything else.

### Fixed-Size Chunking (Naive)

Split every N tokens with K overlap. Fast. Works for uniform documents. Breaks sentences, loses context at boundaries. **Do not use for prose-heavy documents.**

### Semantic / Hierarchical Chunking (What We Use)

\`\`\`mermaid
graph TD
  Doc[Document] --> H1[Section Overview - 1 parent chunk]
  Doc --> H2[Section Installation - 1 parent chunk]
  H1 --> C1[Child chunk 1 ~200 tokens]
  H1 --> C2[Child chunk 2 ~200 tokens]
  H2 --> C3[Child chunk 3 ~200 tokens]
\`\`\`

**Parent-child chunking**: store small chunks for precision retrieval; expand to parent chunk for context window.

\`\`\`python
from langchain.text_splitter import RecursiveCharacterTextSplitter

child_splitter = RecursiveCharacterTextSplitter(
    chunk_size=200,
    chunk_overlap=20,
)

parent_splitter = RecursiveCharacterTextSplitter(
    chunk_size=1500,
    chunk_overlap=100,
)
\`\`\`

## Hybrid Retrieval: Vector + BM25

Vector search excels at semantic similarity. BM25 excels at exact matches — product codes, names, technical terms. Neither alone is sufficient.

Reciprocal Rank Fusion (RRF) merges the two ranked lists:

\`\`\`python
def rrf(vector_ranks, bm25_ranks, k=60):
    scores = {}
    for rank, doc_id in enumerate(vector_ranks):
        scores[doc_id] = scores.get(doc_id, 0) + 1 / (k + rank + 1)
    for rank, doc_id in enumerate(bm25_ranks):
        scores[doc_id] = scores.get(doc_id, 0) + 1 / (k + rank + 1)
    return sorted(scores, key=scores.get, reverse=True)
\`\`\`

## Reranking: The Precision Multiplier

\`\`\`mermaid
graph LR
  Q[Query] --> Ret[Retriever top 20 candidates]
  Ret --> RR[Cross-Encoder Reranker]
  RR --> Top[Top 5 chunks high precision]
  Top --> LLM
\`\`\`

**Measured impact on our eval set:** Hybrid retrieval + reranking improved answer accuracy from 71% to 89% vs. naive vector-only retrieval.

## Query Expansion with HyDE

**HyDE (Hypothetical Document Embeddings)** generates a hypothetical answer and embeds that for retrieval — often finding better matches than embedding the raw question.

We run HyDE in parallel with the original query and merge both result sets before RRF. Adds ~200ms latency but improved recall@5 by 14%.

## Guardrails and Output Validation

\`\`\`mermaid
graph LR
  LLMResp[LLM Response] --> G[Groundedness Checker]
  LLMResp --> T[Toxicity Filter]
  G -->|grounded| Resp[Final Response]
  G -->|not grounded| Fallback[I don't know]
  T -->|safe| Resp
  T -->|flagged| Block[Blocked + Alert]
\`\`\`

## Evaluation Framework

### Retrieval Evals
- **Recall@K**: does the correct chunk appear in the top K results?
- **MRR (Mean Reciprocal Rank)**: how high does the correct chunk rank?

### Generation Evals (LLM-as-Judge)

\`\`\`mermaid
graph LR
  PR[Pull Request] --> CI[CI Pipeline]
  CI --> Eval[RAG Eval Suite 200 golden pairs]
  Eval -->|scores| Compare[Compare vs baseline]
  Compare -->|regression| Block[Block merge]
  Compare -->|pass| Merge[Merge and Deploy]
\`\`\`

## Latency Optimization

| Step | Latency |
|---|---|
| Query embedding | 30 ms |
| HyDE generation | 400 ms |
| Hybrid retrieval parallel | 80 ms |
| Reranking Cohere | 120 ms |
| LLM generation streaming | 1.5 - 3 s |
| Guardrail check | 200 ms |
| **Total** | **~2.5 - 4 s** |

**Caching:** Cache query embeddings with a 1-hour TTL. For exact-match repeated queries, cache the full LLM response. This cut our LLM API cost by 31%.

## Key Takeaways

- **Chunking** determines retrieval ceiling — invest here first.
- **Hybrid retrieval + reranking** is the highest-ROI upgrade.
- **Evals are not optional** — without them, you don't know if you're improving.
- **Guardrails** convert hallucination from a user-trust problem into a monitorable metric.
- **Streaming + parallel execution** is how you hit latency targets.

The LLM is the least interesting part of the system. The retrieval pipeline, context construction, and eval framework are where production RAG is actually won or lost.
`;

const POST4_CONTENT = String.raw`
## Why Logs Alone Will Fail You

At a certain scale, log-based debugging becomes an exercise in frustration. A single user request fans out across 8 services, 3 databases, and 2 message queues. The error appears in service D, caused by a slow query in service B, triggered by a specific request shape from service A. Without distributed traces, you spend 3 hours grepping across 8 log streams trying to correlate timestamps.

Observability solves this by making your system **interrogatable after the fact** — any question about internal state should be answerable from telemetry data.

## The Three Pillars and Their Relationships

\`\`\`mermaid
graph TB
  subgraph Signals
    L[Logs - WHAT happened]
    M[Metrics - HOW MUCH / HOW OFTEN]
    T[Traces - WHERE time was spent]
  end

  L -->|trace_id correlates| T
  M -->|alert triggers| Investigation
  T -->|span logs link to| L
  Investigation -->|drill down via| T
\`\`\`

The power is in the **correlation**. A metric alert fires. You jump to a trace. The trace shows a slow span. You click and see the structured logs with the exact SQL query. Total time to root cause: 4 minutes.

## OpenTelemetry: The Instrumentation Standard

\`\`\`mermaid
graph LR
  App1[Service A OTel SDK] -->|OTLP gRPC| Coll[OTel Collector]
  App2[Service B OTel SDK] -->|OTLP gRPC| Coll
  App3[Service C OTel SDK] -->|OTLP HTTP| Coll

  Coll -->|traces| Tempo[(Grafana Tempo)]
  Coll -->|metrics| Prom[(Prometheus)]
  Coll -->|logs| Loki[(Grafana Loki)]

  Tempo --> Grafana
  Prom --> Grafana
  Loki --> Grafana
\`\`\`

The Collector is the keystone: it batches, retries, samples, and routes. Never send telemetry directly from your app to a backend.

## Auto-Instrumentation vs. Manual Spans

\`\`\`bash
# Node.js - instrument before anything else loads
node --require @opentelemetry/auto-instrumentations-node/register app.js
\`\`\`

For custom business logic, add manual spans:

\`\`\`js
const tracer = trace.getTracer('payment-service', '1.0.0');

async function processPayment(orderId, amount) {
  return tracer.startActiveSpan('payment.process', async (span) => {
    span.setAttributes({
      'payment.order_id': orderId,
      'payment.amount': amount,
    });
    try {
      const result = await chargeCard(orderId, amount);
      span.setStatus({ code: SpanStatusCode.OK });
      return result;
    } catch (err) {
      span.recordException(err);
      span.setStatus({ code: SpanStatusCode.ERROR, message: err.message });
      throw err;
    } finally {
      span.end();
    }
  });
}
\`\`\`

## Structured Logging with Trace Correlation

\`\`\`js
// Bad - impossible to query or correlate
console.log('Processing order ' + orderId);

// Good - structured, correlated, queryable
logger.info('order.processing', {
  order_id: orderId,
  trace_id: trace.getActiveSpan()?.spanContext().traceId,
  span_id: trace.getActiveSpan()?.spanContext().spanId,
});
\`\`\`

## Metrics: RED and USE

**RED (for services):** Rate, Errors, Duration

**USE (for resources):** Utilization, Saturation, Errors

\`\`\`yaml
- record: job:http_requests:rate5m
  expr: rate(http_requests_total[5m])

- record: job:http_error_rate:rate5m
  expr: rate(http_requests_total{status=~"5.."}[5m]) / job:http_requests:rate5m
\`\`\`

## Alerting: Signal vs. Noise

Alert on **symptoms, not causes**. If you alert on CPU > 80%, you'll get paged for something with no user impact. Alert on p99 latency > 2 seconds — when users are actually affected.

\`\`\`mermaid
graph TD
  SLO[SLO 99.9% requests under 1s] --> EB[Error Budget 43 min/month]
  EB --> Alert1[Page: burning > 5% budget in 1 hour]
  EB --> Alert2[Ticket: burning > 2% budget in 6 hours]
  Alert1 --> OnCall[On-call engineer]
  Alert2 --> Team[Team queue]
\`\`\`

## Sampling Strategy

| Strategy | Pros | Cons |
|---|---|---|
| Head-based random % | Simple, low overhead | Misses rare slow/error traces |
| Tail-based | Captures all errors and slow traces | Requires buffering entire trace |
| Priority sampling | Configurable per route/user | Complex config |

\`\`\`yaml
processors:
  tail_sampling:
    decision_wait: 30s
    policies:
      - name: errors-policy
        type: status_code
        status_code: {status_codes: [ERROR]}
      - name: slow-traces-policy
        type: latency
        latency: {threshold_ms: 2000}
      - name: probabilistic-policy
        type: probabilistic
        probabilistic: {sampling_percentage: 1}
\`\`\`

## The Observability Checklist

- [ ] OTel SDK installed with auto-instrumentation
- [ ] Custom spans on all business-critical paths
- [ ] Structured logging with trace_id and span_id in every log line
- [ ] RED metrics exposed: request rate, error rate, latency histogram
- [ ] Loki configured with low-cardinality labels
- [ ] Tail-based sampling capturing 100% errors and slow traces
- [ ] SLO-based alerting with burn rate rules (not raw thresholds)
- [ ] Dashboard hierarchy: overview, detail, trace, infrastructure
- [ ] Runbooks linked in every alert annotation
`;

const POST5_CONTENT = String.raw`
## The Multi-Tenancy Decision

Every SaaS product eventually confronts the same question: how do you isolate customer data while keeping infrastructure costs manageable? The answer determines your operational complexity, compliance posture, and scalability ceiling for years.

## Strategy Comparison

\`\`\`mermaid
graph TB
  subgraph Row-Level Isolation
    S1[(Single DB Single Schema)] --> RLS[Row-Level Security tenant_id column]
    RLS --> T1[Tenant A rows]
    RLS --> T2[Tenant B rows]
  end

  subgraph Schema-per-Tenant
    S2[(Single DB Multiple Schemas)] --> SC1[schema_tenantA]
    S2 --> SC2[schema_tenantB]
  end

  subgraph DB-per-Tenant
    S3[Shard Router] --> DB1[(DB Tenant A)]
    S3 --> DB2[(DB Tenant B)]
    S3 --> DB3[(DB Tenant C)]
  end
\`\`\`

| Dimension | Row-Level | Schema-per-Tenant | DB-per-Tenant |
|---|---|---|---|
| Isolation | Logical only | Schema boundary | Full physical |
| Cost | Lowest | Low | Highest |
| Compliance GDPR delete | Complex | Easy | Trivial |
| Noisy neighbor risk | High | Medium | None |
| Cross-tenant analytics | Easy | Medium | Hard |
| Max tenants | Millions | Thousands | Hundreds |

## Row-Level Isolation: Postgres RLS

\`\`\`sql
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON orders
  USING (tenant_id = current_setting('app.current_tenant_id')::uuid);

SET LOCAL app.current_tenant_id = '550e8400-e29b-41d4-a716-446655440000';
\`\`\`

**Indexing strategy — tenant_id must be the leading column of every index:**

\`\`\`sql
CREATE INDEX idx_orders_tenant_status
  ON orders(tenant_id, status, created_at DESC);

CREATE INDEX idx_orders_active
  ON orders(tenant_id, created_at DESC)
  WHERE deleted_at IS NULL;
\`\`\`

A query like \`WHERE tenant_id = ? AND status = 'pending'\` uses the composite index efficiently. Reverse the order and you get a full table scan — 100x slower at scale.

## Schema-per-Tenant

\`\`\`mermaid
graph LR
  App[Application] --> Pool[PgBouncer Connection Pool]
  Pool -->|SET search_path = tenant_acme| DB[(Postgres)]
  DB --> SA[schema tenant_acme]
  DB --> SB[schema tenant_globex]
  DB --> SC[schema tenant_wayne]
\`\`\`

\`\`\`python
def get_tenant_connection(tenant_slug: str):
    conn = pool.getconn()
    with conn.cursor() as cur:
        assert re.match(r'^[a-z0-9_]+$', tenant_slug)
        cur.execute(f"SET search_path = tenant_{tenant_slug}, public")
    return conn
\`\`\`

**The migration problem:** With 500 tenants, a schema migration runs 500 times. Parallelize with a worker pool (8-16 workers) with circuit breakers.

## Database-per-Tenant (Sharding)

\`\`\`mermaid
graph TB
  API[API Request X-Tenant-ID: acme] --> Router[Shard Router]
  Router --> Registry[(Shard Registry Postgres Redis)]
  Registry -->|tenant=acme shard=us-east-3| Router
  Router --> Pool3[Connection Pool us-east-3]
  Pool3 --> DB3[(Postgres us-east-3)]
\`\`\`

\`\`\`sql
CREATE TABLE tenant_shards (
  tenant_id  UUID PRIMARY KEY,
  shard_id   TEXT NOT NULL,
  db_host    TEXT NOT NULL,
  db_name    TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
\`\`\`

**Cross-shard queries** options:
- **Scatter-gather**: query each shard in parallel, merge in the application layer.
- **ETL to analytics DB**: replicate all shards into ClickHouse or Redshift nightly.
- **Federated query engine**: Trino or PrestoDB can query across data sources.

## Connection Pooling at Scale

\`\`\`ini
[pgbouncer]
pool_mode = transaction
max_client_conn = 10000
default_pool_size = 25
min_pool_size = 5
server_idle_timeout = 600
\`\`\`

**Gotcha with transaction mode:** Prepared statements don't work. Disable them in your ORM.

## Migration Path: Single-Tenant to Multi-Tenant

\`\`\`mermaid
graph LR
  ST[Single-tenant no tenant_id] --> Step1[Add tenant_id NULLable backfill]
  Step1 --> Step2[Add NOT NULL constraint + indexes]
  Step2 --> Step3[Enable RLS policies]
  Step3 --> Step4[Update all queries to set tenant context]
  Step4 --> Step5[Audit grep for unfiltered queries]
\`\`\`

Do this migration behind a feature flag. Run both paths in production for 2 weeks, comparing results.

## Closing Thoughts

- **Less than 10k tenants, no strict compliance** — Row-level isolation with Postgres RLS. Start here.
- **Less than 1k tenants, GDPR/SOC2 requirements** — Schema-per-tenant. Compliance ops become trivial.
- **Enterprise/regulated customers** — Database-per-tenant with a shard router.

The architecture you choose will be difficult to change later. Choose based on where you'll be in 3 years, not where you are today.
`;

// ---------------------------------------------------------------------------
// Blog posts array
// ---------------------------------------------------------------------------

export const blogPosts: BlogPost[] = [
  {
    slug: "event-driven-microservices-kafka",
    title: "Event-Driven Microservices with Kafka: Patterns That Actually Scale",
    excerpt:
      "A deep-dive into Outbox, Saga, and CQRS patterns — with real failure modes, consumer-group tuning, and the operational lessons learned running Kafka at 80k events/sec.",
    date: "May 2025",
    readTime: "18 min read",
    tag: "Architecture",
    content: POST1_CONTENT,
  },
  {
    slug: "kubernetes-zero-downtime-deployments",
    title: "Zero-Downtime Deployments on Kubernetes: The Complete Playbook",
    excerpt:
      "Rolling updates, blue-green, canary with Argo Rollouts, PodDisruptionBudgets, and readiness probes — everything needed to ship at 3 AM without waking anyone up.",
    date: "Apr 2025",
    readTime: "15 min read",
    tag: "DevOps",
    content: POST2_CONTENT,
  },
  {
    slug: "production-rag-pipelines",
    title: "Building Production-Grade RAG Pipelines: Beyond the Demo",
    excerpt:
      "Chunking strategies, hybrid retrieval, reranking, guardrails, and eval frameworks — the engineering decisions that separate a 10-minute LangChain prototype from a system your users actually trust.",
    date: "Mar 2025",
    readTime: "20 min read",
    tag: "AI",
    content: POST3_CONTENT,
  },
  {
    slug: "observability-opentelemetry-production",
    title: "Observability at Scale: OpenTelemetry, Distributed Tracing, and the Three Pillars",
    excerpt:
      "Moving beyond basic logging to correlated traces, structured metrics, and actionable alerts — with OpenTelemetry, Grafana, Tempo, and Loki in a real microservices stack.",
    date: "Feb 2025",
    readTime: "14 min read",
    tag: "DevOps",
    content: POST4_CONTENT,
  },
  {
    slug: "database-sharding-multi-tenancy",
    title: "Database Sharding and Multi-Tenancy: Patterns for SaaS at Scale",
    excerpt:
      "Row-level, schema-per-tenant, and database-per-tenant trade-offs — plus connection pooling, shard routing, cross-shard queries, and the migration path from single-tenant to multi-tenant.",
    date: "Jan 2025",
    readTime: "16 min read",
    tag: "Architecture",
    content: POST5_CONTENT,
  },
];

// ---------------------------------------------------------------------------
// Blog section component (used on the homepage)
// ---------------------------------------------------------------------------

const TAG_COLORS: Record<string, string> = {
  Architecture: "bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400",
  DevOps: "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400",
  AI: "bg-violet-500/10 border-violet-500/30 text-violet-600 dark:text-violet-400",
};

export default function Blog() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section id="blog" className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 dot-grid opacity-15 dark:opacity-10 pointer-events-none" />
      <div className="container-custom relative z-10">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
        >
          <div>
            <span className="font-mono text-xs text-primary tracking-widest uppercase">
              // writing
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mt-2 mb-4">
              Notes from the trenches
            </h2>
            <div className="accent-line w-24" />
          </div>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 font-mono text-sm text-primary hover:text-primary/80 transition-colors"
          >
            View all posts <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {blogPosts.map((post, i) => (
            <motion.article
              key={post.slug}
              initial={{ opacity: 0, y: 24 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              whileHover={{ y: -4 }}
              className="glass-card rounded-xl p-6 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 flex flex-col group"
            >
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full border font-mono text-[11px] ${
                    TAG_COLORS[post.tag] ?? "bg-primary/10 border-primary/30 text-primary"
                  }`}
                >
                  {post.tag}
                </span>
                <span className="flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                  <Calendar className="w-3 h-3" /> {post.date}
                </span>
              </div>

              <h3 className="font-display text-lg sm:text-xl font-bold leading-tight mb-3 group-hover:text-primary transition-colors">
                {post.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-3 flex-1">
                {post.excerpt}
              </p>
              <div className="flex items-center gap-1 font-mono text-[11px] text-muted-foreground mb-4">
                <Clock className="w-3 h-3" /> {post.readTime}
              </div>

              <Link
                to="/blog/$slug"
                params={{ slug: post.slug }}
                className="inline-flex items-center gap-1.5 font-mono text-xs text-primary hover:gap-2.5 transition-all"
              >
                Read more <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}