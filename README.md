# Colin Zhou's Personal Website

This is my personal website that I built with Preact, Vite and Tailwind. It showcases my latest resume, past experiences, previous projects, and contains an MCP server with CLI for AI agents to use.

The components are written with the React API, which Preact implements. The build renders every page to static HTML, and GitHub Actions publishes it to GitHub Pages.

## Development

You need Node 22.19 or newer.

```bash
npm ci
npm run dev      # development server
npm run build    # writes the site to out/
npm run preview  # serves out/ the way GitHub Pages does, under /v3/
```

CI runs these checks and then the build, on every pull request and before each deploy:

```bash
node scripts/check-lockfile.mjs
npm audit --audit-level=high --omit=dev
node scripts/generate-agent-files.mjs --check
npm run lint
npm run typecheck
npm run mcp:typecheck
npm run format:check
```

`npm run format` fixes formatting.
