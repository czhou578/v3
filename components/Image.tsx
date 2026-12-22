import { useCallback, useState } from "react";
import type { CSSProperties } from "react";
import imageLoader, { WIDTHS } from "@/lib/imageLoader";
import { addImagePreload } from "@/lib/imagePreloads";

type ImageProps = {
  /** Empty for decorative images. */
  alt: string;
  className?: string;
  /** Load at once, and preload from the page's head. For the LCP image. */
  priority?: boolean;
  fetchPriority?: "high" | "low" | "auto";
} & (
  | { src: StaticImageData; placeholder?: undefined }
  // Needs the `?blur` form of the image import.
  | { src: BlurredImageData; placeholder: "blur" }
) &
  (
    | { fill?: false; width?: number; height?: number; sizes?: string }
    // Covers the nearest positioned ancestor instead of having its own size.
    | { fill: true; width?: undefined; height?: undefined; sizes: string }
  );

const FILL: CSSProperties = {
  position: "absolute",
  height: "100%",
  width: "100%",
  left: 0,
  top: 0,
  right: 0,
  bottom: 0,
};

// Stretches the tiny placeholder over the image's box. The SVG filter keeps
// the blur opaque up to the edges, which CSS blur() does not.
function blurStyle(image: BlurredImageData): CSSProperties {
  const viewBox = `0 0 ${image.blurWidth * 40} ${image.blurHeight * 40}`;
  const svg = `%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='${viewBox}'%3E%3Cfilter id='b' color-interpolation-filters='sRGB'%3E%3CfeGaussianBlur stdDeviation='20'/%3E%3CfeColorMatrix values='1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 100 -1' result='s'/%3E%3CfeFlood x='0' y='0' width='100%25' height='100%25'/%3E%3CfeComposite operator='out' in='s'/%3E%3CfeComposite in2='SourceGraphic'/%3E%3CfeGaussianBlur stdDeviation='20'/%3E%3C/filter%3E%3Cimage width='100%25' height='100%25' x='0' y='0' preserveAspectRatio='none' style='filter: url(%23b);' href='${image.blurDataURL}'/%3E%3C/svg%3E`;
  return {
    backgroundSize: "cover",
    backgroundPosition: "50% 50%",
    backgroundRepeat: "no-repeat",
    backgroundImage: `url("data:image/svg+xml;charset=utf-8,${svg}")`,
  };
}

// An <img> over the WebP variants from scripts/optimize-images.mjs. With
// `sizes` the browser picks from every width; without, from the ones that suit
// `width` on 1x and 2x screens. Everything but `priority` images loads lazily.
export default function Image(props: ImageProps) {
  const { src, alt, className, sizes, priority, fetchPriority, fill } = props;
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const width = fill ? undefined : (props.width ?? src.width);
  const height = fill ? undefined : (props.height ?? src.height);

  const urlFor = (w: number) => imageLoader({ src: src.src, width: w });
  let srcSet: string;
  let fallback: string;
  if (sizes) {
    srcSet = WIDTHS.map((w) => `${urlFor(w)} ${w}w`).join(", ");
    fallback = urlFor(WIDTHS[WIDTHS.length - 1]);
  } else {
    const oneX = urlFor(width ?? src.width);
    fallback = urlFor(2 * (width ?? src.width));
    srcSet = oneX === fallback ? `${oneX} 1x` : `${oneX} 1x, ${fallback} 2x`;
  }

  // Constant at build time, so this is not in the browser bundle.
  if (import.meta.env.SSR && priority) {
    addImagePreload({ srcSet, sizes, fetchPriority });
  }

  // The placeholder goes once the image is ready to paint, so there is no
  // blank frame in between.
  const hasPlaceholder = props.placeholder === "blur";
  const onReady = useCallback(
    (img: HTMLImageElement) => {
      if (!hasPlaceholder) return;
      // decode() is missing in the oldest browsers the build targets.
      (img.decode ? img.decode() : Promise.resolve())
        .catch(() => {})
        .then(() => setLoaded(true));
    },
    [hasPlaceholder]
  );
  // An image that finished before hydration never fires `load` again.
  const ref = useCallback(
    (img: HTMLImageElement | null) => {
      if (img?.complete) onReady(img);
    },
    [onReady]
  );

  return (
    <img
      ref={ref}
      alt={alt}
      loading={priority ? undefined : "lazy"}
      fetchPriority={fetchPriority}
      width={width}
      height={height}
      decoding="async"
      className={className}
      style={{
        ...(fill ? FILL : undefined),
        // Hides the alt text while loading, but not if the image is broken.
        ...(failed ? undefined : { color: "transparent" }),
        ...(props.placeholder === "blur" && !loaded && !failed
          ? blurStyle(props.src)
          : undefined),
      }}
      // `src` stays last: attributes are set in order, and Safari starts
      // fetching `src` before it has seen `srcSet` and `sizes` otherwise.
      sizes={sizes}
      srcSet={srcSet}
      src={fallback}
      onLoad={(event) => onReady(event.currentTarget)}
      onError={() => setFailed(true)}
    />
  );
}
