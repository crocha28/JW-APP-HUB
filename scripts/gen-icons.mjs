import sharp from "sharp";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
const svg = readFileSync(join(root, "favicon.svg"));

// Maskable: add safe padding (icon fills ~80% with solid background bleed).
const maskableSvg = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
    <rect width="512" height="512" fill="#2C5FB3"/>
    <g transform="translate(56 56) scale(0.78)">${svg
      .toString()
      .replace(/<\?xml.*?\?>/, "")
      .replace(/<svg[^>]*>/, "")
      .replace(/<\/svg>/, "")}</g>
  </svg>`,
);

await sharp(svg).resize(192, 192).png().toFile(join(root, "icon-192.png"));
await sharp(svg).resize(512, 512).png().toFile(join(root, "icon-512.png"));
await sharp(svg).resize(180, 180).png().toFile(join(root, "apple-touch-icon.png"));
await sharp(maskableSvg)
  .resize(512, 512)
  .png()
  .toFile(join(root, "icon-maskable-512.png"));

console.log("Ícones PWA gerados com sucesso.");
