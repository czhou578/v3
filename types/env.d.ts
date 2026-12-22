// Types for import.meta.env. The full "vite/client" types are left out on
// purpose: they declare every image import to be a string.
/// <reference types="vite/types/importMeta.d.ts" />

/** The year the site was built; set in vite.config.mjs. */
declare const __BUILD_YEAR__: number;
