// Entry for `npm run dev`, loaded by index.html. Development renders in the
// browser only, with no prerendered HTML, head tags or security policy; check
// those with `npm run build && npm run preview`.
import type { ComponentType } from "react";
import { createRoot } from "react-dom/client";
import FullProjectArchive from "@/pages/FullProjectArchive";
import Home from "@/pages/index";
import NotFound from "@/pages/404";
import "@/styles/globals.css";

const PAGES: Record<string, ComponentType> = {
  "/": Home,
  "/FullProjectArchive": FullProjectArchive,
};
const Page = PAGES[window.location.pathname] ?? NotFound;

createRoot(document.getElementById("root")!).render(<Page />);
