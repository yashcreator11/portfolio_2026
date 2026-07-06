import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Github, Linkedin, Mail, Download } from 'lucide-react';

const TYPEWRITER_WORDS = ['microservices', 'REST APIs', 'event-driven systems', 'full-stack apps', 'backend services'];
const TECH_PILLS = ['ASP.NET Core', 'React', 'RabbitMQ', 'SQL Server', 'MongoDB', 'InfluxDB', 'Docker', 'GitHub Actions', 'OpenTelemetry', 'SonarCloud', 'k6'];

function SystemDiagram() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const nodes = [
      { id: 'client', label: 'Client', x: 0.08, y: 0.5, color: '#00D4FF' },
      { id: 'gateway', label: 'API Gateway', x: 0.28, y: 0.3, color: '#00D4FF' },
      { id: 'rabbit', label: 'RabbitMQ', x: 0.5, y: 0.5, color: '#00D4FF' },
      { id: 'serviceA', label: 'Service A', x: 0.72, y: 0.3, color: '#00D4FF' },
      { id: 'db', label: 'SQL Server', x: 0.88, y: 0.18, color: '#00D4FF' },
      { id: 'serviceB', label: 'Service B', x: 0.72, y: 0.72, color: '#00D4FF' },
      { id: 'frontend', label: 'React UI', x: 0.92, y: 0.5, color: '#00D4FF' },
    ];

    const edges = [
      { from: 'client', to: 'gateway' },
      { from: 'gateway', to: 'rabbit' },
      { from: 'rabbit', to: 'serviceA' },
      { from: 'serviceA', to: 'db' },
      { from: 'rabbit', to: 'serviceB' },
      { from: 'serviceA', to: 'frontend' },
      { from: 'serviceB', to: 'frontend' },
    ];

    let particles: Array<{ edge: number; t: number; speed: number }> = [];
    let tick = 0;

    const getPos = (node: typeof nodes[0], w: number, h: number) => ({
      x: node.x * w,
      y: node.y * h,
    });

    const draw = () => {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Dot grid background
      ctx.fillStyle = 'rgba(0,212,255,0.04)';
      for (let x = 0; x < W; x += 24) {
        for (let y = 0; y < H; y += 24) {
          ctx.beginPath();
          ctx.arc(x, y, 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Edges
      edges.forEach((edge) => {
        const from = nodes.find(n => n.id === edge.from)!;
        const to = nodes.find(n => n.id === edge.to)!;
        const fp = getPos(from, W, H);
        const tp = getPos(to, W, H);
        ctx.beginPath();
        ctx.moveTo(fp.x, fp.y);
        ctx.lineTo(tp.x, tp.y);
        ctx.strokeStyle = 'rgba(0,212,255,0.12)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // Spawn particles
      if (tick % 40 === 0 && particles.length < 20) {
        const edgeIdx = Math.floor(Math.random() * edges.length);
        particles.push({ edge: edgeIdx, t: 0, speed: 0.004 + Math.random() * 0.004 });
      }
      tick++;

      // Draw & move particles
      particles = particles.filter(p => {
        const edge = edges[p.edge];
        const from = nodes.find(n => n.id === edge.from)!;
        const to = nodes.find(n => n.id === edge.to)!;
        const fp = getPos(from, W, H);
        const tp = getPos(to, W, H);
        const px = fp.x + (tp.x - fp.x) * p.t;
        const py = fp.y + (tp.y - fp.y) * p.t;
        const alpha = Math.sin(p.t * Math.PI);
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,212,255,${alpha * 0.9})`;
        ctx.fill();
        // Glow
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,212,255,${alpha * 0.2})`;
        ctx.fill();
        p.t += p.speed;
        return p.t < 1;
      });

      // Nodes
      nodes.forEach((node) => {
        const { x, y } = getPos(node, W, H);
        const pulse = 1 + Math.sin(tick * 0.03 + node.x * 10) * 0.08;

        // Node glow
        const grad = ctx.createRadialGradient(x, y, 0, x, y, 20 * pulse);
        grad.addColorStop(0, 'rgba(0,212,255,0.15)');
        grad.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(x, y, 20 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // Node box
        const boxW = 68, boxH = 26;
        ctx.beginPath();
        ctx.roundRect(x - boxW / 2, y - boxH / 2, boxW, boxH, 4);
        ctx.fillStyle = 'rgba(10,14,22,0.85)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,212,255,0.4)';
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // Label
        ctx.font = '10px JetBrains Mono, monospace';
        ctx.fillStyle = '#00D4FF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(node.label, x, y);
      });

      animRef.current = requestAnimationFrame(draw);
    };

    const resize = () => {
      const rect = canvas.parentElement!.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };

    resize();
    window.addEventListener('resize', resize);
    draw();

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="relative w-full h-full min-h-[280px]">
      <canvas ref={canvasRef} className="w-full h-full rounded-lg" style={{ display: 'block' }} />
    </div>
  );
}

function TypewriterText() {
  const [wordIndex, setWordIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [charIndex, setCharIndex] = useState(0);

  useEffect(() => {
    const current = TYPEWRITER_WORDS[wordIndex];
    let timeout: ReturnType<typeof setTimeout>;

    if (!isDeleting && charIndex < current.length) {
      timeout = setTimeout(() => setCharIndex(c => c + 1), 70);
    } else if (!isDeleting && charIndex === current.length) {
      timeout = setTimeout(() => setIsDeleting(true), 1800);
    } else if (isDeleting && charIndex > 0) {
      timeout = setTimeout(() => setCharIndex(c => c - 1), 40);
    } else if (isDeleting && charIndex === 0) {
      setIsDeleting(false);
      setWordIndex(i => (i + 1) % TYPEWRITER_WORDS.length);
    }

    setDisplayText(current.slice(0, charIndex));
    return () => clearTimeout(timeout);
  }, [charIndex, isDeleting, wordIndex]);

  return (
    <span className="text-primary font-mono">
      {displayText}
      <span className="animate-pulse">_</span>
    </span>
  );
}

export default function Hero() {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" className="relative min-h-screen flex items-center overflow-hidden pt-16">
      {/* Background grid */}
      <div className="absolute inset-0 dot-grid opacity-30 dark:opacity-20" />

      {/* Subtle radial glow */}
      <div className="absolute top-1/3 left-1/4 w-96 h-96 rounded-full bg-primary/5 dark:bg-primary/8 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-primary/3 dark:bg-primary/5 blur-[100px] pointer-events-none" />

      <div className="container-custom relative z-10 py-12 lg:py-0">
        <div className="grid lg:grid-cols-[1fr_1fr] gap-12 lg:gap-16 items-center">
          {/* Left: Text */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-4"
            >
              <span className="font-mono text-xs text-primary tracking-widest uppercase">
                // Software Engineer
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold leading-[1.05] mb-6 tracking-tight"
            >
              Building systems
              <br />
              <span className="text-primary">that actually work</span>
              <br />
              in production.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-muted-foreground text-base sm:text-lg max-w-lg mb-3 leading-relaxed"
            >
              I design and ship <TypewriterText /> — from clean API layers to resilient, event-driven pipelines that hold up under real load.
            </motion.p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-muted-foreground/60 text-sm font-mono mb-8"
            >
              Mumbai, India · Software Engineer
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex flex-wrap items-center gap-3 mb-8"
            >
              <button
                onClick={() => scrollTo('projects')}
                className="flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all hover:shadow-lg hover:shadow-primary/25"
              >
                View Projects
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="/Yash_Khandagale_Resume_v2.pdf"
                download
                className="flex items-center gap-2 px-5 py-2.5 rounded border border-border text-foreground/80 text-sm font-semibold hover:border-primary/50 hover:text-foreground transition-all"
              >
                <Download className="w-4 h-4" />
                Resume
              </a>
              <button
                onClick={() => scrollTo('contact')}
                className="text-sm text-muted-foreground hover:text-primary transition-colors font-mono"
              >
                Get in touch ↗
              </button>
            </motion.div>

            {/* Social links */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="flex items-center gap-3"
            >
              {[
                { icon: Github, href: 'https://github.com/yashkhandagale-dotcom', label: 'GitHub' },
                { icon: Linkedin, href: 'https://linkedin.com/in/yash-khandagale', label: 'LinkedIn' },
                { icon: Mail, href: 'mailto:yashkhandagale9619@gmail.com', label: 'Email' },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="p-2 rounded border border-border/50 text-muted-foreground hover:text-primary hover:border-primary/40 transition-all"
                >
                  <s.icon className="w-4 h-4" />
                </a>
              ))}
            </motion.div>
          </div>

          {/* Right: Animated system diagram */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="relative hidden lg:block"
          >
            <div className="rounded-lg border border-border/40 bg-card/50 backdrop-blur p-1 overflow-hidden">
              {/* Terminal bar */}
              <div className="flex items-center gap-1.5 px-3 py-2 border-b border-border/30 mb-1">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/40" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-500/40" />
                <span className="ml-2 font-mono text-xs text-muted-foreground">system topology</span>
              </div>
              <div className="h-[280px] lg:h-[320px]">
                <SystemDiagram />
              </div>
            </div>
            {/* Corner labels */}
            <div className="absolute -bottom-3 right-4 font-mono text-[10px] text-primary/50">
              live data flow simulation
            </div>
          </motion.div>
        </div>

        {/* Tech strip ticker */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mt-12 lg:mt-16 overflow-hidden relative"
        >
          <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
          <div className="flex gap-3" style={{ animation: 'ticker 30s linear infinite', width: 'max-content' }}>
            {[...TECH_PILLS, ...TECH_PILLS].map((tech, i) => (
              <span
                key={i}
                className="flex-shrink-0 px-3 py-1 rounded-full border border-border/50 text-xs font-mono text-muted-foreground bg-card/30 whitespace-nowrap"
              >
                {tech}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}