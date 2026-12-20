import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { type ReactNode } from "react";

import appCss from "../styles.css?url";
import { NotFoundPage } from "../features/tuzo/pages/not-found";
import { AppFrame, SiteTabs } from "../features/tuzo/app";
import { SiteFooter, SiteHeader } from "../features/tuzo/shell";
import { clearSavedDemo } from "../features/tuzo/store";

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong. Try again, go home, or reset the demo to clear the changes saved in
          this browser.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
          <button
            onClick={() => {
              clearSavedDemo();
              window.location.reload();
            }}
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Reset the demo
          </button>
        </div>
      </div>
    </div>
  );
}

// Share images need an absolute address. Vercel provides the production domain at build time.
const siteUrl = __SITE_URL__;

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      // Remove when this stops being a demo: sample vote counts must stay out of search results.
      { name: "robots", content: "noindex, nofollow" },
      { title: "Tuzo Awards | Celebrating young African entrepreneurs" },
      { name: "theme-color", content: "#141d33" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "Tuzo" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black" },
      { name: "author", content: "Brantech Solutions" },
      { property: "og:site_name", content: "Tuzo Awards" },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${siteUrl}/images/og.jpg` },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: `${siteUrl}/images/og.jpg` },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
      { rel: "icon", href: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundPage,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  // The portal and the admin bring their own frame.
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const framed = !/^\/(admin|portal)(\/|$)/.test(pathname);

  return (
    <QueryClientProvider client={queryClient}>
      {framed ? <SiteHeader /> : null}
      {framed ? (
        <main key={pathname} className="duration-300 animate-in fade-in motion-reduce:animate-none">
          <Outlet />
        </main>
      ) : (
        <Outlet />
      )}
      {framed ? <SiteFooter /> : null}
      {framed ? <SiteTabs /> : null}
      <AppFrame />
    </QueryClientProvider>
  );
}
