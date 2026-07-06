import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { ThemeProvider } from "@/context/ThemeContext";
import { Toaster } from "@/components/ui/sonner";

import appCss from "../styles.css?url";

// ─── DEPLOYMENT URL ──────────────────────────────────────────────────────────
// Replace this with your actual live domain once deployed (no trailing slash).
// Used for og:url and og:image so social previews work correctly.
const SITE_URL = "https://yashkhandagale.dev"; // ← update to your real domain

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-display font-bold gradient-text">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Yash Khandagale — Software Engineer · Microservices & Full-Stack" },
      { name: "description", content: "Yash Khandagale builds microservices, full-stack web apps, and backend systems that ship to production." },
      { name: "author", content: "Yash Khandagale" },
      // Open Graph — social sharing
      { property: "og:title", content: "Yash Khandagale — Software Engineer" },
      { property: "og:description", content: "Microservices, full-stack apps, and backend systems that ship to production." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: SITE_URL },
      // og:image — place a 1200×630 PNG at public/og-image.png and uncomment:
      // { property: "og:image", content: `${SITE_URL}/og-image.png` },
      // { property: "og:image:width", content: "1200" },
      // { property: "og:image:height", content: "630" },
      // Twitter card
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Yash Khandagale — Software Engineer" },
      { name: "twitter:description", content: "Microservices, full-stack apps, and backend systems that ship to production." },
      // { name: "twitter:image", content: `${SITE_URL}/og-image.png` },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      // Favicon — place favicon.ico or favicon.svg in /public and uncomment:
      // { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      // { rel: "icon", type: "image/x-icon", href: "/favicon.ico" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        {/*
          Inline script — runs synchronously before first paint to apply the
          saved theme class. Prevents the white flash on dark-mode page load.
          It's intentionally tiny and has no external dependencies.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
(function(){
  try {
    var t = localStorage.getItem('theme');
    if (!t) t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.classList.add(t);
  } catch(e) {
    document.documentElement.classList.add('dark');
  }
})();
            `.trim(),
          }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <ThemeProvider>
      <Outlet />
      <Toaster position="bottom-right" richColors />
    </ThemeProvider>
  );
}