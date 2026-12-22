import Seo from "@/components/Seo";
import type { SeoProps } from "@/components/Seo";
import type { ImagePreload } from "@/lib/imagePreloads";
import { withPrefix } from "@/lib/prefix";

// Content Security Policy. GitHub Pages cannot send response headers, so it
// is delivered as a meta tag, which supports everything here except
// frame-ancestors. The built HTML contains no inline JavaScript (the one
// inline script is JSON data, which CSP does not block), so scripts are
// limited to this site and the analytics beacon. Inline styles stay allowed
// for the style attributes in components/Image.tsx. Development is not covered
// because it does not use this file.
const CSP = [
  "default-src 'self'",
  "script-src 'self' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "media-src 'self'",
  "frame-src https://www.youtube-nocookie.com",
  "connect-src 'self' https://cloudflareinsights.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "upgrade-insecure-requests",
].join("; ");

// Structured data for search engines, describing the site's owner.
const PERSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Colin Zhou",
  jobTitle: "Software Engineer",
  url: "https://czhou578.github.io/v3",
  email: "colizu2020@gmail.com",
  sameAs: [
    "https://github.com/czhou578",
    "https://www.linkedin.com/in/colin-z-84a1a0137/",
    "https://x.com/ColinZhouUSA",
    "https://www.instagram.com/colin.pianist/",
    "https://www.tiktok.com/@colin.pianist",
    "https://medium.com/@colizu2020",
    "https://www.quora.com/profile/Colin-Zhou-6",
  ],
  address: {
    "@type": "PostalAddress",
    addressLocality: "San Mateo",
    addressRegion: "CA",
    addressCountry: "US",
  },
  alumniOf: [
    {
      "@type": "CollegeOrUniversity",
      name: "University of Illinois Urbana-Champaign",
      sameAs: "https://illinois.edu/",
      startDate: "2022",
      endDate: "2023",
      degree: "Master of Science in Computer Science",
    },
    {
      "@type": "CollegeOrUniversity",
      name: "Bellevue College",
      startDate: "2019",
      endDate: "2022",
      degree: "Bachelor of Science in Computer Science",
    },
  ],
  worksFor: {
    "@type": "Organization",
    name: "Kaliber Labs",
    sameAs: "https://kaliber.ai/",
  },
  hasOccupation: {
    "@type": "Occupation",
    name: "Software Engineer",
    description:
      "Full-stack engineer focused on AI integration and production systems",
  },
  knowsAbout: [
    "React",
    "TypeScript",
    "JavaScript",
    "Python",
    "FastAPI",
    "Node.js",
    "PostgreSQL",
    "MySQL",
    "MongoDB",
    "AWS",
    "Docker",
    "GraphQL",
    "PyTorch",
    "HuggingFace",
    "Prompt Engineering",
    "Next.js",
    "Tailwind CSS",
    "Redux",
    "WebSockets",
    "RESTful API",
    "Linux",
    "Git",
    "Figma",
    "Electron.js",
    "Kafka",
    "Redis",
    "GCP",
  ],
};

// JSON.stringify does not escape "<", so a value containing "</script>" would
// end the script element early. Escaping every "<" makes that impossible.
const jsonForScriptTag = (value: unknown) =>
  JSON.stringify(value).replace(/</g, "\\u003c");

/** Site-absolute URLs of the built files a page needs. */
export type PageAssets = {
  /** The page's own script. */
  script: string;
  /** Scripts that one imports, preloaded so they are not found one by one. */
  imports: string[];
  stylesheet: string;
  font: string;
};

// The whole HTML file for one page. Rendered at build time only, by
// prerender/entry.tsx; none of this is sent to the browser as JavaScript.
export default function Document({
  seo,
  body,
  assets,
  imagePreloads,
  beaconToken,
}: {
  seo: SeoProps;
  body: string;
  assets: PageAssets;
  imagePreloads: ImagePreload[];
  /** Cloudflare Web Analytics site token; no beacon without one. */
  beaconToken?: string;
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        {/* Before every script, stylesheet and preload: the policy only
            governs what is loaded after it. */}
        <meta httpEquiv="Content-Security-Policy" content={CSP} />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Seo {...seo} />
        {imagePreloads.map(({ srcSet, sizes, fetchPriority }) => (
          // No href: a browser without imagesrcset support would preload a
          // file that it then does not use.
          <link
            key={srcSet}
            rel="preload"
            as="image"
            imageSrcSet={srcSet}
            fetchPriority={fetchPriority}
            // Spread because Preact's types lack this attribute.
            {...{ imagesizes: sizes }}
          />
        ))}
        {beaconToken ? (
          <script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: beaconToken })}
          />
        ) : null}
        {/* The site is served under a path prefix, so the icon must be linked
            explicitly; browsers only look for /favicon.ico at the domain root. */}
        <link
          rel="icon"
          href={withPrefix("/favicon.ico")}
          sizes="16x16 32x32 48x48"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href={withPrefix("/favicon-32.png")}
        />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href={withPrefix("/apple-touch-icon.png")}
        />
        <meta name="theme-color" content="#111827" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonForScriptTag(PERSON_LD) }}
        />
        {/* Fonts are always fetched in CORS mode, so without crossOrigin the
            preloaded copy would not be reused. */}
        <link
          rel="preload"
          href={assets.font}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href={assets.stylesheet} />
        {assets.imports.map((href) => (
          <link key={href} rel="modulepreload" href={href} />
        ))}
        <script type="module" src={assets.script} />
      </head>
      <body>
        <div id="root" dangerouslySetInnerHTML={{ __html: body }} />
      </body>
    </html>
  );
}
