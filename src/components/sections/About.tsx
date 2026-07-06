import { motion } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef } from 'react';
import { Layers, GitBranch, Code2, FlaskConical } from 'lucide-react';

const domains = [
  {
    icon: Layers,
    title: 'Distributed Systems',
    desc: 'Microservice architectures with event-driven data flows, resilience patterns, and clean service boundaries.',
    stack: 'ASP.NET Core · RabbitMQ · Clean Architecture · EF Core',
  },
  {
    icon: GitBranch,
    title: 'DevOps & CI/CD',
    desc: 'Containerized deployments, automated pipelines, and static analysis gates that keep quality high release after release.',
    stack: 'Docker · GitHub Actions · SonarCloud · k6',
  },
  {
    icon: Code2,
    title: 'Full-Stack Development',
    desc: 'React (TypeScript) frontends wired to REST APIs — dashboards, report exports, and role-based access built in.',
    stack: 'React · TypeScript · Recharts · REST APIs',
  },
  {
    icon: FlaskConical,
    title: 'Testing & Observability',
    desc: 'Integration-tested services with in-memory mocking, distributed tracing, and structured metrics from day one.',
    stack: 'xUnit · EF Core In-Memory · OpenTelemetry · Jaeger',
  },
];

export default function About() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <section id="about" className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 dot-grid opacity-20 dark:opacity-10 pointer-events-none" />
      <div className="container-custom relative z-10">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <span className="font-mono text-xs text-primary tracking-widest uppercase">// what I build</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mt-2 mb-4">
            Domain Expertise
          </h2>
          <div className="accent-line w-24" />
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-4 lg:gap-6">
          {domains.map((d, i) => {
            const Icon = d.icon;
            return (
              <motion.div
                key={d.title}
                initial={{ opacity: 0, y: 24 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -3 }}
                className="glass-card rounded-lg p-6 group cursor-default hover:border-primary/30 transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <div className="mt-0.5 p-2 rounded border border-primary/20 bg-primary/5 group-hover:bg-primary/10 group-hover:border-primary/40 transition-all flex-shrink-0">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-base mb-2 group-hover:text-primary transition-colors">{d.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed mb-3">{d.desc}</p>
                    <p className="font-mono text-xs text-primary/60">{d.stack}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Stats strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4"
        >
          {[
            { num: '500+', label: 'concurrent connections handled' },
            { num: '80%+', label: 'test coverage shipped' },
            { num: '<50ms', label: 'p95 API latency' },
            { num: '86%', label: 'ROC-AUC on credit risk ML' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : {}}
              transition={{ delay: 0.6 + i * 0.08 }}
              className="p-4 rounded-lg border border-border/50 bg-card/30 text-center"
            >
              <div className="font-display text-2xl sm:text-3xl font-bold text-primary mb-1">{stat.num}</div>
              <div className="font-mono text-xs text-muted-foreground leading-snug">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}