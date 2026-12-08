import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('..', import.meta.url)));
const outDir = join(root, 'miniprogram', 'assets', 'feelings');
mkdirSync(outDir, { recursive: true });

const ink = '#1E1E1E';
const png = { compressionLevel: 9, palette: true, quality: 92, colours: 64, effort: 10 };

const face = (color, features) => `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
  <circle cx="80" cy="80" r="68" fill="${color}" stroke="${ink}" stroke-width="4"/>
  <g fill="none" stroke="${ink}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">${features}</g>
</svg>`;

const feelings = {
  happy: face('#FFE45C', `
    <ellipse cx="61" cy="72" rx="4.5" ry="6" fill="${ink}" stroke="none"/>
    <ellipse cx="99" cy="72" rx="4.5" ry="6" fill="${ink}" stroke="none"/>
    <path d="M54 92c6 14 46 14 52 0"/>`),
  excited: face('#B9F0C4', `
    <ellipse cx="61" cy="70" rx="4.5" ry="6" fill="${ink}" stroke="none"/>
    <ellipse cx="99" cy="70" rx="4.5" ry="6" fill="${ink}" stroke="none"/>
    <path d="M55 90c8 13 42 13 50 0"/>
    <path d="M74 101c2 12 10 14 14 2 2-5-2-8-6-8-4 0-8 1-8 6Z" fill="#F49AA2" stroke="${ink}" stroke-width="3"/>`),
  calm: face('#A9D6F5', `
    <path d="M54 74c5-7 11-7 16 0"/>
    <path d="M90 74c5-7 11-7 16 0"/>
    <path d="M60 96c8 8 32 8 40 0"/>`),
  grateful: face('#F7B8DD', `
    <ellipse cx="61" cy="70" rx="5" ry="6" fill="${ink}" stroke="none"/>
    <ellipse cx="99" cy="70" rx="5" ry="6" fill="${ink}" stroke="none"/>
    <ellipse cx="80" cy="102" rx="7" ry="9" fill="${ink}" stroke="none"/>
    <path d="M56 58c4-4 8-4 12 0M92 58c4-4 8-4 12 0"/>`),
  neutral: face('#C9C3D6', `
    <path d="M54 72c5-5 11-5 16 0"/>
    <path d="M90 72c5-5 11-5 16 0"/>
    <path d="M60 100c10-8 30-8 40 0"/>`),
  tired: face('#CBB8E8', `
    <path d="M54 76c5-6 11-6 16 0"/>
    <path d="M90 76c5-6 11-6 16 0"/>
    <path d="M66 102c4 3 24 3 28 0"/>
    <path d="M116 40l10 0-10 10 10 0" stroke-width="3.5"/>
    <path d="M104 24l7 0-7 7 7 0" stroke-width="3"/>`),
  anxious: face('#D9B8F5', `
    <path d="M50 58l22 9M110 58l-22 9"/>
    <circle cx="61" cy="78" r="4" fill="${ink}" stroke="none"/>
    <circle cx="99" cy="78" r="4" fill="${ink}" stroke="none"/>
    <path d="M58 102c6-6 9 2 14-2s8 2 12-2 8 2 12-2"/>`),
  sad: face('#B9C6D6', `
    <path d="M50 60l22 10M110 60l-22 10"/>
    <circle cx="61" cy="79" r="4" fill="${ink}" stroke="none"/>
    <circle cx="99" cy="79" r="4" fill="${ink}" stroke="none"/>
    <path d="M58 104c12-14 32-14 44 0"/>
    <path d="M52 86c-4 8-4 12 0 15 4-3 4-7 0-15Z" fill="#5AA9E6" stroke="none"/>
    <path d="M108 86c-4 8-4 12 0 15 4-3 4-7 0-15Z" fill="#5AA9E6" stroke="none"/>`),
  frustrated: face('#F6B26B', `
    <path d="M50 58l24 12M110 58l-24 12"/>
    <ellipse cx="61" cy="80" rx="4" ry="5" fill="${ink}" stroke="none"/>
    <ellipse cx="99" cy="80" rx="4" ry="5" fill="${ink}" stroke="none"/>
    <path d="M60 103h40"/>`),
};

for (const [mood, svg] of Object.entries(feelings)) {
  await sharp(Buffer.from(svg)).resize(160, 160).png(png).toFile(join(outDir, `${mood}.png`));
}
console.log('Feeling face assets generated.');
