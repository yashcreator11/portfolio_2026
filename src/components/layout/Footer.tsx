import { Github, Linkedin, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-border/40 py-8 mt-8">
      <div className="container-custom flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded border border-primary/40 flex items-center justify-center">
            <span className="font-mono text-[10px] font-bold text-primary">YK</span>
          </div>
          <span className="font-mono text-xs text-muted-foreground">Yash Khandagale · Mumbai, India</span>
        </div>
        <span className="font-mono text-xs text-muted-foreground/60">
          Building production systems — not tutorials.
        </span>
        <div className="flex items-center gap-3">
          {[
            { icon: Github, href: 'https://github.com/yashkhandagale-dotcom' },
            { icon: Linkedin, href: 'https://linkedin.com/in/yash-khandagale' },
            { icon: Mail, href: 'mailto:yashkhandagale9619@gmail.com' },
          ].map((s, i) => (
            <a key={i} href={s.href} target="_blank" rel="noopener noreferrer"
              className="text-muted-foreground/60 hover:text-primary transition-colors">
              <s.icon className="w-4 h-4" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
