import React, { useEffect } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock, Tag } from "lucide-react";
// NOTE: mermaid is NOT imported at the top level — it uses browser-only APIs
// (document, window) that crash Cloudflare Workers during SSR.
// It is dynamically imported inside useEffect (client-only) below.
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { blogPosts } from "@/components/sections/Blog";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = blogPosts.find((p) => p.slug === params.slug);
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Post"} — Yash Khandagale` },
      { name: "description", content: loaderData?.excerpt },
    ],
  }),
  component: BlogPostPage,
  notFoundComponent: () => (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="font-display text-4xl font-bold gradient-text mb-4">
          Post not found
        </h1>
        <Link
          to="/blog"
          className="font-mono text-sm text-primary hover:underline"
        >
          ← Back to blog
        </Link>
      </div>
    </div>
  ),
});

// ─── Inline renderer ───────────────────────────────────────────────────────────
function renderInline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, pi) => {
    if (part.startsWith("**") && part.endsWith("**"))
      return <strong key={pi}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`"))
      return (
        <code
          key={pi}
          className="px-1.5 py-0.5 rounded bg-primary/10 text-primary font-mono text-[0.82em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    return part;
  });
}

// ─── Table renderer ────────────────────────────────────────────────────────────
function renderTable(tableLines: string[]): React.ReactNode {
  const rows = tableLines
    .filter((l) => !l.match(/^\|[-| :]+\|$/))
    .map((l) =>
      l
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim())
    );

  if (rows.length === 0) return null;
  const [header, ...body] = rows;

  return (
    <div className="overflow-x-auto my-6 rounded-lg border border-border/50">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-primary/5 border-b border-border/50">
            {header.map((cell, ci) => (
              <th
                key={ci}
                className="px-4 py-2.5 text-left font-mono text-xs text-primary font-semibold whitespace-nowrap"
              >
                {renderInline(cell)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, ri) => (
            <tr
              key={ri}
              className="border-b border-border/30 last:border-0 hover:bg-muted/20 transition-colors"
            >
              {row.map((cell, ci) => (
                <td
                  key={ci}
                  className="px-4 py-2.5 font-mono text-[0.8rem] text-foreground/80"
                >
                  {renderInline(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Main markdown renderer ────────────────────────────────────────────────────
function renderContent(md: string): React.ReactNode[] {
  const lines = md.split("\n");
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let keyCount = 0;
  const key = () => `node-${keyCount++}`;

  while (i < lines.length) {
    const line = lines[i];

    // ── Code / Mermaid block ──────────────────────────────────────────────────
    if (line.trim().startsWith("```")) {
      const lang = line.trim().slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (lang === "mermaid") {
        nodes.push(
          <div key={key()} className="my-6 flex justify-center">
            <div className="mermaid w-full max-w-2xl rounded-xl border border-border/40 bg-muted/10 p-4 overflow-x-auto">
              {codeLines.join("\n")}
            </div>
          </div>
        );
      } else {
        nodes.push(
          <div
            key={key()}
            className="my-5 rounded-lg overflow-hidden border border-border/50"
          >
            {lang && (
              <div className="bg-muted/40 border-b border-border/40 px-4 py-1.5 font-mono text-[11px] text-primary/60">
                {lang}
              </div>
            )}
            <pre className="bg-muted/20 p-4 overflow-x-auto">
              <code className="font-mono text-sm text-foreground/90 whitespace-pre">
                {codeLines.join("\n")}
              </code>
            </pre>
          </div>
        );
      }
      i++;
      continue;
    }

    // ── Table ─────────────────────────────────────────────────────────────────
    if (line.trim().startsWith("|") && line.trim().endsWith("|")) {
      const tableLines: string[] = [];
      while (
        i < lines.length &&
        lines[i].trim().startsWith("|") &&
        lines[i].trim().endsWith("|")
      ) {
        tableLines.push(lines[i]);
        i++;
      }
      nodes.push(<React.Fragment key={key()}>{renderTable(tableLines)}</React.Fragment>);
      continue;
    }

    // ── H2 ────────────────────────────────────────────────────────────────────
    if (line.startsWith("## ")) {
      nodes.push(
        <h2
          key={key()}
          className="font-display text-xl sm:text-2xl font-bold mt-12 mb-4 text-foreground border-l-2 border-primary pl-4"
        >
          {line.slice(3)}
        </h2>
      );
      i++;
      continue;
    }

    // ── H3 ────────────────────────────────────────────────────────────────────
    if (line.startsWith("### ")) {
      nodes.push(
        <h3
          key={key()}
          className="font-display text-lg font-bold mt-8 mb-3 text-foreground"
        >
          {line.slice(4)}
        </h3>
      );
      i++;
      continue;
    }

    // ── Checklist (must come before unordered list) ───────────────────────────
    if (
      line.trimStart().startsWith("- [ ]") ||
      line.trimStart().startsWith("- [x]")
    ) {
      const items: Array<{ text: string; checked: boolean }> = [];
      while (
        i < lines.length &&
        (lines[i].trimStart().startsWith("- [ ]") ||
          lines[i].trimStart().startsWith("- [x]"))
      ) {
        const checked = lines[i].trimStart().startsWith("- [x]");
        const text = lines[i].trimStart().slice(5).trim();
        items.push({ text, checked });
        i++;
      }
      nodes.push(
        <ul key={key()} className="my-4 space-y-2 pl-0">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="flex gap-2.5 text-foreground/80 text-sm leading-relaxed"
            >
              <span
                className={`mt-0.5 w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center text-[10px] font-bold ${
                  item.checked
                    ? "bg-primary border-primary text-primary-foreground"
                    : "border-border/60"
                }`}
              >
                {item.checked && "✓"}
              </span>
              <span className={item.checked ? "line-through opacity-50" : ""}>
                {renderInline(item.text)}
              </span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // ── Unordered list ────────────────────────────────────────────────────────
    if (line.trimStart().startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trimStart().startsWith("- ")) {
        items.push(lines[i].trimStart().slice(2));
        i++;
      }
      nodes.push(
        <ul key={key()} className="my-4 space-y-2 pl-0">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="flex gap-2.5 text-foreground/80 text-sm sm:text-base leading-relaxed"
            >
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // ── Ordered list ──────────────────────────────────────────────────────────
    if (/^\d+\.\s/.test(line.trimStart())) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trimStart())) {
        items.push(lines[i].trimStart().replace(/^\d+\.\s/, ""));
        i++;
      }
      nodes.push(
        <ol key={key()} className="my-4 space-y-2 pl-0">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="flex gap-3 text-foreground/80 text-sm sm:text-base leading-relaxed"
            >
              <span className="font-mono text-primary text-xs font-bold mt-0.5 flex-shrink-0 w-5 text-right">
                {idx + 1}.
              </span>
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // ── Empty line ────────────────────────────────────────────────────────────
    if (line.trim() === "") {
      i++;
      continue;
    }

    // ── Paragraph ─────────────────────────────────────────────────────────────
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].startsWith("## ") &&
      !lines[i].startsWith("### ") &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trimStart().startsWith("- ") &&
      !(lines[i].trim().startsWith("|") && lines[i].trim().endsWith("|")) &&
      !/^\d+\.\s/.test(lines[i].trimStart())
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    if (paraLines.length) {
      nodes.push(
        <p
          key={key()}
          className="text-foreground/80 leading-relaxed mb-4 text-sm sm:text-base"
        >
          {renderInline(paraLines.join(" "))}
        </p>
      );
    }
  }

  return nodes;
}

// ─── Tag colors ───────────────────────────────────────────────────────────────
const TAG_COLORS: Record<string, string> = {
  Architecture:
    "bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400",
  DevOps:
    "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400",
  AI: "bg-violet-500/10 border-violet-500/30 text-violet-600 dark:text-violet-400",
};

// ─── Page component ───────────────────────────────────────────────────────────
function BlogPostPage() {
  const post = Route.useLoaderData();
  const otherPosts = blogPosts.filter((p) => p.slug !== post.slug);
  const content = post.content;

  useEffect(() => {
    // Dynamic import — mermaid only loads in the browser, never on the server.
    // This prevents the Cloudflare Worker SSR crash caused by mermaid's use of
    // browser-only globals (document.createElement, window, etc.).
    import("mermaid").then((mod) => {
      const mermaid = mod.default;
      mermaid.initialize({
        startOnLoad: false,
        theme: "neutral",
        themeVariables: {
          fontSize: "13px",
          fontFamily: "ui-monospace, SFMono-Regular, monospace",
        },
        flowchart: { curve: "basis", padding: 20 },
        sequence: { actorMargin: 40, width: 160, useMaxWidth: true },
      });
      setTimeout(() => {
        mermaid.run({ querySelector: ".mermaid" });
      }, 100);
    });
  }, [post.slug]);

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
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-primary transition-colors"
            >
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
              <span
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono text-[11px] ${
                  TAG_COLORS[post.tag] ??
                  "bg-primary/10 border-primary/30 text-primary"
                }`}
              >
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
            {renderContent(content)}
          </motion.article>

          {/* More posts */}
          {otherPosts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="mt-16 pt-10 border-t border-border/40"
            >
              <p className="font-mono text-xs text-primary/60 mb-6">
                // more posts
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                {otherPosts.slice(0, 2).map((p) => (
                  <Link
                    key={p.slug}
                    to="/blog/$slug"
                    params={{ slug: p.slug }}
                    className="glass-card rounded-lg p-5 hover:border-primary/40 transition-all group block"
                  >
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full border font-mono text-[10px] mb-3 ${
                        TAG_COLORS[p.tag] ??
                        "bg-primary/10 border-primary/30 text-primary"
                      }`}
                    >
                      {p.tag}
                    </span>
                    <h4 className="font-display font-semibold text-sm leading-snug group-hover:text-primary transition-colors mb-2">
                      {p.title}
                    </h4>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {p.readTime}
                    </span>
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