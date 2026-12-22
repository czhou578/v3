import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import staticImages from "./scripts/vite-static-images.mjs";

const root = fileURLToPath(new URL(".", import.meta.url));

// `npm run preview` answers unknown URLs with 404.html, as GitHub Pages does.
const previewNotFoundPage = {
  name: "preview-not-found-page",
  configurePreviewServer(server) {
    // Returned functions run after Vite has looked for a matching file, and
    // has rewritten the URL to that file's name if it is an HTML page.
    return () =>
      server.middlewares.use((req, res, next) => {
        if (req.url.endsWith(".html")) return next();
        res.statusCode = 404;
        res.setHeader("Content-Type", "text/html");
        res.end(fs.readFileSync(`${root}out/404.html`));
      });
  },
};

// Used by `npm run dev`, by both halves of `npm run build` (the browser bundle
// and, with --ssr, the renderer that scripts/prerender.mjs runs), and by
// `npm run preview`.
export default defineConfig(({ command, isPreview, isSsrBuild }) => ({
  // GitHub Pages serves the site under /v3/. Code reads this back as
  // import.meta.env.BASE_URL; see lib/prefix.ts.
  base: command === "build" || isPreview ? "/v3/" : "/",
  // Without this, preview would answer unknown URLs with the home page, as a
  // single-page app would. Development does have a single HTML file.
  appType: isPreview ? "mpa" : "spa",
  plugins: [staticImages(), previewNotFoundPage],
  resolve: {
    alias: {
      "@": root,
      // Components are written against React; what ships is Preact. Each entry
      // also covers subpaths (react/jsx-runtime, react-dom/client, ...).
      // tsconfig.json has the matching type mappings.
      react: "preact/compat",
      "react-dom": "preact/compat",
    },
  },
  define: {
    // Inlined at build time so the prerendered HTML and the first browser
    // render agree on the footer's copyright year; see components/Footer.tsx.
    __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
  },
  // Bundle everything into the renderer, so that react-icons is aliased to
  // Preact there too instead of loading the real React from node_modules.
  ssr: { noExternal: true },
  build: isSsrBuild
    ? {
        outDir: "node_modules/.cache/prerender",
        emptyOutDir: true,
        copyPublicDir: false,
        rolldownOptions: { input: "prerender/entry.tsx" },
      }
    : {
        outDir: "out",
        // Tells scripts/prerender.mjs the hashed file names; it deletes the
        // manifest afterwards.
        manifest: true,
        // The oldest browsers the site supported when it was built with Next.
        target: ["chrome64", "edge79", "firefox67", "opera51", "safari12"],
        // Never turn a small file into a data: URL. The Content Security
        // Policy allows fonts from this origin only.
        assetsInlineLimit: 0,
        modulePreload: { polyfill: false },
        rolldownOptions: {
          // One script per page. The HTML around them comes from
          // prerender/Document.tsx, so no .html file is an input.
          input: [
            "client/index.tsx",
            "client/FullProjectArchive.tsx",
            "client/404.tsx",
            "styles/globals.css",
          ],
        },
      },
}));
