import { motion, useInView, AnimatePresence } from 'framer-motion';
import { useRef, useState, useMemo } from 'react';
import { Github, ExternalLink, ChevronDown, ChevronUp, Sparkles, Layers, Cpu, Brain, Code2, Server } from 'lucide-react';

type Category = 'All' | 'Web' | 'IoT' | 'AI' | 'DevOps';

const BUGS = [
  { id: '01', bug: 'Hardcoded Minikube IP breaks on restart', fix: 'Template-based kubeconfig generation' },
  { id: '02', bug: 'Real credentials committed to Git', fix: '.gitignore + placeholder template' },
  { id: '03', bug: 'ConfigMap defined but never used', fix: 'envFrom: configMapRef wiring' },
  { id: '04', bug: 'Kubeconfig mounted to /root, app runs non-root', fix: 'Correct path + KUBECONFIG env' },
  { id: '05', bug: 'Redis connected at module load — no retry', fix: 'Lazy get_redis() with exponential retry' },
  { id: '06', bug: 'No KUBECONFIG env var for local fallback', fix: 'os.environ.get respected' },
  { id: '07', bug: 'NAMESPACE hardcoded in code', fix: 'metadata.namespace fieldRef' },
  { id: '08', bug: 'Metrics Server not enabled by default', fix: 'README install step added' },
  { id: '09', bug: 'PVC defined after Deployment — pod stays Pending', fix: 'PVC moved to top of manifest' },
  { id: '10', bug: 'K8s API egress not scoped', fix: 'namespaceSelector: kube-system, port 443' },
  { id: '11', bug: 'No version pins in requirements.txt', fix: 'All packages pinned' },
  { id: '12', bug: 'requests library imported but unused', fix: 'Removed from dependencies' },
  { id: '13', bug: 'Missing metrics-server setup step in docs', fix: 'README updated with minikube addons' },
  { id: '14', bug: 'BOM character breaks YAML parsing', fix: 'Fresh cp ~/.kube/config workaround' },
];

interface Project {
  num: string;
  title: string;
  subtitle: string;
  desc: string;
  category: Exclude<Category, 'All'>[];
  stack: string[];
  github?: string;
  demo?: string;
  icon: typeof Layers;
  gradient: string;
  hasBugTable?: boolean;
}

const featured = {
  num: '01',
  title: 'wMind',
  subtitle: 'Manufacturing Intelligence Platform',
  desc: 'A distributed microservice platform that bridges industrial field devices to real-time analytics and AI-powered diagnostics. Built across Device Service, ESP32 firmware, React frontend, and AI RCA module.',
  stack: ['ASP.NET Core', 'React', 'RabbitMQ', 'InfluxDB', 'SQL Server', 'Qdrant', 'LLaMA', 'Docker', 'OpenTelemetry', 'ESP32'],
  github: 'https://github.com/varad1777/wMind',
  features: [
    'ModbusTCP signal acquisition from industrial hardware',
    'Event-driven data mesh via RabbitMQ (TLS-secured)',
    'Time-series storage in InfluxDB for high-frequency signals',
    'AI RCA — LLaMA + Gemini + Qdrant RAG pipeline',
    'Clean Architecture (Domain/Application/Infrastructure)',
    'JWT + 2FA auth, RBAC across all services',
  ],
};

const projects: Project[] = [
  {
    num: '02',
    title: 'DevOps Dashboard v2',
    subtitle: 'Kubernetes Observability & Control',
    desc: 'Real-time K8s monitoring with live pod management, replica scaling, HPA visibility, and cluster event streaming. Built by auditing a broken v1 and fixing 14 production-class bugs.',
    category: ['DevOps', 'Web'],
    stack: ['Python', 'Flask', 'Kubernetes', 'Docker', 'Redis'],
    github: 'https://github.com/yashkhandagale-dotcom/DockerDashboardV2',
    icon: Server,
    gradient: 'from-cyan-500/20 to-blue-500/20',
    hasBugTable: true,
  },
  {
    num: '03',
    title: 'ESP32 Layered Firmware',
    subtitle: 'Industrial IoT Edge Firmware',
    desc: 'Production-ready C++ firmware for an ESP32 acting as industrial edge gateway — dual Modbus protocols simultaneously, OPC-UA discovery, OTA updates, and live sensor streaming.',
    category: ['IoT'],
    stack: ['C++', 'ESP32', 'PlatformIO', 'ModbusTCP', 'ModbusRTU', 'OPC-UA'],
    github: 'https://github.com/yashkhandagale-dotcom/ESP32_LAYERED_FIRMWARE',
    icon: Cpu,
    gradient: 'from-orange-500/20 to-amber-500/20',
  },
  {
    num: '04',
    title: 'AI Resume Screening',
    subtitle: 'Full-Stack AI Matching Platform',
    desc: 'Role-based platform where companies post jobs and candidates upload PDF resumes. Flask microservice computes NLP match scores with separate company and candidate dashboards.',
    category: ['AI', 'Web'],
    stack: ['React', 'Flask', 'MongoDB', 'PyPDF2', 'NLP'],
    // github: undefined, // repo not yet public — remove this line and add the real URL when ready
    icon: Brain,
    gradient: 'from-violet-500/20 to-purple-500/20',
  },
  {
    num: '05',
    title: 'K8s CI/CD Pipeline',
    subtitle: 'Automated Microservices Deployment',
    desc: 'Helm-managed K8s cluster with GitHub Actions CI/CD, NGINX Ingress path-based routing, and HPA auto-scaling — full GitOps workflow on a local cluster.',
    category: ['DevOps'],
    stack: ['Kubernetes', 'Helm', 'GitHub Actions', 'Docker', 'NGINX'],
    // github: undefined, // repo not yet public — remove this line and add the real URL when ready
    icon: Layers,
    gradient: 'from-emerald-500/20 to-teal-500/20',
  },
  {
    num: '06',
    title: 'Credit Risk Analysis',
    subtitle: 'ML Risk Prediction Model',
    desc: 'XGBoost model predicting loan default with 86% ROC-AUC, using SMOTE for class imbalance handling and advanced feature engineering on financial datasets.',
    category: ['AI'],
    stack: ['Python', 'XGBoost', 'SMOTE', 'Scikit-learn'],
    // github: undefined, // repo not yet public — remove this line and add the real URL when ready
    icon: Brain,
    gradient: 'from-rose-500/20 to-pink-500/20',
  },
  {
    num: '07',
    title: 'Java Desktop & Web Suite',
    subtitle: 'Internship Portfolio Project',
    desc: 'Java desktop application with persistent storage paired with a JSP web portal on Apache Tomcat, integrated email workflows, and SOLID-driven architecture.',
    category: ['Web'],
    stack: ['Java', 'JSP', 'Tomcat', 'JDBC'],
    // github: undefined, // repo not yet public — remove this line and add the real URL when ready
    icon: Code2,
    gradient: 'from-yellow-500/20 to-orange-500/20',
  },
];

const CATEGORIES: Category[] = ['All', 'Web', 'IoT', 'AI', 'DevOps'];

function BugTable({ open }: { open: boolean }) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-3 overflow-hidden"
        >
          <div className="rounded border border-border/50 overflow-hidden">
            <div className="bg-muted/30 px-3 py-2 font-mono text-[11px] text-primary border-b border-border/50">
              // 14 bugs fixed — root cause + fix documented
            </div>
            <div className="divide-y divide-border/30 max-h-64 overflow-y-auto">
              {BUGS.map((b) => (
                <div key={b.id} className="px-3 py-2 grid grid-cols-[1.5rem_1fr] sm:grid-cols-[2rem_1fr_1fr] gap-2 sm:gap-3 text-[11px] hover:bg-muted/20 transition-colors">
                  <span className="font-mono text-primary/40">{b.id}</span>
                  <span className="text-muted-foreground">{b.bug}</span>
                  <span className="hidden sm:block text-foreground/70 font-mono">→ {b.fix}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ProjectCard({ proj, index }: { proj: Project; index: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });
  const [bugsOpen, setBugsOpen] = useState(false);
  const Icon = proj.icon;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      whileHover={{ y: -6 }}
      className="relative glass-card rounded-xl p-5 sm:p-6 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 group flex flex-col"
    >
      {/* Gradient thumbnail */}
      <div className={`relative aspect-[16/9] -mx-5 sm:-mx-6 -mt-5 sm:-mt-6 mb-4 rounded-t-xl overflow-hidden bg-gradient-to-br ${proj.gradient} border-b border-border/30`}>
        <div className="absolute inset-0 dot-grid opacity-30" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="p-4 rounded-2xl bg-background/40 backdrop-blur border border-border/40 group-hover:scale-110 transition-transform duration-500">
            <Icon className="w-8 h-8 sm:w-10 sm:h-10 text-primary" strokeWidth={1.4} />
          </div>
        </div>
        <span className="absolute top-3 right-3 font-display text-xs font-bold text-foreground/40 px-2 py-0.5 rounded bg-background/50 backdrop-blur border border-border/30">
          {proj.num}
        </span>
      </div>

      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <h3 className="font-display font-bold text-lg sm:text-xl group-hover:text-primary transition-colors leading-tight">
            {proj.title}
          </h3>
          <p className="font-mono text-[11px] text-primary/70 mt-0.5 truncate">{proj.subtitle}</p>
        </div>
      </div>

      <p className="text-muted-foreground text-sm leading-relaxed mb-4 flex-1">{proj.desc}</p>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {proj.stack.map((tech) => (
          <span key={tech} className="px-2 py-0.5 rounded-full border border-primary/20 font-mono text-[11px] text-primary/80 bg-primary/5">
            {tech}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-2 pt-3 border-t border-border/30">
        {proj.github && (
          <a
            href={proj.github}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-border text-xs font-mono text-muted-foreground hover:text-primary hover:border-primary/40 transition-all"
          >
            <Github className="w-3.5 h-3.5" /> GitHub
          </a>
        )}
        {proj.demo && (
          <a
            href={proj.demo}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-primary/40 text-xs font-mono text-primary hover:bg-primary/10 transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Live Demo
          </a>
        )}
      </div>

      {proj.hasBugTable && (
        <>
          <button
            onClick={() => setBugsOpen(!bugsOpen)}
            className="mt-3 flex items-center gap-1.5 text-[11px] font-mono text-primary hover:text-primary/80 transition-colors"
          >
            {bugsOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {bugsOpen ? 'hide' : 'show'} all 14 bugs fixed
          </button>
          <BugTable open={bugsOpen} />
        </>
      )}
    </motion.div>
  );
}

export default function Projects() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });
  const [activeCategory, setActiveCategory] = useState<Category>('All');

  const filtered = useMemo(
    () => (activeCategory === 'All' ? projects : projects.filter(p => p.category.includes(activeCategory))),
    [activeCategory]
  );

  return (
    <section id="projects" className="section-padding relative overflow-hidden">
      <div className="container-custom">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-10"
        >
          <span className="font-mono text-xs text-primary tracking-widest uppercase">// projects</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mt-2 mb-4">
            Things I've shipped
          </h2>
          <div className="accent-line w-24" />
        </motion.div>

        {/* Featured spotlight */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-12 glass-card rounded-2xl p-6 sm:p-8 lg:p-10 border-primary/30 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 grid lg:grid-cols-[1.4fr_1fr] gap-8 items-start">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/30 text-primary font-mono text-[11px]">
                  <Sparkles className="w-3 h-3" /> Featured · Industry 4.0
                </span>
              </div>
              <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-2 gradient-text">{featured.title}</h3>
              <p className="font-mono text-sm text-muted-foreground mb-4">{featured.subtitle}</p>
              <p className="text-foreground/80 text-sm sm:text-base leading-relaxed mb-5">{featured.desc}</p>

              <div className="flex flex-wrap gap-1.5 mb-5">
                {featured.stack.map(t => (
                  <span key={t} className="px-2.5 py-1 rounded-full border border-primary/30 font-mono text-[11px] text-primary bg-primary/5">{t}</span>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={featured.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30 transition-all"
                >
                  <Github className="w-4 h-4" /> View on GitHub
                </a>
              </div>
            </div>

            <div className="rounded-xl bg-card/60 border border-border/40 p-5 backdrop-blur">
              <p className="font-mono text-xs text-primary/70 mb-3">// key features</p>
              <ul className="space-y-2">
                {featured.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-xs sm:text-sm text-muted-foreground">
                    <span className="text-primary mt-0.5 flex-shrink-0">✦</span>
                    <span className="leading-relaxed">{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Filter bar */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="flex flex-wrap items-center gap-2 mb-8"
        >
          {CATEGORIES.map((cat) => {
            const count = cat === 'All' ? projects.length : projects.filter(p => p.category.includes(cat)).length;
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full font-mono text-xs transition-all border ${
                  active
                    ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20'
                    : 'bg-card/40 text-muted-foreground border-border hover:border-primary/40 hover:text-foreground'
                }`}
              >
                {cat} <span className="opacity-60">· {count}</span>
              </button>
            );
          })}
        </motion.div>

        {/* Grid — key includes activeCategory to re-mount cards cleanly on filter change */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          <AnimatePresence mode="wait">
            {filtered.map((proj, i) => (
              <ProjectCard key={`${activeCategory}-${proj.num}`} proj={proj} index={i} />
            ))}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <p className="text-center text-muted-foreground font-mono text-sm py-12">No projects in this category yet.</p>
        )}
      </div>
    </section>
  );
}