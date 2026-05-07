import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight, Calendar, Clock } from 'lucide-react';

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  tag: string;
  readTime: string;
  excerpt: string;
  content: string; // Markdown-style content
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'event-driven-microservices-rabbitmq',
    title: 'Designing an Event-Driven Mesh with RabbitMQ',
    date: 'Apr 24, 2026',
    tag: 'Architecture',
    readTime: '8 min read',
    excerpt:
      'How replacing synchronous HTTP coupling with a TLS-secured RabbitMQ pub/sub backbone changed the way our Device and Asset services scale and recover from partial failures.',
    content: `## The Problem with Synchronous HTTP

When we first built wMind, every service called every other service over HTTP. Device Service → Asset Service → Analytics Service, all synchronous chains. The moment one pod had a hiccup, the entire request chain stalled. Recovery meant manual restarts and lost data.

The real breaking point came during a load test: 200 concurrent device signals overwhelmed the Asset Service, and because Device Service was waiting for a 200 OK before acknowledging the hardware, we were dropping ModbusTCP frames at the edge.

## Choosing RabbitMQ

We evaluated NATS, Kafka, and RabbitMQ. For our scale (dozens of devices, not millions), RabbitMQ's per-message acknowledgement and dead-letter queue semantics won. Kafka's partition model was overkill; NATS lacked the durability guarantees we needed for compliance logging.

## The Architecture

The Device Service publishes to a \`device.signals\` exchange (topic type). Asset Service and Analytics Service each have their own queue bound with routing keys like \`device.*.modbus\` and \`device.*.opcua\`. TLS mutual auth on port 5671 ensures no unverified publishers.

\`\`\`csharp
// Publishing in Device Service
await _channel.BasicPublishAsync(
    exchange: "device.signals",
    routingKey: $"device.{deviceId}.modbus",
    body: JsonSerializer.SerializeToUtf8Bytes(signal)
);
\`\`\`

## Dead-Letter Queues for Resilience

Every consumer queue has a DLX (dead-letter exchange) configured. If Asset Service can't process a message after 3 retries (Polly handles this), the message lands in \`device.signals.dlq\` — persisted, inspectable, retryable. No data loss.

## Results

After the migration: zero dropped frames under the same 200-device load, Asset Service restarts no longer affect Device Service throughput, and our on-call alerts for cascade failures dropped to zero in 6 weeks.

The lesson: async messaging isn't just about scale. It's about fault isolation — and that matters at any size.`,
  },
  {
    slug: 'fixing-14-bugs-in-broken-k8s-dashboard',
    title: 'Fixing 14 Production Bugs in a Broken K8s Dashboard',
    date: 'Mar 11, 2026',
    tag: 'DevOps',
    readTime: '12 min read',
    excerpt:
      'A walkthrough of the most painful Kubernetes failure modes I inherited — from PVC ordering deadlocks to BOM-corrupted YAML — and the small, boring fixes that solved them.',
    content: `## The Codebase I Inherited

DevOps Dashboard v1 was built fast. It worked on the original developer's laptop. It did not work anywhere else. My job: audit it, fix it, make it production-ready.

I catalogued 14 distinct bugs across infrastructure, application, and documentation layers. Here are the most interesting ones.

## Bug #9: PVC Defined After Deployment

This is the classic ordering mistake. The Deployment referenced a PersistentVolumeClaim that was defined *below* it in the same YAML file. Kubernetes processes manifests top-to-bottom in a single \`kubectl apply\`, so the Deployment tried to schedule before the PVC existed.

The pod status: \`Pending\` forever, with \`Warning: FailedScheduling — PVC not found\`.

**Fix:** Move the PVC definition above the Deployment. Three lines moved, hours of head-scratching solved.

## Bug #14: BOM Character Breaks YAML Parsing

This one hurt. The kubeconfig file had a UTF-8 BOM (byte order mark) prepended — invisible in most editors, fatal for the YAML parser. The error message was cryptic:

\`\`\`
yaml: line 1: could not find expected ':'
\`\`\`

**Fix:** \`cp ~/.kube/config /app/kubeconfig\` strips the BOM on copy. Added this to the Dockerfile entrypoint.

## Bug #5: Redis Connected at Module Load

The Flask app imported Redis at the top level:

\`\`\`python
import redis
r = redis.Redis(host='redis', port=6379)  # module-level
\`\`\`

This means the connection attempt happens when the module is imported — before Redis is up. In Kubernetes, your app pod often starts before the Redis pod is ready. Result: \`ConnectionRefusedError\` on startup, pod restart loop.

**Fix:** Lazy initialisation with exponential backoff:

\`\`\`python
_redis = None
def get_redis():
    global _redis
    if _redis is None:
        for attempt in range(5):
            try:
                _redis = redis.Redis(host='redis', port=6379, socket_connect_timeout=2)
                _redis.ping()
                break
            except Exception:
                time.sleep(2 ** attempt)
    return _redis
\`\`\`

## The Meta-Lesson

Most of these bugs aren't clever. They're ordering mistakes, path assumptions, and missing retries. The dangerous thing is that they all worked in dev (where everything starts at once, on one machine) and failed only in Kubernetes (where startup order is non-deterministic).

Document your assumptions. Test your manifests on a clean cluster, not just your laptop.`,
  },
  {
    slug: 'rag-with-llama-and-qdrant',
    title: 'Wiring a RAG Pipeline: LLaMA + Qdrant in Production',
    date: 'Feb 02, 2026',
    tag: 'AI',
    readTime: '10 min read',
    excerpt:
      'The architecture decisions behind the AI RCA module in wMind — chunking, embedding cache, hybrid retrieval, and why I picked Qdrant over Pinecone for a self-hosted stack.',
    content: `## What is AI RCA?

Root Cause Analysis (RCA) in industrial systems means: "The pump shut down at 03:14 — why?" Traditional dashboards show you the what (signal flatlined). Our AI module tells you the why, using historical failure patterns, sensor correlations, and maintenance logs as context.

## Why RAG, Not Fine-Tuning?

Our failure corpus updates weekly — new device models, new failure modes. Fine-tuning a model every week is expensive and slow. RAG (Retrieval-Augmented Generation) lets us update the knowledge base by indexing new documents, with zero retraining.

## Chunking Strategy

We index three document types: maintenance logs, manufacturer manuals, and historical incident reports. Each has a different optimal chunk size:

- **Maintenance logs**: 256 tokens with 50-token overlap. They're dense with device IDs and timestamps — small chunks preserve specificity.
- **Manuals**: 512 tokens. Procedures span multiple sentences.
- **Incident reports**: 128 tokens. We want granular retrieval of specific failure descriptions.

## Why Qdrant Over Pinecone?

The decision was straightforward: we run on-premise. Pinecone is SaaS-only. Qdrant runs in Docker, has a clean Rust core (fast, low memory), and supports payload filtering — which we use to scope retrieval to a specific device type before semantic search.

\`\`\`python
results = qdrant_client.search(
    collection_name="failure_corpus",
    query_vector=embedding,
    query_filter=Filter(
        must=[FieldCondition(key="device_type", match=MatchValue(value=device_type))]
    ),
    limit=5
)
\`\`\`

## The Hybrid Retrieval Step

Pure vector search struggles with exact identifiers (model numbers, error codes). We added BM25 sparse retrieval as a first-pass filter. Qdrant's hybrid search combines both scores with a weighted sum — semantic relevance plus keyword match.

## Embedding Cache

Embedding generation is the bottleneck. We cache embeddings in Redis with a 24h TTL keyed by \`sha256(text)\`. On a 10,000-document corpus, this cuts average query latency from ~400ms to ~60ms after the first lookup.

## The LLaMA Prompt

We pass top-5 retrieved chunks as context, with a structured prompt:

\`\`\`
You are an industrial fault analyst. Using only the provided context, identify the most likely root cause of the following alarm. If the context is insufficient, say so.

Context:
{retrieved_chunks}

Alarm: {alarm_description}
Device: {device_type} | Signal: {signal_name} | Value: {value}
\`\`\`

The "if the context is insufficient, say so" instruction is critical — without it, LLaMA hallucinates plausible-sounding but wrong diagnoses.

## What We'd Do Differently

Use a dedicated re-ranker (like a cross-encoder) instead of raw similarity scores. Our top-5 retrieval sometimes surfaces chunks that score high on embeddings but are contextually irrelevant. A re-ranker pass would improve precision significantly.`,
  },
];

// ─── How to add a new blog post ─────────────────────────────────────────────
// 1. Add a new object to the blogPosts array above, following the BlogPost type.
// 2. Pick a unique `slug` (URL-safe, hyphenated, e.g. 'my-new-post').
// 3. Write the `content` field using Markdown-style syntax:
//    - ## Heading, ### Sub-heading
//    - **bold**, `inline code`, ```code blocks```
//    - Plain paragraphs separated by blank lines
// 4. Save the file — the post will appear on the blog page immediately.
// ─────────────────────────────────────────────────────────────────────────────

export default function Blog() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });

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
            <span className="font-mono text-xs text-primary tracking-widest uppercase">// writing</span>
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
                <span className="px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/30 font-mono text-[11px] text-primary">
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
