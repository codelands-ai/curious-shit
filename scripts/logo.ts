// Makes the site images from the logo master: header sizes in src/images/, mascot tab icons in public/.
// Run by hand with `npx tsx scripts/logo.ts` when src/images/logo-curious-shit.webp changes.

import { join } from "node:path";
import sharp from "sharp";

const ROOT = new URL("..", import.meta.url).pathname;
const MASTER = join(ROOT, "src/images/logo-curious-shit.webp");
const IMAGES = join(ROOT, "src/images");
const PUBLIC = join(ROOT, "public");
// For the tab icons only: the mascot (head, sparks and question mark) at the right of the master, as a near-square crop.
const MASCOT = { left: 1590, top: 20, width: 556, height: 671 };
// Same colour as --wall; touch icons can't be transparent.
const WALL = "#121110";

const mascot = () => sharp(MASTER).extract(MASCOT);

// Header: the full logo as drawn, shown 40px tall (124px wide). 248px covers 2x screens, 372px 3x.
for (const width of [248, 372]) {
  const resized = () => sharp(MASTER).resize({ width });
  await resized().webp({ quality: 85 }).toFile(join(IMAGES, `logo-${width}.webp`));
  await resized().avif({ quality: 60, effort: 4 }).toFile(join(IMAGES, `logo-${width}.avif`));
}

// Tab icon: transparent PNG. Touch icon: padded onto the wall colour.
await mascot()
  .resize(64, 64, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toFile(join(PUBLIC, "favicon.png"));
await mascot()
  .resize(144, 144, { fit: "contain", background: WALL })
  .extend({ top: 18, bottom: 18, left: 18, right: 18, background: WALL })
  .flatten({ background: WALL })
  .png()
  .toFile(join(PUBLIC, "apple-touch-icon.png"));
console.log("Logo images written.");
