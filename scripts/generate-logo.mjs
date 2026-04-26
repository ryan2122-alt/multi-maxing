import sharp from "sharp";
import { writeFileSync, mkdirSync } from "fs";
import { dirname } from "path";

const SVG_BASE = (size, bg) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">
  <defs>
    <radialGradient id="bg" cx="50%" cy="50%" r="55%">
      <stop offset="0%"  stop-color="#1A0024"/>
      <stop offset="55%" stop-color="#0A0010"/>
      <stop offset="100%" stop-color="#000000"/>
    </radialGradient>
    <linearGradient id="rainbow" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%"   stop-color="#00E5A0"/>
      <stop offset="20%"  stop-color="#00C2FF"/>
      <stop offset="45%"  stop-color="#7A2DFF"/>
      <stop offset="70%"  stop-color="#FF2D9A"/>
      <stop offset="90%"  stop-color="#FF7A1A"/>
      <stop offset="100%" stop-color="#FFD400"/>
    </linearGradient>
    <filter id="rainbowGlow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="38" result="b"/>
      <feMerge>
        <feMergeNode in="b"/>
        <feMergeNode in="b"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <filter id="coreSoft" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="8"/>
    </filter>
    <symbol id="m" viewBox="0 0 1024 1024">
      <path
        d="M 180 820 L 180 282 Q 180 205 256 205 Q 312 205 343 261 L 512 587 L 681 261 Q 712 205 768 205 Q 844 205 844 282 L 844 820"
        fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    </symbol>
  </defs>
  ${bg ? '<rect width="1024" height="1024" fill="url(#bg)"/>' : ''}
  <use href="#m" stroke="url(#rainbow)" stroke-width="148" filter="url(#rainbowGlow)" opacity="0.95"/>
  <use href="#m" stroke="#ffffff" stroke-width="108" opacity="0.35" filter="url(#coreSoft)"/>
  <use href="#m" stroke="#ffffff" stroke-width="56"/>
</svg>
`.trim();

const ASSET_DIR = "artifacts/m-max/assets/images";

const targets = [
  // App icon: 1024x1024 with full background (Apple requires opaque, no transparency)
  { file: `${ASSET_DIR}/icon.png`,         size: 1024, bg: true  },
  // Splash logo: large transparent letter (background comes from app.json splash backgroundColor)
  { file: `${ASSET_DIR}/splash_logo.png`,  size: 1024, bg: false },
  // Web favicon
  { file: `${ASSET_DIR}/favicon.png`,      size: 256,  bg: true  },
];

for (const t of targets) {
  mkdirSync(dirname(t.file), { recursive: true });
  const svg = SVG_BASE(t.size, t.bg);
  await sharp(Buffer.from(svg))
    .resize(t.size, t.size)
    .png({ compressionLevel: 9 })
    .toFile(t.file);
  console.log(`wrote ${t.file} (${t.size}x${t.size}, bg=${t.bg})`);
}
