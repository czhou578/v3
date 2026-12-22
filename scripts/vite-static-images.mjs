import { promises as fs } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const IMAGE = /\.(png|jpe?g)(\?blur)?$/i;
// A leading NUL marks the module as virtual, so no other plugin (Vite's own
// asset handling in particular) tries to treat it as the image file.
const VIRTUAL = "\0static-image:";

const BLUR_SIZE = 8;

// A copy of the image shrunk to 8px on its longer side, as a data: URL.
async function blurData(file, width, height) {
  const scale = BLUR_SIZE / Math.max(width, height);
  const blurWidth = Math.max(Math.round(width * scale), 1);
  const blurHeight = Math.max(Math.round(height * scale), 1);
  // rotate() with no argument bakes in the EXIF orientation.
  const small = sharp(file).rotate().resize(blurWidth, blurHeight);
  const isPng = /\.png$/i.test(file);
  const data = await (
    isPng
      ? small.png({ quality: 70 })
      : small.jpeg({ quality: 70, mozjpeg: true })
  ).toBuffer();
  return {
    blurWidth,
    blurHeight,
    blurDataURL: `data:image/${isPng ? "png" : "jpeg"};base64,${data.toString("base64")}`,
  };
}

// Makes `import photo from "../public/images/photo.jpg"` yield the file's URL
// and its real width and height, so <Image> can reserve the right space.
// Adding `?blur` to the import also yields a tiny blurred placeholder. That is
// opt-in because the data ends up in the page's JavaScript.
/** @returns {import("vite").Plugin} */
export default function staticImages() {
  let publicDir;

  return {
    name: "static-images",
    enforce: "pre",

    configResolved(config) {
      publicDir = config.publicDir;
    },

    resolveId(source, importer) {
      if (!importer || !source.startsWith(".") || !IMAGE.test(source)) return;
      return VIRTUAL + path.resolve(path.dirname(importer), source);
    },

    async load(id) {
      if (!id.startsWith(VIRTUAL)) return;
      const [file, query] = id.slice(VIRTUAL.length).split("?");
      const relative = path.relative(publicDir, file);
      if (relative.startsWith("..")) {
        this.error(`${file} must be inside public/ to be imported`);
      }
      await fs.access(file);
      this.addWatchFile(file);

      const { width, height } = await sharp(file).metadata();
      const image = {
        src: `/${relative.split(path.sep).join("/")}`,
        width,
        height,
        ...(query === "blur" ? await blurData(file, width, height) : {}),
      };
      return `export default ${JSON.stringify(image)};`;
    },
  };
}
