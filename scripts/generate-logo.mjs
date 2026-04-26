import sharp from "sharp";
import { mkdirSync } from "fs";
import { dirname } from "path";

const SVG = (size, bg) => `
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

const APP = "artifacts/m-max/assets/images";
const KIT = "exports/m-max-brand-kit";

const targets = [
  // App-bundled assets
  { file: `${APP}/icon.png`,        size: 1024, bg: true  },
  { file: `${APP}/splash_logo.png`, size: 1024, bg: false },
  { file: `${APP}/favicon.png`,     size: 256,  bg: true  },

  // Brand kit (downloadable)
  { file: `${KIT}/m-max-icon-1024.png`,             size: 1024, bg: true  },
  { file: `${KIT}/m-max-icon-512.png`,              size: 512,  bg: true  },
  { file: `${KIT}/m-max-icon-256.png`,              size: 256,  bg: true  },
  { file: `${KIT}/m-max-logo-transparent-1024.png`, size: 1024, bg: false },
  { file: `${KIT}/m-max-logo-transparent-2048.png`, size: 2048, bg: false },
  { file: `${KIT}/m-max-favicon-256.png`,           size: 256,  bg: true  },
];

for (const t of targets) {
  mkdirSync(dirname(t.file), { recursive: true });
  await sharp(Buffer.from(SVG(t.size, t.bg)))
    .resize(t.size, t.size)
    .png({ compressionLevel: 9 })
    .toFile(t.file);
  console.log(`wrote ${t.file} (${t.size}x${t.size}, bg=${t.bg})`);
}
