import { motion } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef } from 'react';
import { Award } from 'lucide-react';

const experiences = [
  {
    title: 'Software Engineer',
    company: 'Wonderbiz Technologies Pvt. Ltd.',
    location: 'Thane, India',
    period: 'Oct 2025 – Present',
    type: 'full-time',
    bullets: [
      'Built the Device Service microservice (ASP.NET Core) — REST APIs for device onboarding, CRUD, and real-time signal acquisition from industrial hardware over ModbusTCP.',
      'Designed the RabbitMQ pub/sub pipeline connecting Device → Asset services, replacing synchronous coupling with reliable async event-driven messaging.',
      'Implemented JWT + RBAC (Admin/Engineer roles) and Polly-based retry + circuit breaker for inter-service HTTP resilience across the microservice mesh.',
      'Set up OpenTelemetry distributed tracing with Jaeger and custom API logging middleware persisting request/response metrics to SQL Server via EF Core.',
      'Built the React (TypeScript) frontend — device management UI, signal dashboards (Recharts), AI Root Cause Analysis module (LLaMA/Gemini + Qdrant RAG), report exports (CSV/PDF/Excel).',
      'Developed layered C++ firmware for ESP32 Edge Gateway — Modbus TCP/RTU, OPC-UA; OTA firmware updates replacing simulated data with live hardware input.',
      'Containerized all services with Docker Compose; ran k6 load tests and implemented rate limiting validated under concurrent user load.',
      'Set up SonarQube for code quality analysis and integrated GitHub Actions with SonarCloud for automated quality checks on every push.',
    ],
  },
  {
    title: 'Java Developer Intern',
    company: 'Java Sparx Solution',
    location: 'Thane, India',
    period: 'Jun 2024 – Jul 2024',
    type: 'internship',
    bullets: [
      'Built a Java desktop application with persistent storage and a JSP web portal deployed on Apache Tomcat.',
      'Integrated email notification workflows; applied SOLID principles throughout the codebase.',
    ],
  },
];

const certifications = [
  {
    title: 'Google Data Analytics Professional',
    issuer: 'Coursera (Google)',
    date: 'Dec 2024',
  },
];

const education = {
  degree: 'B.E. Computer Engineering',
  institution: 'Watumull Institute of Engineering & Technology, Mumbai',
  period: '2021 – 2025',
  cgpa: '7.92',
};

export default function Experience() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <section id="experience" className="section-padding relative bg-secondary/20 dark:bg-secondary/10 overflow-hidden">
      <div className="container-custom">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <span className="font-mono text-xs text-primary tracking-widest uppercase">// experience</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mt-2 mb-4">
            Professional Journey
          </h2>
          <div className="accent-line w-24" />
        </motion.div>

        {/* Timeline */}
        <div className="relative">
          <div className="absolute left-3 top-0 bottom-0 w-px bg-border/50 hidden sm:block" />

          <div className="space-y-8">
            {experiences.map((exp, i) => (
              <motion.div
                key={exp.company + exp.period}
                initial={{ opacity: 0, x: -20 }}
                animate={isInView ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                className="sm:pl-10 relative"
              >
                {/* Timeline dot */}
                <div className="hidden sm:flex absolute left-0 top-4 w-7 h-7 rounded-full bg-primary/10 border border-primary/30 items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-primary" />
                </div>

                <div className="glass-card rounded-lg p-5 sm:p-6 hover:border-primary/20 transition-all duration-300">
                  {/* Header: stacked on mobile, side-by-side on sm+ */}
                  <div className="flex flex-col gap-2 mb-4 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                    <div className="min-w-0">
                      <h3 className="font-display font-bold text-base sm:text-lg leading-snug">{exp.title}</h3>
                      <p className="text-primary font-medium text-sm mt-0.5">{exp.company}</p>
                    </div>
                    <div className="flex flex-row flex-wrap items-center gap-x-3 gap-y-1 sm:flex-col sm:items-end sm:gap-1 shrink-0">
                      <span className="font-mono text-xs text-muted-foreground">{exp.period}</span>
                      <span className="font-mono text-xs text-muted-foreground">{exp.location}</span>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-mono ${exp.type === 'full-time' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                        {exp.type === 'full-time' ? 'Full-time' : 'Internship'}
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-2">
                    {exp.bullets.map((b, bi) => (
                      <li key={bi} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="text-primary/60 mt-1 shrink-0 text-xs">→</span>
                        <span className="leading-relaxed min-w-0">{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Education + Certs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mt-10 grid sm:grid-cols-2 gap-4"
        >
          {/* Education */}
          <div className="glass-card rounded-lg p-5">
            <p className="font-mono text-xs text-primary/60 mb-3">// education</p>
            <h4 className="font-display font-semibold text-base leading-snug">{education.degree}</h4>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{education.institution}</p>
            <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
              <span className="font-mono text-xs text-muted-foreground">{education.period}</span>
              <span className="font-mono text-xs text-primary">CGPA: {education.cgpa}</span>
            </div>
          </div>

          {/* Certifications + Leadership */}
          <div className="glass-card rounded-lg p-5">
            <p className="font-mono text-xs text-primary/60 mb-3">// certifications & leadership</p>
            {certifications.map((c) => (
              <div key={c.title} className="flex items-start gap-2 mb-3">
                <Award className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-snug">{c.title}</p>
                  <p className="font-mono text-xs text-muted-foreground mt-0.5">{c.issuer} · {c.date}</p>
                </div>
              </div>
            ))}
            <div className="mt-2 text-xs text-muted-foreground leading-relaxed">
              Led 50+ member student council — organized 10+ events with 300+ participants.
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}