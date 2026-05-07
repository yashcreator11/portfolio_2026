import { motion, useInView } from 'framer-motion';
import { useRef, useState } from 'react';
import { Mail, Github, Linkedin, Send, Copy, Check, Loader2, Download, MapPin } from 'lucide-react';
import { toast } from 'sonner';

export default function Contact() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });

  const EMAIL = 'yashkhandagale9619@gmail.com';

  // ─────────────────────────────────────────────────────────────────────────────
  // FORMSPREE SETUP (one-time, takes 2 minutes):
  //   1. Go to https://formspree.io/register — free account, no credit card.
  //   2. Click "New Form", name it "Portfolio Contact", set email to yashkhandagale9619@gmail.com
  //   3. Copy the form ID from the URL (looks like "xpznkwqr") and paste it below.
  // Until then, the form opens your mail client as a reliable fallback.
  // ─────────────────────────────────────────────────────────────────────────────
  const FORMSPREE_ID = 'YOUR_FORM_ID'; // ← replace with your actual Formspree form ID

  const copyEmail = () => {
    navigator.clipboard.writeText(EMAIL);
    setCopied(true);
    toast.success('Email copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.error('Please fill in all fields.');
      return;
    }
    setIsSubmitting(true);

    try {
      if (FORMSPREE_ID === 'YOUR_FORM_ID') {
        // Fallback: mailto link when Formspree isn't configured yet
        const subject = encodeURIComponent(`Portfolio contact from ${formData.name}`);
        const body = encodeURIComponent(
          `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`
        );
        window.open(`mailto:${EMAIL}?subject=${subject}&body=${body}`, '_blank');
        toast.success('Opening your mail client — hit send to reach me!');
        setFormData({ name: '', email: '', message: '' });
        setIsSubmitting(false);
        return;
      }

      const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          message: formData.message,
        }),
      });

      if (res.ok) {
        toast.success("Message sent! I'll get back to you soon.");
        setFormData({ name: '', email: '', message: '' });
      } else {
        const data = await res.json();
        const errMsg = data?.errors?.map((e: { message: string }) => e.message).join(', ') || 'Something went wrong.';
        toast.error(errMsg);
      }
    } catch {
      toast.error('Network error — please try emailing directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <section id="contact" className="section-padding relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-96 h-96 max-w-full rounded-full bg-primary/10 dark:bg-primary/8 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-72 h-72 max-w-full rounded-full bg-accent/10 dark:bg-accent/5 blur-[100px] pointer-events-none" />

      <div className="container-custom relative z-10">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-10 sm:mb-12 text-center sm:text-left"
        >
          <span className="font-mono text-xs text-primary tracking-widest uppercase">// let's build</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mt-2 mb-2 leading-tight">
            Got a hard problem?
          </h2>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 gradient-text leading-tight">
            Let's solve it together.
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto sm:mx-0 leading-relaxed text-sm sm:text-base">
            Open to full-time roles in distributed systems, backend engineering, DevOps, or industrial IoT. Remote-friendly.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-6 lg:gap-8">
          {/* Left: contact links */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-3 sm:space-y-4 min-w-0"
          >
            <button
              onClick={copyEmail}
              className="w-full flex items-center gap-3 sm:gap-4 p-4 rounded-lg glass-card hover:border-primary/40 transition-all group text-left min-w-0"
            >
              <div className="p-2.5 rounded border border-primary/20 bg-primary/5 group-hover:bg-primary/10 transition-all flex-shrink-0">
                <Mail className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-mono text-xs text-muted-foreground mb-0.5">Email</p>
                <p className="text-sm font-medium truncate">{EMAIL}</p>
              </div>
              {copied ? (
                <Check className="w-4 h-4 text-primary flex-shrink-0" />
              ) : (
                <Copy className="w-4 h-4 text-muted-foreground group-hover:text-primary flex-shrink-0 transition-colors" />
              )}
            </button>

            {[
              { icon: Github, label: 'GitHub', href: 'https://github.com/yashkhandagale-dotcom', handle: 'yashkhandagale-dotcom' },
              { icon: Linkedin, label: 'LinkedIn', href: 'https://linkedin.com/in/yash-khandagale', handle: 'yash-khandagale' },
              { icon: MapPin, label: 'Location', href: '#', handle: 'Mumbai, India' },
            ].map((s) => (
              <a
                key={s.label}
                href={s.href}
                target={s.href.startsWith('http') ? '_blank' : undefined}
                rel="noopener noreferrer"
                className="flex items-center gap-3 sm:gap-4 p-4 rounded-lg glass-card hover:border-primary/40 transition-all group min-w-0"
              >
                <div className="p-2.5 rounded border border-primary/20 bg-primary/5 group-hover:bg-primary/10 transition-all flex-shrink-0">
                  <s.icon className="w-4 h-4 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-xs text-muted-foreground mb-0.5">{s.label}</p>
                  <p className="text-sm font-medium truncate">{s.handle}</p>
                </div>
              </a>
            ))}

            {/* Resume download — place Yash_Khandagale_Resume.pdf in your /public folder */}
            <a
              href="/Yash_Khandagale_Resume.pdf"
              download
              className="flex items-center justify-center gap-2 p-4 rounded-lg border border-primary/40 text-primary font-mono text-sm hover:bg-primary/10 transition-all"
            >
              <Download className="w-4 h-4" />
              Download Resume
            </a>
          </motion.div>

          {/* Right: form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="min-w-0"
          >
            <form onSubmit={handleSubmit} className="glass-card rounded-lg p-5 sm:p-6 lg:p-8 space-y-4">
              <p className="font-mono text-xs text-primary/70 mb-2">// send a message</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { name: 'name', label: 'Name', placeholder: 'Jane Smith', type: 'text' },
                  { name: 'email', label: 'Email', placeholder: 'jane@example.com', type: 'email' },
                ].map((f) => (
                  <div key={f.name} className="min-w-0">
                    <label htmlFor={f.name} className="block font-mono text-xs text-muted-foreground mb-1.5">{f.label}</label>
                    <input
                      type={f.type}
                      id={f.name}
                      name={f.name}
                      value={formData[f.name as keyof typeof formData]}
                      onChange={handleChange}
                      required
                      placeholder={f.placeholder}
                      className="w-full px-3 py-2.5 rounded border border-border bg-background/60 text-sm font-mono focus:border-primary focus:ring-1 focus:ring-primary/30 outline-none transition-all placeholder:text-muted-foreground/50"
                    />
                  </div>
                ))}
              </div>
              <div>
                <label htmlFor="message" className="block font-mono text-xs text-muted-foreground mb-1.5">Message</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={5}
                  placeholder="Tell me about the role or project..."
                  className="w-full px-3 py-2.5 rounded border border-border bg-background/60 text-sm font-mono focus:border-primary focus:ring-1 focus:ring-primary/30 outline-none transition-all resize-none placeholder:text-muted-foreground/50"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 disabled:opacity-60 transition-all hover:shadow-lg hover:shadow-primary/25"
              >
                {isSubmitting ? (
                  <><Loader2 className="w-4 h-4 animate-spin" />Sending...</>
                ) : (
                  <><Send className="w-4 h-4" />Send Message</>
                )}
              </button>
              <p className="text-[11px] font-mono text-muted-foreground/60 text-center">
                Messages go straight to my inbox
              </p>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}