export type ImagePreload = {
  srcSet: string;
  sizes?: string;
  fetchPriority?: "high" | "low" | "auto";
};

// Images rendered with `priority` since the last call to takeImagePreloads.
// Only the prerender step uses this: rendering is synchronous there, so each
// page's list is complete, and taken, before the next page starts.
let preloads: ImagePreload[] = [];

export function addImagePreload(preload: ImagePreload) {
  preloads.push(preload);
}

export function takeImagePreloads() {
  const taken = preloads;
  preloads = [];
  return taken;
}
