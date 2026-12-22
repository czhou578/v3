// Last step of `npm run build`: writes out/index.html, FullProjectArchive.html
// and 404.html. Expects the two Vite builds before it to have run, which leave
// the browser bundle in out/ and a Node renderer (prerender/entry.tsx) in
// node_modules/.cache/prerender.
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadEnv } from "vite";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "out");
const RENDERER = path.join(ROOT, "node_modules/.cache/prerender/entry.mjs");
// Must match `base` in vite.config.mjs.
const BASE = "/v3/";

// Cloudflare Web Analytics: cookie-free page-view counts. The beacon is only
// emitted when a site token is present at build time (in the environment or an
// .env file), so local builds and forks without one send nothing. See
// .env.example. Quotes are stripped in case the repository variable was saved
// with them.
const beaconToken = loadEnv("production", ROOT, "CF_BEACON_TOKEN")
  .CF_BEACON_TOKEN?.trim()
  .replace(/^["']+|["']+$/g, "");

const viteDir = path.join(OUT, ".vite");
const manifest = JSON.parse(
  await fs.readFile(path.join(viteDir, "manifest.json"), "utf8")
);

const url = (key) => {
  if (!manifest[key]) throw new Error(`${key} is not in the Vite manifest`);
  return BASE + manifest[key].file;
};

// Every chunk an entry imports, directly or not.
function importsOf(key, seen = new Set()) {
  for (const dep of manifest[key].imports ?? []) {
    if (seen.has(dep)) continue;
    seen.add(dep);
    importsOf(dep, seen);
  }
  return [...seen];
}

const { renderPages } = await import(pathToFileURL(RENDERER).href);
const pages = renderPages(
  (client) => ({
    script: url(client),
    imports: importsOf(client).map(url),
    stylesheet: url("styles/globals.css"),
    font: url("fonts/inter-latin.woff2"),
  }),
  beaconToken
);
for (const { file, html } of pages) {
  await fs.writeFile(path.join(OUT, file), html);
}

// Only needed above; everything left in out/ is published.
await fs.rm(viteDir, { recursive: true });

console.log(
  `prerender: ${pages.map((p) => p.file).join(", ")} (analytics ${beaconToken ? "on" : "off"})`
);
