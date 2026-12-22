// The production site is served under /v3 (see `base` in vite.config.mjs).
// Use this for any hand-written URL to a file in public/ or to another page.
export const PREFIX = import.meta.env.BASE_URL.replace(/\/$/, "");

export const withPrefix = (p: string) => `${PREFIX}${p}`;
