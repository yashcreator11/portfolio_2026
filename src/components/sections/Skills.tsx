import { motion } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef } from 'react';

const skillGroups = [
  {
    label: 'Languages',
    items: ['C# (.NET Core)', 'TypeScript', 'JavaScript', 'Python', 'C++ (PlatformIO)', 'Java', 'SQL'],
  },
  {
    label: 'Backend & APIs',
    items: ['ASP.NET Core', 'Flask', 'Node.js', 'EF Core', 'Clean Architecture', 'Polly', 'REST APIs'],
  },
  {
    label: 'Frontend',
    items: ['React (TypeScript)', 'Tailwind CSS', 'shadcn/ui', 'Recharts', 'Vite', 'Axios'],
  },
  {
    label: 'Databases',
    items: ['SQL Server', 'InfluxDB (time-series)', 'Qdrant (vector DB)', 'Redis', 'MongoDB', 'MySQL'],
  },
  {
    label: 'Messaging & Protocols',
    items: ['RabbitMQ', 'ModbusTCP', 'Modbus RTU', 'OPC-UA', 'SignalR', 'UDP Broadcast'],
  },
  {
    label: 'DevOps & Cloud',
    items: ['Docker', 'Docker Compose', 'Kubernetes', 'Helm', 'GitHub Actions (CI/CD)', 'NGINX', 'Cloudflare Workers'],
  },
  {
    label: 'Observability',
    items: ['OpenTelemetry', 'Jaeger', 'Seq (structured logging)', 'k6 (load testing)', 'Swagger', 'Postman'],
  },
  {
    label: 'AI / ML',
    items: ['LLaMA (Groq)', 'Gemini API', 'Qdrant (RAG)', 'XGBoost', 'SMOTE', 'Scikit-learn', 'NLP'],
  },
  {
    label: 'Embedded / IoT',
    items: ['ESP32', 'Raspberry Pi', 'PlatformIO (C++)', 'OTA Firmware', 'GPIO/UART/RS-485', 'ISR/Interrupts'],
  },
];

const philosophies = [
  {
    title: 'Reliability First',
    body: "I don't ship code that works on my machine. Circuit breakers, retry policies, health probes, graceful degradation — these aren't extras, they're requirements.",
    tags: ['Polly', 'liveness probes', 'lazy K8s client'],
  },
  {
    title: 'Observability as a Feature',
    body: "A system you can't see is a system you can't trust. Every service gets structured logging, distributed tracing, and metrics before it gets called done.",
    tags: ['OpenTelemetry', 'Jaeger', 'Seq', 'k6'],
  },
  {
    title: 'Clean Boundaries, Loose Coupling',
    body: 'Event-driven over direct coupling. Domain layers over anemic models. The right abstraction at the right layer — not over-engineered, not under-designed.',
    tags: ['Clean Architecture', 'RabbitMQ', 'SOLID'],
  },
];

export default function Skills() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <section id="skills" className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 dot-grid opacity-15 dark:opacity-10 pointer-events-none" />
      <div className="container-custom relative z-10">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <span className="font-mono text-xs text-primary tracking-widest uppercase">// stack</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mt-2 mb-4">
            Technologies & Approach
          </h2>
          <div className="accent-line w-24" />
        </motion.div>

        {/* Engineering philosophy */}
        <div className="grid sm:grid-cols-3 gap-4 mb-12">
          {philosophies.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="glass-card rounded-lg p-5 hover:border-primary/20 transition-all duration-300"
            >
              <h3 className="font-display font-semibold text-base mb-2">{p.title}</h3>
              <p className="text-muted-foreground text-xs leading-relaxed mb-3">{p.body}</p>
              <div className="flex flex-wrap gap-1">
                {p.tags.map((t) => (
                  <span key={t} className="px-1.5 py-0.5 rounded font-mono text-[10px] text-primary/60 bg-primary/5 border border-primary/10">{t}</span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="accent-line mb-10" />

        {/* Skills grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {skillGroups.map((group, gi) => (
            <motion.div
              key={group.label}
              initial={{ opacity: 0, y: 16 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: 0.3 + gi * 0.06 }}
            >
              <p className="font-mono text-xs text-primary/60 mb-2 uppercase tracking-widest">{group.label}</p>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded border border-border/60 font-mono text-xs text-foreground/70 bg-card/40 hover:border-primary/30 hover:text-foreground transition-all cursor-default"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
