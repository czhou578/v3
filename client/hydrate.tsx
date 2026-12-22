import { options } from "preact";
import type { ComponentType } from "react";
import { hydrateRoot } from "react-dom/client";

// Preact schedules re-renders with queueMicrotask and has no fallback. Without
// one, a browser inside the build target that lacks it (Chrome before 71,
// Firefox before 69, Safari 12.0) would hydrate and then never update: the
// menu would not open and the clock would not appear.
if (typeof queueMicrotask !== "function") {
  options.debounceRendering = (render) => void Promise.resolve().then(render);
}

// Attaches a page to the HTML that prerender/entry.tsx rendered for it.
export default function hydrate(Page: ComponentType) {
  hydrateRoot(document.getElementById("root")!, <Page />);
}
