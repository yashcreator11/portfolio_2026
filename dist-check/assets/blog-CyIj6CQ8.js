import { j as jsxRuntimeExports } from "./worker-entry-p7w5wnBe.js";
import { b as blogPosts, m as motion, L as Link, C as Calendar, a as Clock } from "./router-DoY5B_Ug.js";
import { N as Navbar, F as Footer } from "./Footer-B7aQoURT.js";
import { A as ArrowLeft, T as Tag } from "./tag-J-CpWLek.js";
import "node:events";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
const TAG_COLORS = {
  Architecture: "bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400",
  DevOps: "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400",
  AI: "bg-violet-500/10 border-violet-500/30 text-violet-600 dark:text-violet-400"
};
function BlogPage() {
  const allTags = Array.from(new Set(blogPosts.map((p) => p.tag)));
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Navbar, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "section-padding pt-28", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "container-custom", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(motion.div, { initial: {
        opacity: 0,
        y: 16
      }, animate: {
        opacity: 1,
        y: 0
      }, transition: {
        duration: 0.5
      }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/", className: "inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-primary transition-colors mb-6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "w-3.5 h-3.5" }),
          " back to portfolio"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-xs text-primary tracking-widest uppercase", children: "// blog" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "font-display text-4xl sm:text-5xl lg:text-6xl font-bold mt-2 mb-4 leading-tight", children: [
          "Writing & ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "gradient-text", children: "notes" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground max-w-2xl text-sm sm:text-base leading-relaxed", children: "Long-form posts on building, debugging and operating production systems." }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2 mt-6", children: allTags.map((tag) => /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: `flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono text-[11px] ${TAG_COLORS[tag] ?? "bg-primary/10 border-primary/30 text-primary"}`, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Tag, { className: "w-2.5 h-2.5" }),
          " ",
          tag
        ] }, tag)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 mt-10", children: blogPosts.map((post, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(motion.article, { initial: {
        opacity: 0,
        y: 20
      }, animate: {
        opacity: 1,
        y: 0
      }, transition: {
        duration: 0.4,
        delay: i * 0.08
      }, whileHover: {
        y: -4
      }, className: "glass-card rounded-xl p-6 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 flex flex-col group", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-3 flex-wrap gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `px-2.5 py-0.5 rounded-full border font-mono text-[11px] ${TAG_COLORS[post.tag] ?? "bg-primary/10 border-primary/30 text-primary"}`, children: post.tag }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1 font-mono text-[11px] text-muted-foreground", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { className: "w-3 h-3" }),
            " ",
            post.date
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display text-lg sm:text-xl font-bold leading-tight mb-3 group-hover:text-primary transition-colors", children: post.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground leading-relaxed mb-3 flex-1", children: post.excerpt }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1 font-mono text-[11px] text-muted-foreground mb-5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-3 h-3" }),
          " ",
          post.readTime
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/blog/$slug", params: {
          slug: post.slug
        }, className: "inline-flex items-center gap-1.5 font-mono text-xs text-primary hover:gap-2.5 transition-all group-hover:gap-2.5", children: "Read article →" })
      ] }, post.slug)) })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Footer, {})
  ] });
}
export {
  BlogPage as component
};
