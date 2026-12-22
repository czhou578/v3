import { PREFIX } from "./prefix";

// Widths produced by scripts/optimize-images.mjs. Keep the two lists in sync:
// this one and WIDTHS in the script.
export const WIDTHS = [128, 256, 400, 640, 960, 1280, 1600];

// Maps an image in public/images to the smallest of its pre-generated WebP
// variants that is at least `width` pixels wide.
export default function imageLoader({
  src,
  width,
}: {
  src: string;
  width: number;
}): string {
  const file = src.split("/").pop() ?? "";
  const match = file.match(/^(.+)\.(png|jpe?g)$/i);
  if (!match) return src;

  const name = match[1];
  const w = WIDTHS.find((x) => x >= width) ?? WIDTHS[WIDTHS.length - 1];
  return `${PREFIX}/images/opt/${name}-${w}.webp`;
}
