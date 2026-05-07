import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock, Tag } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { blogPosts } from "@/components/sections/Blog";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = blogPosts.find(p => p.slug === params.slug);
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? 'Post'} — Yash Khandagale` },
      { name: "description", content: loaderData?.excerpt },
    ],
  }),
  component: BlogPostPage,
  notFoundComponent: () => (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="font-display text-4xl font-bold gradient-text mb-4">Post not found</h1>
        <Link to="/blog" className="font-mono text-sm text-primary hover:underline">← Back to blog</Link>
      </div>
    </div>
  ),
});

// Simple Markdown-like renderer — handles headings, code blocks, bold, inline code, paragraphs
function renderContent(md: string): React.ReactNode[] {
  const lines = md.split('\n');
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let keyCount = 0;

  const key = () => `node-${keyCount++}`;

  const renderInline = (text: string): React.ReactNode => {
    // Handle **bold** and `inline code`
    const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((part, pi) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={pi}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={pi} className="px-1.5 py-0.5 rounded bg-primary/10 text-primary font-mono text-[0.82em]">{part.slice(1, -1)}</code>;
      }
      return part;
    });
  };

  while (i < lines.length) {
    const line = lines[i];

    // Code block
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3);
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      nodes.push(
        <div key={key()} className="my-5 rounded-lg overflow-hidden border border-border/50">
          {lang && (
            <div className="bg-muted/40 border-b border-border/40 px-4 py-1.5 font-mono text-[11px] text-primary/60">{lang}</div>
          )}
          <pre className="bg-muted/20 p-4 overflow-x-auto">
            <code className="font-mono text-sm text-foreground/90 whitespace-pre">{codeLines.join('\n')}</code>
          </pre>
        </div>
      );
      i++;
      continue;
    }

    // H2
    if (line.startsWith('## ')) {
      nodes.push(
        <h2 key={key()} className="font-display text-xl sm:text-2xl font-bold mt-10 mb-4 text-foreground">
          {line.slice(3)}
        </h2>
      );
      i++;
      continue;
    }

    // H3
    if (line.startsWith('### ')) {
      nodes.push(
        <h3 key={key()} className="font-display text-lg font-bold mt-7 mb-3 text-foreground">
          {line.slice(4)}
        </h3>
      );
      i++;
      continue;
    }

    // Empty line
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Paragraph — collect consecutive non-empty, non-special lines
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].startsWith('## ') &&
      !lines[i].startsWith('### ') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].startsWith('- ')
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    if (paraLines.length) {
      nodes.push(
        <p key={key()} className="text-foreground/80 leading-relaxed mb-4 text-sm sm:text-base">
          {renderInline(paraLines.join(' '))}
        </p>
      );
    }
  }

  return nodes;
}

const TAG_COLORS: Record<string, string> = {
  Architecture: "bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400",
  DevOps: "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400",
  AI: "bg-violet-500/10 border-violet-500/30 text-violet-600 dark:text-violet-400",
};

function BlogPostPage() {
  const post = Route.useLoaderData();
  const otherPosts = blogPosts.filter(p => p.slug !== post.slug);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-28 pb-20 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          {/* Back */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mb-8"
          >
            <Link to="/blog" className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-primary transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" /> All posts
            </Link>
          </motion.div>

          {/* Header */}
          <motion.header
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-10"
          >
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono text-[11px] ${TAG_COLORS[post.tag] ?? 'bg-primary/10 border-primary/30 text-primary'}`}>
                <Tag className="w-2.5 h-2.5" /> {post.tag}
              </span>
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                <Calendar className="w-3 h-3" /> {post.date}
              </span>
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                <Clock className="w-3 h-3" /> {post.readTime}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-5">
              {post.title}
            </h1>

            <p className="text-muted-foreground text-base sm:text-lg leading-relaxed border-l-2 border-primary/40 pl-4">
              {post.excerpt}
            </p>
          </motion.header>

          {/* Divider */}
          <div className="h-px bg-border/50 mb-10" />

          {/* Content */}
          <motion.article
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="prose-custom"
          >
            {renderContent(post.content)}
          </motion.article>

          {/* More posts */}
          {otherPosts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="mt-16 pt-10 border-t border-border/40"
            >
              <p className="font-mono text-xs text-primary/60 mb-6">// more posts</p>
              <div className="grid sm:grid-cols-2 gap-4">
                {otherPosts.slice(0, 2).map(p => (
                  <Link
                    key={p.slug}
                    to="/blog/$slug"
                    params={{ slug: p.slug }}
                    className="glass-card rounded-lg p-5 hover:border-primary/40 transition-all group block"
                  >
                    <span className={`inline-block px-2 py-0.5 rounded-full border font-mono text-[10px] mb-3 ${TAG_COLORS[p.tag] ?? 'bg-primary/10 border-primary/30 text-primary'}`}>
                      {p.tag}
                    </span>
                    <h4 className="font-display font-semibold text-sm leading-snug group-hover:text-primary transition-colors mb-2">
                      {p.title}
                    </h4>
                    <span className="font-mono text-[11px] text-muted-foreground">{p.readTime}</span>
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
