// Image imports, as produced by scripts/vite-static-images.mjs.

type StaticImageData = {
  /** Path under public/, without the site prefix. */
  src: string;
  width: number;
  height: number;
};

type BlurredImageData = StaticImageData & {
  blurDataURL: string;
  blurWidth: number;
  blurHeight: number;
};

declare module "*.png" {
  const image: StaticImageData;
  export default image;
}
declare module "*.jpg" {
  const image: StaticImageData;
  export default image;
}
declare module "*.jpg?blur" {
  const image: BlurredImageData;
  export default image;
}
