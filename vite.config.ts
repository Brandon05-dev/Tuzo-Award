import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

export default defineConfig(({ command }) => ({
  define: {
    __SITE_URL__: JSON.stringify(
      process.env["VERCEL_PROJECT_PRODUCTION_URL"]
        ? `https://${process.env["VERCEL_PROJECT_PRODUCTION_URL"]}`
        : "",
    ),
  },
  server: { port: 8080 },
  resolve: {
    tsconfigPaths: true,
    dedupe: ["react", "react-dom", "@tanstack/react-router", "@tanstack/react-query"],
  },
  plugins: [
    tailwindcss(),
    // src/server.ts wraps the default entry so an SSR crash renders a friendly error page.
    tanstackStart({ server: { entry: "server" } }),
    // Nitro turns the server build into a Vercel function, including the catch-all route that
    // lets every URL be refreshed or opened directly.
    ...(command === "build"
      ? [nitro({ preset: "vercel", vercel: { functions: { runtime: "nodejs22.x" } } })]
      : []),
    viteReact(),
  ],
}));
