import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation, useNavigate } from '@tanstack/react-router';
import { Menu, X, Sun, Moon, Download } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';

const BLOG_URL = 'https://blog.yashkhandagale.in';

const navLinks = [
  { name: 'About', id: 'about' },
  { name: 'Projects', id: 'projects' },
  { name: 'Experience', id: 'experience' },
  { name: 'Skills', id: 'skills' },
  { name: 'Blog', id: 'blog', external: true, href: BLOG_URL },
  { name: 'Contact', id: 'contact' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const onHome = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
      const sections = ['home', 'about', 'projects', 'experience', 'skills', 'contact'];
      for (const section of [...sections].reverse()) {
        const el = document.getElementById(section);
        if (el && el.getBoundingClientRect().top <= 150) {
          setActiveSection(section);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const goTo = (link: typeof navLinks[number]) => {
    setIsOpen(false);
    if (!onHome) {
      navigate({ to: '/', hash: link.id });
      return;
    }
    document.getElementById(link.id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          scrolled
            ? 'bg-background/80 backdrop-blur-xl border-b border-border/50 shadow-lg'
            : 'bg-transparent'
        )}
      >
        <div className="container-custom">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded border border-primary/50 flex items-center justify-center group-hover:border-primary group-hover:glow-primary transition-all">
                <span className="font-mono text-xs font-bold text-primary">YK</span>
              </div>
              <span className="font-mono text-sm font-semibold hidden sm:inline">yash<span className="text-primary">.dev</span></span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                if (link.external) {
                  return (
                    <a
                      key={link.name}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded text-sm font-mono transition-all duration-200 text-muted-foreground hover:text-foreground"
                    >
                      {link.name} ↗
                    </a>
                  );
                }
                const isActive = onHome && activeSection === link.id;
                return (
                  <button
                    key={link.name}
                    onClick={() => goTo(link)}
                    className={cn(
                      'px-3 py-1.5 rounded text-sm font-mono transition-all duration-200',
                      isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {isActive && <span className="text-primary mr-1 opacity-60">//</span>}
                    {link.name}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={toggleTheme}
                className="p-2 rounded text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <a
                href="/Yash_Khandagale_Resume_v2.pdf"
                download
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded border border-primary/40 text-primary text-sm font-mono hover:bg-primary/10 hover:border-primary transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                Resume
              </a>
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="md:hidden p-2 rounded text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Toggle menu"
              >
                {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed inset-0 z-40 md:hidden bg-background/95 backdrop-blur-xl pt-16"
          >
            <div className="container-custom py-8 flex flex-col gap-2">
              {navLinks.map((link, i) =>
                link.external ? (
                  <motion.a
                    key={link.name}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 py-3 px-4 rounded border border-border/40 text-left text-sm font-mono text-muted-foreground hover:text-primary hover:border-primary/40 transition-all"
                  >
                    <span className="text-primary/40">0{i + 1}</span>
                    {link.name} ↗
                  </motion.a>
                ) : (
                  <motion.button
                    key={link.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => goTo(link)}
                    className="flex items-center gap-3 py-3 px-4 rounded border border-border/40 text-left text-sm font-mono text-muted-foreground hover:text-primary hover:border-primary/40 transition-all"
                  >
                    <span className="text-primary/40">0{i + 1}</span>
                    {link.name}
                  </motion.button>
                )
              )}
              <a
                href="/Yash_Khandagale_Resume_v2.pdf"
                download
                className="mt-4 flex items-center justify-center gap-2 py-3 px-4 rounded border border-primary/40 text-primary text-sm font-mono hover:bg-primary/10 transition-all"
              >
                <Download className="w-4 h-4" />
                Download Resume
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}