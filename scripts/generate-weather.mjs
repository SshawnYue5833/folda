import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('..', import.meta.url)));
const outDir = join(root, 'miniprogram', 'assets', 'weather');
mkdirSync(outDir, { recursive: true });

const ink = '#3A2F28';
const png = { compressionLevel: 9, palette: true, quality: 92, colours: 128, effort: 10 };

const cloudPath = 'M34 96 C20 96 14 82 25 71 C23 54 43 45 56 56 C62 39 86 39 94 54 C109 48 124 61 117 76 C130 83 123 98 108 98 Z';

const weather = {
  happy: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <defs><radialGradient id="sun" cx=".38" cy=".32" r=".75"><stop stop-color="#FFE066"/><stop offset="1" stop-color="#FFB300"/></radialGradient></defs>
    <g stroke="${ink}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <g stroke="#E89700" stroke-width="4">
        <path d="M80 10v14M80 126v14M12 76h14M134 76h14M31 27l10 10M119 115l10 10M129 27l-10 10M41 115l-10 10"/>
      </g>
      <circle cx="80" cy="76" r="36" fill="url(#sun)"/>
      <circle cx="68" cy="71" r="3" fill="#3A2F28" stroke="none"/>
      <circle cx="92" cy="71" r="3" fill="#3A2F28" stroke="none"/>
      <path d="M68 84c7 8 20 8 27 0"/>
      <circle cx="57" cy="80" r="5" fill="#FF9AA2" stroke="none" opacity=".55"/>
      <circle cx="103" cy="80" r="5" fill="#FF9AA2" stroke="none" opacity=".55"/>
    </g>
  </svg>`,
  excited: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <defs><linearGradient id="cloud" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#FFFFFF"/><stop offset="1" stop-color="#CFE2F0"/></linearGradient></defs>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M26 108a54 54 0 0 1 108 0" stroke="#EF6A6A" stroke-width="10"/>
      <path d="M38 108a42 42 0 0 1 84 0" stroke="#FFD43B" stroke-width="10"/>
      <path d="M50 108a30 30 0 0 1 60 0" stroke="#6ECF9A" stroke-width="10"/>
      <path d="M62 108a18 18 0 0 1 36 0" stroke="#5AA9E6" stroke-width="10"/>
      <path d="M20 122c-10 0-14-10-6-17 0-12 16-17 24-9 5-11 22-11 27 1 12-3 20 6 16 15 9 5 5 15-4 15Z" fill="url(#cloud)" stroke="${ink}" stroke-width="3.5"/>
      <path d="M126 130c-10 0-14-10-6-17 0-12 16-17 24-9 5-11 22-11 27 1 12-3 20 6 16 15 9 5 5 15-4 15Z" fill="url(#cloud)" stroke="${ink}" stroke-width="3.5" transform="translate(-8 -8) scale(.9)"/>
      <circle cx="45" cy="111" r="2.8" fill="#3A2F28" stroke="none"/>
      <circle cx="61" cy="111" r="2.8" fill="#3A2F28" stroke="none"/>
      <path d="M46 118c4 4 11 4 15 0" stroke="${ink}" stroke-width="3"/>
    </g>
  </svg>`,
  calm: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <defs>
      <radialGradient id="sun" cx=".38" cy=".32" r=".75"><stop stop-color="#FFE066"/><stop offset="1" stop-color="#FFB300"/></radialGradient>
      <linearGradient id="cloud" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#FFFFFF"/><stop offset="1" stop-color="#CFE2F0"/></linearGradient>
    </defs>
    <g fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <g stroke="#E89700" stroke-width="4">
        <path d="M108 20v10M108 76v10M75 53h10M131 53h10M88 33l7 7M121 66l7 7"/>
      </g>
      <circle cx="108" cy="53" r="24" fill="url(#sun)"/>
      <circle cx="101" cy="50" r="2.4" fill="#3A2F28" stroke="none"/>
      <circle cx="115" cy="50" r="2.4" fill="#3A2F28" stroke="none"/>
      <path d="M101 58c4 4 10 4 14 0" stroke-width="3"/>
      <path d="${cloudPath}" fill="url(#cloud)" transform="translate(-10 12)"/>
      <circle cx="55" cy="91" r="2.8" fill="#3A2F28" stroke="none"/>
      <circle cx="73" cy="91" r="2.8" fill="#3A2F28" stroke="none"/>
      <path d="M57 98c5 5 12 5 16 0" stroke-width="3"/>
    </g>
  </svg>`,
  grateful: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <defs><linearGradient id="canopy" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#EF6A6A"/><stop offset=".34" stop-color="#FFD43B"/><stop offset=".67" stop-color="#6ECF9A"/><stop offset="1" stop-color="#5AA9E6"/></linearGradient></defs>
    <g fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 82c8-42 100-42 108 0-8-6-16-6-24 0-8-6-16-6-24 0-8-6-16-6-24 0-8-6-16-6-24 0-4-3-8-3-12 0Z" fill="url(#canopy)"/>
      <path d="M76 82v36c0 9 14 9 14 0" stroke-width="4"/>
      <circle cx="66" cy="68" r="3" fill="#3A2F28" stroke="none"/>
      <circle cx="86" cy="68" r="3" fill="#3A2F28" stroke="none"/>
      <path d="M67 76c5 5 14 5 19 0" stroke-width="3"/>
      <path d="M40 104l-4 10M54 112l-4 8M126 100l-4 9" stroke="#3F8FD1" stroke-width="4"/>
      <path d="M112 116c4-6 12-2 10 4-2 5-10 7-10 7s-8-2-10-7c-2-6 6-10 10-4Z" fill="#EF6A6A" stroke="none"/>
      <path d="M36 28l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#FFD43B" stroke="none"/>
    </g>
  </svg>`,
  neutral: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <defs><linearGradient id="cloud" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#FFFFFF"/><stop offset="1" stop-color="#CFE2F0"/></linearGradient></defs>
    <g fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="${cloudPath}" fill="url(#cloud)" transform="translate(0 -4) scale(1.02) translate(-2 4)"/>
      <circle cx="60" cy="72" r="3" fill="#3A2F28" stroke="none"/>
      <circle cx="84" cy="72" r="3" fill="#3A2F28" stroke="none"/>
      <path d="M64 84h16" stroke-width="3"/>
      <path d="M28 116c10-5 20 5 30 0M60 124c10-5 20 5 30 0M44 132c10-5 20 5 30 0" stroke="#8C9AA6" stroke-width="4"/>
    </g>
  </svg>`,
  tired: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <defs><linearGradient id="moon" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FFE066"/><stop offset="1" stop-color="#F5B700"/></linearGradient></defs>
    <g fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M100 26c-26-10-52 8-52 36 0 22 18 40 40 40 8 0 16-2 22-6-20-4-34-22-34-42 0-12 5-23 14-30 3-2 6-4 10-6-2 3 0 6 0 8Z" fill="url(#moon)"/>
      <path d="M74 60c4 4 9 4 13 0M88 76c4 3 9 3 13 0" stroke-width="3"/>
      <path d="M80 70c2 2 6 2 8 0" stroke-width="2.5"/>
      <g fill="#FFD43B" stroke="none">
        <path d="M30 38l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>
        <path d="M126 44l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>
        <path d="M120 104l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>
        <circle cx="42" cy="118" r="3"/>
      </g>
      <path d="M108 126c8-4 16 4 24 0" stroke="#8C9AA6" stroke-width="4"/>
    </g>
  </svg>`,
  anxious: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <defs><linearGradient id="cloud" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#E8EDF0"/><stop offset="1" stop-color="#C3CDD6"/></linearGradient></defs>
    <g fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="${cloudPath}" fill="url(#cloud)" transform="translate(0 -10)"/>
      <path d="M54 58l10 4M96 58l-10 4" stroke-width="3"/>
      <circle cx="62" cy="72" r="3" fill="#3A2F28" stroke="none"/>
      <circle cx="84" cy="72" r="3" fill="#3A2F28" stroke="none"/>
      <path d="M64 84c4-4 8-4 12 0s8 4 12 0" stroke-width="3"/>
      <path d="M28 110c12-6 24 6 36 0s24 6 36 0M40 122c12-6 24 6 36 0s24 6 36 0M32 134c12-6 24 6 36 0s24 6 36 0" stroke="#8C9AA6" stroke-width="4"/>
    </g>
  </svg>`,
  sad: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <defs><linearGradient id="cloud" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#D6EAF8"/><stop offset="1" stop-color="#9CC9E8"/></linearGradient></defs>
    <g fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="${cloudPath}" fill="url(#cloud)" transform="translate(0 -8)"/>
      <circle cx="62" cy="66" r="3" fill="#3A2F28" stroke="none"/>
      <circle cx="84" cy="66" r="3" fill="#3A2F28" stroke="none"/>
      <path d="M64 86c5-5 13-5 18 0" stroke-width="3"/>
      <path d="M92 74c3 5 3 9 0 12-3-3-3-7 0-12Z" fill="#3F8FD1" stroke="none"/>
      <path d="M48 104l-4 12M68 108l-4 12M88 104l-4 12M108 108l-4 12" stroke="#3F8FD1" stroke-width="4"/>
    </g>
  </svg>`,
  frustrated: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <defs><linearGradient id="cloud" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#C3C9CF"/><stop offset="1" stop-color="#7E8891"/></linearGradient></defs>
    <g fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="${cloudPath}" fill="url(#cloud)" transform="translate(0 -12)"/>
      <path d="M54 54l10 5M96 54l-10 5" stroke-width="3"/>
      <circle cx="62" cy="68" r="3" fill="#3A2F28" stroke="none"/>
      <circle cx="84" cy="68" r="3" fill="#3A2F28" stroke="none"/>
      <path d="M64 84c5-5 13-5 18 0" stroke-width="3"/>
      <path d="M78 92l-10 20h13l-7 20 22-28H82l9-12z" fill="#FFD400" stroke-width="3"/>
    </g>
  </svg>`,
};

for (const [mood, svg] of Object.entries(weather)) {
  await sharp(Buffer.from(svg)).resize(160, 160).png(png).toFile(join(outDir, `${mood}.png`));
}
console.log('Weather mood assets generated.');
