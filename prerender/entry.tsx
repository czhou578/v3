import type { ComponentType } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import type { SeoProps } from "@/components/Seo";
import { takeImagePreloads } from "@/lib/imagePreloads";
import Home, { seo as homeSeo } from "@/pages/index";
import FullProjectArchive, {
  seo as archiveSeo,
} from "@/pages/FullProjectArchive";
import NotFound, { seo as notFoundSeo } from "@/pages/404";
import Document from "./Document";
import type { PageAssets } from "./Document";

type Page = {
  /** Output file. GitHub Pages serves /name from name.html. */
  file: string;
  /** The page's browser script; must also be an input in vite.config.mjs. */
  client: string;
  Component: ComponentType;
  seo: SeoProps;
};

const PAGES: Page[] = [
  {
    file: "index.html",
    client: "client/index.tsx",
    Component: Home,
    seo: homeSeo,
  },
  {
    file: "FullProjectArchive.html",
    client: "client/FullProjectArchive.tsx",
    Component: FullProjectArchive,
    seo: archiveSeo,
  },
  {
    file: "404.html",
    client: "client/404.tsx",
    Component: NotFound,
    seo: notFoundSeo,
  },
];

/** Renders every page to a complete HTML file. */
export function renderPages(
  assetsFor: (client: string) => PageAssets,
  beaconToken?: string
) {
  return PAGES.map(({ file, client, Component, seo }) => {
    const body = renderToString(<Component />);
    const html = renderToStaticMarkup(
      <Document
        seo={seo}
        body={body}
        assets={assetsFor(client)}
        imagePreloads={takeImagePreloads()}
        beaconToken={beaconToken}
      />
    );
    return { file, html: `<!DOCTYPE html>${html}` };
  });
}
