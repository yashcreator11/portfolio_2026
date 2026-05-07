import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock, Tag } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { blogPosts } from "@/components/sections/Blog";

export const Route = createFileRoute("/blog")({
  component: BlogPage,
  head: () => ({
    meta: [
      { title: "Blog — Yash Khandagale" },
      {
        name: "description",
        content:
          "Notes on distributed systems, DevOps, AI pipelines, and IoT firmware by Yash Khandagale.",
      },
    ],
  }),
});

const TAG_COLORS: Record<string, string> = {
  Architecture:
    "bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400",
  DevOps:
    "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400",
  AI: "bg-violet-500/10 border-violet-500/30 text-violet-600 dark:text-violet-400",
};

function BlogPage() {
  const allTags = Array.from(new Set(blogPosts.map((p) => p.tag)));

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="section-padding pt-28">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-primary transition-colors mb-6"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> back to portfolio
            </Link>
            <span className="font-mono text-xs text-primary tracking-widest uppercase">
              // blog
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold mt-2 mb-4 leading-tight">
              Writing & <span className="gradient-text">notes</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl text-sm sm:text-base leading-relaxed">
              Long-form posts on building, debugging and operating production
              systems.
            </p>

            {/* Tag pills */}
            <div className="flex flex-wrap gap-2 mt-6">
              {allTags.map((tag) => (
                <span
                  key={tag}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono text-[11px] ${
                    TAG_COLORS[tag] ??
                    "bg-primary/10 border-primary/30 text-primary"
                  }`}
                >
                  <Tag className="w-2.5 h-2.5" /> {tag}
                </span>
              ))}
            </div>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 mt-10">
            {blogPosts.map((post, i) => (
              <motion.article
                key={post.slug}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                className="glass-card rounded-xl p-6 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 flex flex-col group"
              >
                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full border font-mono text-[11px] ${
                      TAG_COLORS[post.tag] ??
                      "bg-primary/10 border-primary/30 text-primary"
                    }`}
                  >
                    {post.tag}
                  </span>
                  <span className="flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                    <Calendar className="w-3 h-3" /> {post.date}
                  </span>
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold leading-tight mb-3 group-hover:text-primary transition-colors">
                  {post.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-3 flex-1">
                  {post.excerpt}
                </p>
                <div className="flex items-center gap-1 font-mono text-[11px] text-muted-foreground mb-5">
                  <Clock className="w-3 h-3" /> {post.readTime}
                </div>
                <Link
                  to="/blog/$slug"
                  params={{ slug: post.slug }}
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-primary hover:gap-2.5 transition-all group-hover:gap-2.5"
                >
                  Read article →
                </Link>
              </motion.article>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}