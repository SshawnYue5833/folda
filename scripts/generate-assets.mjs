import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('..', import.meta.url)));
const mini = join(root, 'miniprogram');
const iconsDir = join(mini, 'assets', 'icons');
const moodsDir = join(mini, 'assets', 'moods');
const imagesDir = join(mini, 'assets', 'images');
const demoDir = join(mini, 'assets', 'demo');

[iconsDir, moodsDir, imagesDir, demoDir].forEach((dir) => mkdirSync(dir, { recursive: true }));

const PNG_ICON = { compressionLevel: 9, palette: true, quality: 88, colours: 64, effort: 10 };
const PNG_MOOD = { compressionLevel: 9, palette: true, quality: 90, colours: 64, effort: 10 };
const PNG_IMAGE = { compressionLevel: 9, palette: true, quality: 90, colours: 128, effort: 10 };

const COLORS = {
  dark: '#171717',
  sage: '#171717',
  deep: '#000000',
  cream: '#FFFDF9',
  muted: '#8A8A8A',
  danger: '#D93A3F',
  warm: '#FF8FA8',
  clay: '#A85638',
  tide: '#2E6F6C',
  lilac: '#6A54A3',
  honey: '#8A6410',
};

const iconPaths = {
  search: `<circle cx="10.5" cy="10.5" r="5.7"/><path d="M15 15l5.2 5.2"/>`,
  plus: `<path d="M12 5v14M5 12h14"/>`,
  close: `<path d="M6 6l12 12M18 6L6 18"/>`,
  back: `<path d="M14.5 5.5L8 12l6.5 6.5"/><path d="M8.5 12H20"/>`,
  'chevron-left': `<path d="M14.5 6.5L9 12l5.5 5.5"/>`,
  'chevron-right': `<path d="M9.5 6.5L15 12l-5.5 5.5"/>`,
  'chevron-down': `<path d="M6.5 9.5L12 15l5.5-5.5"/>`,
  'chevron-up': `<path d="M6.5 14.5L12 9l5.5 5.5"/>`,
  calendar: `<rect x="3.5" y="5.5" width="17" height="15" rx="3"/><path d="M7.5 3.5v4M16.5 3.5v4M3.5 10h17"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01"/>`,
  'calendar-check': `<rect x="3.5" y="5.5" width="17" height="15" rx="3"/><path d="M7.5 3.5v4M16.5 3.5v4M3.5 10h17"/><path d="M8 15.5l2.2 2.2L16.5 13"/>`,
  more: `<circle cx="5.5" cy="12" r="1.2" fill="__C__" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="__C__" stroke="none"/><circle cx="18.5" cy="12" r="1.2" fill="__C__" stroke="none"/>`,
  star: `<path d="M12 3.6l2.6 5.3 5.8.9-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.9L12 3.6z"/>`,
  'star-filled': `<path d="M12 3.6l2.6 5.3 5.8.9-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.9L12 3.6z" fill="__C__"/>`,
  heart: `<path d="M12 20.3S4.2 15.4 4.2 9.9A4.2 4.2 0 0 1 12 7.5a4.2 4.2 0 0 1 7.8 2.4c0 5.5-7.8 10.4-7.8 10.4z"/>`,
  'heart-filled': `<path d="M12 20.3S4.2 15.4 4.2 9.9A4.2 4.2 0 0 1 12 7.5a4.2 4.2 0 0 1 7.8 2.4c0 5.5-7.8 10.4-7.8 10.4z" fill="__C__"/>`,
  sparkles: `<path d="M12 3.8l1.5 4.1 4.1 1.5-4.1 1.5L12 15l-1.5-4.1-4.1-1.5 4.1-1.5L12 3.8z"/><path d="M18.3 15.2l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"/><path d="M6 16.2l.6 1.6 1.6.6-1.6.6L6 20.6l-.6-1.6-1.6-.6 1.6-.6.6-1.6z"/>`,
  settings: `<circle cx="12" cy="12" r="3.2"/><path d="M19.1 14.5a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4v-.2a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1-2.8-2.8.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H3.4v-4h.2a1.7 1.7 0 0 0 1.6-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 2.8-2.8.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6v-.2h4v.2a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1 2.8 2.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4h-.2a1.7 1.7 0 0 0-1.6 1z"/>`,
  lock: `<rect x="5" y="10" width="14" height="10" rx="3"/><path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10M12 14v2"/>`,
  storage: `<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>`,
  export: `<path d="M12 15V4"/><path d="M8.5 7.5L12 4l3.5 3.5"/><path d="M5.5 13.5v4.2A1.3 1.3 0 0 0 6.8 19h10.4a1.3 1.3 0 0 0 1.3-1.3v-4.2"/>`,
  globe: `<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.2 2.3 3.4 5.3 3.4 8.5S14.2 18.2 12 20.5c-2.2-2.3-3.4-5.3-3.4-8.5S9.8 5.8 12 3.5z"/>`,
  bell: `<path d="M17.5 9.7a5.5 5.5 0 0 0-11 0c0 3.5-1.4 5.4-2.2 6.3h15.4c-.8-.9-2.2-2.8-2.2-6.3z"/><path d="M9.8 19a2.4 2.4 0 0 0 4.4 0"/>`,
  trash: `<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12h9.4l.8-12M10 10.5v5.5M14 10.5v5.5"/>`,
  restore: `<path d="M4.8 8.5A8 8 0 1 1 4 13"/><path d="M4.6 4.2v4.7h4.7"/>`,
  mic: `<rect x="8.7" y="3.5" width="6.6" height="10.5" rx="3.3"/><path d="M5.7 11.3a6.3 6.3 0 0 0 12.6 0M12 17.6v3M9 20.6h6"/>`,
  photo: `<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="8.3" cy="9.2" r="1.7"/><path d="M4.5 17l4.6-4.7 3.3 3.2 2.6-2.3 4.5 4.1"/>`,
  camera: `<path d="M4.5 8.5h3l1.3-2.2h6.4l1.3 2.2h3A1.5 1.5 0 0 1 21 10v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18v-8a1.5 1.5 0 0 1 1.5-1.5z"/><circle cx="12" cy="13.5" r="3.3"/>`,
  video: `<rect x="3" y="6" width="12.5" height="12" rx="2.6"/><path d="M15.5 10l5-2.4v8.8l-5-2.4"/>`,
  pen: `<path d="M4.5 19.5l4.5-1 10-10a2.5 2.5 0 0 0-3.5-3.5l-10 10-1 4.5z"/><path d="M13.7 6.7l3.6 3.6M8.8 18.3l-3.6-3.6"/>`,
  check: `<path d="M4.5 12.5l4.7 4.7L19.5 7"/>`,
  play: `<path d="M8.5 5.7v12.6L19 12 8.5 5.7z" fill="__C__" stroke="none"/>`,
  pause: `<path d="M8 5.5v13M16 5.5v13" stroke-width="3.2"/>`,
  refresh: `<path d="M19.2 9.5A7.8 7.8 0 1 0 20 14"/><path d="M19.4 4.5v5h-5"/>`,
  'arrow-right': `<path d="M4.5 12h15M14 6.5l5.5 5.5L14 17.5"/>`,
  leaf: `<path d="M19.5 4.5C11 4.5 5 8 5 14c0 3.2 2.5 5.5 5.6 5.5 6.2 0 8.9-7 8.9-15z"/><path d="M5.2 19.2c2.5-5.1 6.2-8 11.2-10"/>`,
  book: `<path d="M4 5.5c3.5-.7 6 .2 8 2.2 2-2 4.5-2.9 8-2.2v13c-3.5-.7-6 .2-8 2.2-2-2-4.5-2.9-8-2.2v-13z"/><path d="M12 7.7v13"/>`,
  chart: `<path d="M4 20V4M4 20h16"/><path d="M7.5 16.5v-4M12 16.5V8M16.5 16.5v-6.5"/>`,
  user: `<circle cx="12" cy="8" r="3.7"/><path d="M4.8 20c.8-4 3.5-6 7.2-6s6.4 2 7.2 6"/>`,
  chat: `<path d="M4.5 6.5A3 3 0 0 1 7.5 3.5h9a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H10l-4.8 4v-4A3 3 0 0 1 4.5 12.5v-6z"/><path d="M8 8.5h8M8 11.5h5"/>`,
  breath: `<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12h7M12 8.5v7" opacity="0"/>`,
  filter: `<path d="M4 6h16M7 12h10M10 18h4"/>`,
  edit: `<path d="M4.5 19.5l4.5-1 10-10a2.5 2.5 0 0 0-3.5-3.5l-10 10-1 4.5z"/><path d="M13.7 6.7l3.6 3.6"/>`,
  download: `<path d="M12 4v11M8.5 11.5L12 15l3.5-3.5M5 19.5h14"/>`,
  share: `<circle cx="7" cy="12" r="2.2"/><circle cx="17" cy="6.5" r="2.2"/><circle cx="17" cy="17.5" r="2.2"/><path d="M9 11l6-3.5M9 13l6 3.5"/>`,
  warning: `<path d="M12 4l8.5 15.5h-17L12 4z"/><path d="M12 9v4.5M12 16.8h.01"/>`,
  tag: `<path d="M4 5.5V12l7.7 7.7a2 2 0 0 0 2.8 0l4.2-4.2a2 2 0 0 0 0-2.8L11 5H4.5A.5.5 0 0 0 4 5.5z"/><circle cx="8" cy="9" r="1.2"/>`,
  pin: `<path d="M12 21s6.2-5.6 6.2-10.2a6.2 6.2 0 1 0-12.4 0C5.8 15.4 12 21 12 21z"/><circle cx="12" cy="10.6" r="2.2"/>`,
  music: `<path d="M9.5 17.5V6l9-2v11.5"/><circle cx="6.7" cy="18.2" r="2.8"/><circle cx="15.7" cy="16.2" r="2.8"/>`,
  moon: `<path d="M19.5 14.7A7.8 7.8 0 0 1 9.3 4.5a8 8 0 1 0 10.2 10.2z"/>`,
  sun: `<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/>`,
  shield: `<path d="M12 3.2l7 2.5v5.5c0 4.4-2.8 7.6-7 9.6-4.2-2-7-5.2-7-9.6V5.7l7-2.5z"/><path d="M9 12l2 2 4-4"/>`,
  'cloud-off': `<path d="M7.2 18.5h9.6a3.7 3.7 0 0 0 .9-7.3A5.7 5.7 0 0 0 7.7 9M4 4l16 16"/>`,
  clock: `<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3.2 2"/>`,
};

function iconSvg(paths, color) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 24 24"><g fill="none" stroke="${color}" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${paths.replaceAll('__C__', color)}</g></svg>`;
}

async function generateIcons() {
  for (const [name, paths] of Object.entries(iconPaths)) {
    for (const [colorName, color] of Object.entries(COLORS)) {
      if (colorName === 'deep') continue;
      await sharp(Buffer.from(iconSvg(paths, color))).png(PNG_ICON).toFile(join(iconsDir, `${name}-${colorName}.png`));
    }
  }
  // Tab icons are intentionally one family. The active state follows the
  // selected palette so the navigation feels coherent in every theme.
  const tabs = ['book', 'heart', 'chart', 'user'];
  const themeIcons = {
    sage: COLORS.sage,
    clay: COLORS.clay,
    tide: COLORS.tide,
    lilac: COLORS.lilac,
    honey: COLORS.honey,
  };
  for (const name of tabs) {
    await sharp(Buffer.from(iconSvg(iconPaths[name], COLORS.muted))).png(PNG_ICON).toFile(join(iconsDir, `tab-${name}-normal.png`));
    for (const [theme, color] of Object.entries(themeIcons)) {
      await sharp(Buffer.from(iconSvg(iconPaths[name], color))).png(PNG_ICON).toFile(join(iconsDir, `tab-${name}-${theme}.png`));
    }
  }
}

const moods = {
  happy: `<circle cx="18" cy="18.3" r="12.6"/><path d="M11.5 16.2c.8-2 2.2-3 4-3s3.2 1 4 3M11.3 16.3c.8-1.6 2.2-2.4 4.1-2.4 1.9 0 3.3.8 4.1 2.4"/><path d="M12.7 21.6c1.4 2 3.2 3 5.3 3s3.9-1 5.3-3"/>`,
  excited: `<circle cx="18" cy="18.3" r="12.6"/><path d="M11.6 14.8l.1-.1M24.3 14.8l-.1-.1"/><circle cx="12.2" cy="15.6" r="1" fill="__C__" stroke="none"/><circle cx="23.8" cy="15.6" r="1" fill="__C__" stroke="none"/><path d="M12.3 20.5c1.2 2.9 3.2 4.4 5.7 4.4s4.5-1.5 5.7-4.4c-1.7-.6-3.6-.9-5.7-.9s-4 .3-5.7.9z"/>`,
  calm: `<circle cx="18" cy="18.3" r="12.6"/><path d="M11.3 15.4c1-.9 2-.9 3 0M21.7 15.4c1-.9 2-.9 3 0"/><path d="M14.4 21.9c1.1 1 2.3 1.5 3.6 1.5s2.5-.5 3.6-1.5"/>`,
  grateful: `<path d="M18 30.5S6.5 23.4 6.5 14.5a7 7 0 0 1 11.5-5.4 7 7 0 0 1 11.5 5.4c0 8.9-11.5 16-11.5 16z"/><path d="M13.6 16.3c.8-1.1 1.8-1.6 2.9-1.6M24.4 16.3c-.8-1.1-1.8-1.6-2.9-1.6"/><path d="M15.7 20.5c1.4 1.5 2.9 2.2 4.3 2.2s2.9-.7 4.3-2.2"/>`,
  neutral: `<circle cx="18" cy="18.3" r="12.6"/><circle cx="12.9" cy="15.3" r="1.05" fill="__C__" stroke="none"/><circle cx="23.1" cy="15.3" r="1.05" fill="__C__" stroke="none"/><path d="M14.7 23.1h6.6"/>`,
  tired: `<circle cx="18" cy="18.3" r="12.6"/><path d="M10.7 14.9c1.2 1.2 2.4 1.2 3.6 0M21.7 14.9c1.2 1.2 2.4 1.2 3.6 0"/><path d="M11.2 18.3h2.6M22.2 18.3h2.6M15.2 23.3h5.6"/>`,
  anxious: `<circle cx="18" cy="18.3" r="12.6"/><path d="M10.7 14l3.2-1.7M25.3 14l-3.2-1.7"/><circle cx="12.6" cy="16.6" r="1" fill="__C__" stroke="none"/><circle cx="23.4" cy="16.6" r="1" fill="__C__" stroke="none"/><path d="M13.6 23.6c1.2-1.5 2.4-1.5 3.6 0s2.4 1.5 3.6 0"/>`,
  sad: `<circle cx="18" cy="18.3" r="12.6"/><path d="M10.9 14.3l3.2-1.5M25.1 14.3l-3.2-1.5"/><circle cx="12.7" cy="16.8" r="1" fill="__C__" stroke="none"/><circle cx="23.3" cy="16.8" r="1" fill="__C__" stroke="none"/><path d="M14.2 24.7c1.2-1.8 2.5-2.7 3.8-2.7s2.6.9 3.8 2.7"/>`,
  frustrated: `<circle cx="18" cy="18.3" r="12.6"/><path d="M10.7 12.3l3.2 2.4M25.3 12.3l-3.2 2.4"/><path d="M11.7 17.4l2.5-1.4M24.3 17.4l-2.5-1.4"/><path d="M13.4 23.5l2.2-1.4 2.3 1.4 2.3-1.4 2.4 1.4"/>`,
};

async function generateMoods() {
  const activeColors = {
    sage: '#171717',
    clay: '#A85638',
    tide: '#2E6F6C',
    lilac: '#6A54A3',
    honey: '#8A6410',
  };
  for (const [mood, paths] of Object.entries(moods)) {
    const inactive = '#4A4A4A';
    const inactiveSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 36 36"><g fill="none" stroke="${inactive}" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round">${paths.replaceAll('__C__', inactive)}</g></svg>`;
    await sharp(Buffer.from(inactiveSvg)).png(PNG_MOOD).toFile(join(moodsDir, `${mood}-inactive.png`));
    for (const [theme, color] of Object.entries(activeColors)) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 36 36"><g fill="none" stroke="${color}" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round">${paths.replaceAll('__C__', color)}</g></svg>`;
      await sharp(Buffer.from(svg)).png(PNG_MOOD).toFile(join(moodsDir, `${mood}-${theme}.png`));
    }
  }
  // Keep the original active names for compatibility with existing installs.
  if (existsSync(join(moodsDir, 'happy-sage.png'))) {
    await sharp(join(moodsDir, 'happy-sage.png')).png(PNG_MOOD).toFile(join(moodsDir, 'happy-active.png'));
  }
}

const grain = `<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".055"/></feComponentTransfer></filter>`;

const demoPhotos = {
  'photo-river': `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1080" viewBox="0 0 1440 1080">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f0ddc8"/><stop offset=".45" stop-color="#dbcab4"/><stop offset="1" stop-color="#c3cdbc"/></linearGradient>
      <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b5c4b9"/><stop offset="1" stop-color="#7f9a8b"/></linearGradient>
      <radialGradient id="sun"><stop stop-color="#fff6df" stop-opacity=".95"/><stop offset=".5" stop-color="#f6dfb8" stop-opacity=".45"/><stop offset="1" stop-color="#f6dfb8" stop-opacity="0"/></radialGradient>
      <filter id="soft"><feGaussianBlur stdDeviation="8"/></filter>
      ${grain}
    </defs>
    <rect width="1440" height="1080" fill="url(#sky)"/>
    <circle cx="1120" cy="300" r="250" fill="url(#sun)"/>
    <circle cx="1120" cy="315" r="68" fill="#fff7e6" opacity=".8"/>
    <path d="M0 600 C220 540 370 580 550 545 C760 505 940 545 1120 520 C1280 500 1360 520 1440 495 V720 H0Z" fill="#8a9d85" opacity=".55" filter="url(#soft)"/>
    <path d="M0 660 C250 610 440 655 610 625 C850 580 1070 640 1440 590 V760 H0Z" fill="#687f6b" opacity=".5" filter="url(#soft)"/>
    <rect y="690" width="1440" height="390" fill="url(#water)"/>
    <path d="M0 760 C250 730 440 780 680 748 C940 715 1170 760 1440 735" stroke="#e6e1d2" stroke-width="5" opacity=".55" fill="none"/>
    <path d="M0 850 C320 810 480 870 740 832 C1000 795 1210 850 1440 812" stroke="#e9e4d7" stroke-width="3" opacity=".4" fill="none"/>
    <path d="M0 960 C280 925 540 975 800 946 C1100 913 1250 960 1440 930" stroke="#d6ddd1" stroke-width="3" opacity=".25" fill="none"/>
    <g stroke="#4d634f" stroke-linecap="round" opacity=".75">
      <path d="M110 1080 C115 960 90 900 120 810" stroke-width="5" fill="none"/>
      <path d="M80 1020 C40 960 35 915 25 880" stroke-width="3" fill="none"/>
      <path d="M132 980 C170 930 190 900 188 855" stroke-width="3" fill="none"/>
      <path d="M1280 1080 C1260 1000 1295 950 1265 890" stroke-width="5" fill="none"/>
      <path d="M1315 1030 C1350 975 1365 940 1390 920" stroke-width="3" fill="none"/>
    </g>
    <rect width="1440" height="1080" filter="url(#grain)" opacity=".55"/>
  </svg>`,
  'photo-coffee': `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500" viewBox="0 0 1200 1500">
    <defs>
      <linearGradient id="cloth" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e7ddcc"/><stop offset=".55" stop-color="#d9cfbe"/><stop offset="1" stop-color="#c9bfae"/></linearGradient>
      <linearGradient id="cup" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f9f5eb"/><stop offset="1" stop-color="#dcd2c2"/></linearGradient>
      <radialGradient id="coffee"><stop stop-color="#7a5134"/><stop offset=".8" stop-color="#4d2f1c"/></radialGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="18"/></filter>
      <filter id="shadow"><feGaussianBlur stdDeviation="28"/></filter>
      ${grain}
    </defs>
    <rect width="1200" height="1500" fill="url(#cloth)"/>
    <path d="M0 290 C330 250 460 320 700 295 C930 270 1040 300 1200 260" stroke="#fff8ea" stroke-width="55" opacity=".16" fill="none" filter="url(#blur)"/>
    <path d="M0 1180 C260 1150 500 1210 780 1170 C970 1145 1090 1160 1200 1140" stroke="#8e7d67" stroke-width="5" opacity=".15" fill="none"/>
    <ellipse cx="665" cy="850" rx="360" ry="330" fill="#8b775f" opacity=".2" filter="url(#shadow)"/>
    <ellipse cx="600" cy="765" rx="335" ry="320" fill="#f7f2e8"/>
    <ellipse cx="600" cy="750" rx="325" ry="310" fill="url(#cup)"/>
    <ellipse cx="600" cy="715" rx="255" ry="235" fill="#ece3d5"/>
    <ellipse cx="600" cy="710" rx="220" ry="200" fill="url(#coffee)"/>
    <path d="M415 540 C385 620 380 805 455 890" stroke="#fbf7ef" stroke-width="78" fill="none" stroke-linecap="round"/>
    <path d="M425 585 C395 650 395 780 450 845" stroke="#d6cab9" stroke-width="18" fill="none" stroke-linecap="round"/>
    <ellipse cx="590" cy="688" rx="130" ry="78" fill="#c9a173" opacity=".28"/>
    <path d="M940 1000 l28 -170 300 30 -20 190z" fill="#b8ad9b" opacity=".55"/>
    <path d="M70 1220 l380 -50 20 260 -380 50z" fill="#3f4c3e" opacity=".55"/>
    <path d="M102 1250 l330 -42" stroke="#dbcbb3" stroke-width="5" opacity=".4"/>
    <rect width="1200" height="1500" filter="url(#grain)" opacity=".5"/>
  </svg>`,
  'photo-leaves': `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1080" viewBox="0 0 1440 1080">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#394b3b"/><stop offset=".55" stop-color="#53644b"/><stop offset="1" stop-color="#7b8255"/></linearGradient>
      <radialGradient id="glow"><stop stop-color="#f5d49a" stop-opacity=".9"/><stop offset="1" stop-color="#f5d49a" stop-opacity="0"/></radialGradient>
      <filter id="bokeh"><feGaussianBlur stdDeviation="12"/></filter>
      ${grain}
    </defs>
    <rect width="1440" height="1080" fill="url(#bg)"/>
    <g filter="url(#bokeh)" fill="url(#glow)">
      <circle cx="1120" cy="230" r="170"/><circle cx="1280" cy="380" r="95"/><circle cx="960" cy="330" r="55"/><circle cx="310" cy="200" r="110"/><circle cx="180" cy="400" r="60"/>
    </g>
    <g fill="#73845c" stroke="#aebd83" stroke-width="2">
      <path d="M-80 780 C120 560 300 520 500 600 C590 636 630 720 600 790 C470 890 250 940 20 900Z" opacity=".9"/>
      <path d="M820 1080 C820 820 960 620 1220 520 C1300 720 1200 920 1020 1080Z" fill="#61754f" opacity=".9"/>
      <path d="M430 1080 C380 860 470 700 700 600 C760 800 710 950 620 1080Z" fill="#8b9565" opacity=".75"/>
    </g>
    <g stroke="#d6d8a4" stroke-width="3" fill="none" opacity=".5">
      <path d="M110 820 C240 720 380 680 540 700"/>
      <path d="M900 1010 C940 840 1040 700 1200 620"/>
      <path d="M480 1000 C490 870 540 760 660 670"/>
    </g>
    <g fill="#e9e9c8" opacity=".45">
      <circle cx="980" cy="560" r="8"/><circle cx="1080" cy="680" r="5"/><circle cx="1240" cy="780" r="7"/><circle cx="430" cy="500" r="6"/><circle cx="260" cy="650" r="4"/>
    </g>
    <rect width="1440" height="1080" filter="url(#grain)" opacity=".6"/>
  </svg>`,
  'photo-window': `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1080" viewBox="0 0 1440 1080">
    <defs>
      <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b8c0b4"/><stop offset=".5" stop-color="#d1c9b5"/><stop offset="1" stop-color="#8b9c8e"/></linearGradient>
      <radialGradient id="warm"><stop stop-color="#ffd69a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd69a" stop-opacity="0"/></radialGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="22"/></filter>
      <filter id="drop"><feGaussianBlur stdDeviation="1.2"/></filter>
      ${grain}
    </defs>
    <rect width="1440" height="1080" fill="#2d3c31"/>
    <rect x="80" y="65" width="1280" height="860" rx="4" fill="url(#glass)"/>
    <g filter="url(#blur)" opacity=".8">
      <circle cx="320" cy="300" r="180" fill="url(#warm)"/>
      <circle cx="1040" cy="520" r="220" fill="url(#warm)"/>
      <circle cx="760" cy="250" r="140" fill="#e8ddbd" opacity=".45"/>
      <path d="M100 750 C330 640 480 680 700 620 C920 560 1120 620 1360 540" stroke="#4e5d4b" stroke-width="90" fill="none" opacity=".35"/>
    </g>
    <path d="M720 65v860M80 500h1280" stroke="#4d5a4a" stroke-width="30"/>
    <g fill="#e8ede0" opacity=".55" filter="url(#drop)">
      <ellipse cx="220" cy="250" rx="9" ry="18"/><ellipse cx="380" cy="390" rx="6" ry="12"/><ellipse cx="540" cy="220" rx="8" ry="15"/><ellipse cx="900" cy="300" rx="7" ry="13"/><ellipse cx="1120" cy="190" rx="10" ry="19"/><ellipse cx="1220" cy="390" rx="6" ry="11"/><ellipse cx="300" cy="650" rx="8" ry="15"/><ellipse cx="580" cy="780" rx="6" ry="11"/><ellipse cx="950" cy="700" rx="9" ry="17"/><ellipse cx="1180" cy="790" rx="7" ry="13"/>
    </g>
    <path d="M0 925 H1440 V1080 H0Z" fill="#3b3228"/>
    <path d="M170 925 C150 800 250 740 300 690 M300 925 C310 820 390 780 420 720" stroke="#27352a" stroke-width="9" fill="none" stroke-linecap="round"/>
    <g fill="#5d7554"><ellipse cx="260" cy="730" rx="48" ry="22" transform="rotate(-35 260 730)"/><ellipse cx="355" cy="760" rx="52" ry="23" transform="rotate(28 355 760)"/><ellipse cx="295" cy="800" rx="44" ry="19" transform="rotate(-12 295 800)"/></g>
    <rect width="1440" height="1080" filter="url(#grain)" opacity=".55"/>
  </svg>`,
  'photo-city': `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="960" viewBox="0 0 1440 960">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8d95a0"/><stop offset=".35" stop-color="#d3ad95"/><stop offset=".65" stop-color="#e1b48f"/><stop offset="1" stop-color="#c88a68"/></linearGradient>
      <radialGradient id="sun"><stop stop-color="#ffe3ad" stop-opacity=".95"/><stop offset="1" stop-color="#ffd3a0" stop-opacity="0"/></radialGradient>
      <linearGradient id="river" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8a7b70"/><stop offset="1" stop-color="#4b514e"/></linearGradient>
      ${grain}
    </defs>
    <rect width="1440" height="960" fill="url(#sky)"/>
    <circle cx="860" cy="470" r="310" fill="url(#sun)"/>
    <circle cx="870" cy="500" r="72" fill="#ffe8bb" opacity=".72"/>
    <g fill="#6e6964" opacity=".8">
      <rect x="0" y="460" width="125" height="230"/><rect x="95" y="515" width="170" height="175"/><rect x="240" y="430" width="90" height="260"/><rect x="310" y="500" width="180" height="190"/>
      <rect x="1130" y="455" width="100" height="235"/><rect x="1215" y="520" width="140" height="170"/><rect x="1320" y="420" width="120" height="270"/>
    </g>
    <g fill="#4f504d">
      <rect x="430" y="525" width="140" height="165"/><rect x="550" y="575" width="185" height="115"/><rect x="980" y="540" width="180" height="150"/>
      <path d="M740 640 V350 h90 v290z"/><path d="M758 350 h54 v-90 h-54z"/>
    </g>
    <rect y="685" width="1440" height="275" fill="url(#river)"/>
    <path d="M0 735 C260 710 380 750 620 728 C840 706 1110 742 1440 712" stroke="#e9b98d" stroke-width="5" opacity=".45" fill="none"/>
    <g stroke="#fde0b5" opacity=".6">
      <path d="M820 700 v180" stroke-width="6"/><path d="M900 700 v140" stroke-width="3"/><path d="M760 715 v90" stroke-width="2"/>
    </g>
    <g fill="#373d3b">
      <path d="M0 830 C120 780 250 820 360 860 L360 960 H0Z"/><path d="M1440 820 C1310 790 1200 840 1080 870 L1080 960 H1440Z"/>
    </g>
    <g fill="#ffd9a3" opacity=".55">
      <circle cx="365" cy="600" r="3"/><circle cx="392" cy="600" r="3"/><circle cx="420" cy="600" r="3"/><circle cx="365" cy="625" r="3"/><circle cx="392" cy="625" r="3"/>
      <circle cx="1010" cy="590" r="3"/><circle cx="1038" cy="590" r="3"/><circle cx="1066" cy="590" r="3"/><circle cx="1010" cy="618" r="3"/><circle cx="1038" cy="618" r="3"/>
    </g>
    <rect width="1440" height="960" filter="url(#grain)" opacity=".6"/>
  </svg>`,
  'photo-flowers': `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500" viewBox="0 0 1200 1500">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#6f8663"/><stop offset=".5" stop-color="#8ca078"/><stop offset="1" stop-color="#b5b58b"/></linearGradient>
      <radialGradient id="light"><stop stop-color="#fff8d8" stop-opacity=".9"/><stop offset="1" stop-color="#fff8d8" stop-opacity="0"/></radialGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="24"/></filter>
      ${grain}
    </defs>
    <rect width="1200" height="1500" fill="url(#bg)"/>
    <circle cx="980" cy="240" r="400" fill="url(#light)" filter="url(#blur)"/>
    <g stroke="#4b6046" stroke-linecap="round" fill="none">
      <path d="M540 1500 C530 1170 420 930 260 700" stroke-width="9"/>
      <path d="M610 1500 C610 1120 680 870 880 640" stroke-width="8"/>
      <path d="M700 1500 C740 1230 830 1050 1020 900" stroke-width="6"/>
      <path d="M470 1500 C450 1280 370 1150 300 1080" stroke-width="5"/>
    </g>
    <g fill="#eef0d2" stroke="#f7f4dc" stroke-width="1">
      <g transform="translate(250 680)"><circle r="34"/><circle cx="44" cy="-20" r="30"/><circle cx="-42" cy="-24" r="31"/><circle cx="18" cy="-48" r="27"/><circle cx="-24" cy="34" r="28"/><circle r="20" fill="#e6c884" stroke="none"/></g>
      <g transform="translate(890 610)"><circle r="42"/><circle cx="52" cy="-22" r="33"/><circle cx="-48" cy="-28" r="34"/><circle cx="20" cy="-57" r="30"/><circle cx="-22" cy="47" r="32"/><circle r="23" fill="#e8cb87" stroke="none"/></g>
      <g transform="translate(1030 870)"><circle r="30"/><circle cx="38" cy="-16" r="26"/><circle cx="-36" cy="-20" r="25"/><circle cx="15" cy="-40" r="23"/><circle cx="-18" cy="30" r="24"/><circle r="17" fill="#e5c47f" stroke="none"/></g>
      <g transform="translate(300 1070)"><circle r="26"/><circle cx="34" cy="-13" r="22"/><circle cx="-31" cy="-16" r="23"/><circle cx="13" cy="-35" r="20"/><circle r="15" fill="#e6c783" stroke="none"/></g>
    </g>
    <g fill="#5f7952" opacity=".8">
      <ellipse cx="430" cy="1120" rx="110" ry="36" transform="rotate(-44 430 1120)"/>
      <ellipse cx="800" cy="1020" rx="100" ry="33" transform="rotate(39 800 1020)"/>
      <ellipse cx="340" cy="900" rx="90" ry="30" transform="rotate(-35 340 900)"/>
    </g>
    <rect width="1200" height="1500" filter="url(#grain)" opacity=".55"/>
  </svg>`,
  'photo-desk': `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1080" viewBox="0 0 1440 1080">
    <defs>
      <linearGradient id="desk" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b79674"/><stop offset=".55" stop-color="#a38363"/><stop offset="1" stop-color="#826549"/></linearGradient>
      <linearGradient id="page" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#faf3e5"/><stop offset="1" stop-color="#e9ddc8"/></linearGradient>
      <filter id="shadow"><feGaussianBlur stdDeviation="16"/></filter>
      ${grain}
    </defs>
    <rect width="1440" height="1080" fill="url(#desk)"/>
    <path d="M0 180 C280 150 500 230 770 190 C1010 155 1210 200 1440 160" stroke="#eadcc4" stroke-width="70" opacity=".2" fill="none" filter="url(#shadow)"/>
    <g transform="translate(235 235) rotate(-7 450 350)">
      <rect x="60" width="610" height="700" rx="6" fill="#c9bda7" opacity=".45" filter="url(#shadow)"/>
      <rect width="610" height="700" rx="4" fill="url(#page)"/>
      <path d="M70 110h470M70 164h390M70 218h440M70 272h420M70 326h450M70 380h300M70 470h400M70 524h440M70 578h360" stroke="#b6ae9d" stroke-width="4" opacity=".45"/>
      <path d="M42 0v700" stroke="#c4b49f" stroke-width="12" opacity=".5"/>
    </g>
    <path d="M790 750 C780 650 890 590 980 620 C1060 646 1100 730 1050 800 C1000 866 900 850 850 810" fill="#d3c3a9" opacity=".4" filter="url(#shadow)"/>
    <g transform="translate(835 555)">
      <ellipse cx="130" cy="175" rx="165" ry="150" fill="#f4eee2" opacity=".8"/>
      <circle cx="130" cy="130" r="105" fill="#f5efe4"/>
      <circle cx="130" cy="122" r="84" fill="#e5ddd0"/>
      <circle cx="130" cy="118" r="72" fill="#8f6748"/>
      <path d="M238 95 C298 105 306 180 244 208" stroke="#f0e9dc" stroke-width="25" fill="none" stroke-linecap="round"/>
      <path d="M92 72 C80 110 82 140 104 168" stroke="#d8cfc0" stroke-width="5" fill="none" opacity=".6"/>
    </g>
    <g transform="translate(960 220) rotate(16)">
      <rect width="22" height="560" rx="11" fill="#3a4a3a"/>
      <path d="M0 0 l22 0 -11 55z" fill="#d8c19d"/>
    </g>
    <rect x="70" y="830" width="560" height="170" rx="8" fill="#45533f" opacity=".7"/>
    <path d="M120 890h430" stroke="#c9b99e" stroke-width="4" opacity=".45"/>
    <rect width="1440" height="1080" filter="url(#grain)" opacity=".5"/>
  </svg>`,
};

function withGrain(svg) {
  return svg;
}

async function generateDemoPhotos() {
  for (const [name, svg] of Object.entries(demoPhotos)) {
    await sharp(Buffer.from(withGrain(svg)))
      .resize({ width: 1000, withoutEnlargement: true })
      .jpeg({ quality: 78, mozjpeg: true, progressive: true })
      .toFile(join(demoDir, `${name}.jpg`));
  }
  // Video poster is a 16:9 crop from the city scene.
  await sharp(join(demoDir, 'photo-city.jpg'))
    .resize(720, 405, { fit: 'cover', position: 'centre' })
    .jpeg({ quality: 80, mozjpeg: true, progressive: true })
    .toFile(join(demoDir, 'city-evening-poster.jpg'));
    // The generic video poster is used by user-selected videos when the picker
  // does not return a thumbnail. It is generated as PNG in generateIllustrations.

}

async function generateIllustrations() {
  const logo = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#2b2b2b"/><stop offset="1" stop-color="#000000"/></linearGradient></defs>
    <rect width="512" height="512" rx="130" fill="#ffd93d"/>
    <path d="M146 120c82-2 154 22 200 82 36 48 40 117 14 174-62 20-134 4-184-46-54-54-64-134-30-210z" fill="url(#g)"/>
    <path d="M164 352c50-101 109-155 178-183" stroke="#f8f4e9" stroke-width="22" stroke-linecap="round" fill="none"/>
    <path d="M231 120c-3 64 9 117 36 157" stroke="#f8f4e9" stroke-width="13" stroke-linecap="round" fill="none" opacity=".45"/>
  </svg>`;
  await sharp(Buffer.from(logo)).resize(320, 320).png(PNG_IMAGE).toFile(join(imagesDir, 'logo-mark.png'));
  await sharp(Buffer.from(logo)).resize(160, 160).png(PNG_IMAGE).toFile(join(imagesDir, 'logo-mark-small.png'));

  const avatar = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420" viewBox="0 0 420 420">
    <defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d7c6aa"/><stop offset=".55" stop-color="#b3bf94"/><stop offset="1" stop-color="#7e956b"/></linearGradient><radialGradient id="b"><stop stop-color="#fff6e0" stop-opacity=".8"/><stop offset="1" stop-color="#fff6e0" stop-opacity="0"/></radialGradient></defs>
    <rect width="420" height="420" rx="210" fill="url(#a)"/>
    <circle cx="300" cy="110" r="140" fill="url(#b)"/>
    <path d="M128 272c69-119 145-146 196-130 24 8 34 36 22 70-22 62-99 121-191 128-22 2-37-36-27-68z" fill="#f7f1e4" opacity=".78"/>
    <path d="M164 280c38-68 88-105 145-127" stroke="#6b7f53" stroke-width="12" stroke-linecap="round" fill="none"/>
  </svg>`;
  await sharp(Buffer.from(avatar)).resize(300, 300).png(PNG_IMAGE).toFile(join(imagesDir, 'avatar.png'));

  const empty = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="680" viewBox="0 0 900 680">
    <defs><radialGradient id="h"><stop stop-color="#ffe47a" stop-opacity=".62"/><stop offset=".62" stop-color="#ffe3ec" stop-opacity=".4"/><stop offset="1" stop-color="#e3f7ef" stop-opacity="0"/></radialGradient><linearGradient id="leaf" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#7ed0b5"/><stop offset="1" stop-color="#c9f2e3"/></linearGradient></defs>
    <circle cx="450" cy="330" r="288" fill="url(#h)"/>
    <path d="M254 238c92-34 151-22 196 14 45-36 104-48 196-14v274c-92-34-151-22-196 14-45-36-104-48-196-14V238z" fill="#fff3b0" stroke="#171717" stroke-width="11" stroke-linejoin="round"/>
    <path d="M450 252v274" stroke="#171717" stroke-width="8" stroke-linecap="round"/>
    <path d="M470 252h46v106l-23-17-23 17z" fill="#ff8fa8" stroke="#171717" stroke-width="6" stroke-linejoin="round"/>
    <path d="M299 302c49-11 89-5 119 14M299 360c49-11 89-5 119 14M299 418c41-9 76-4 103 10" stroke="#c4c4c4" stroke-width="7" stroke-linecap="round"/>
    <path d="M600 302c-49-11-89-5-119 14M600 360c-49-11-89-5-119 14" stroke="#c4c4c4" stroke-width="7" stroke-linecap="round"/>
    <path d="M450 206c22-68 78-104 150-98-11 68-63 111-137 113" fill="url(#leaf)" stroke="#171717" stroke-width="7" stroke-linejoin="round"/>
    <path d="M457 222c29-37 58-61 94-82" stroke="#171717" stroke-width="6" stroke-linecap="round" fill="none"/>
    <path d="M225 172c20-16 40-22 61-19M674 151c22 1 42 10 58 27" stroke="#171717" stroke-width="7" stroke-linecap="round"/>
    <path d="M623 96l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill="#ffd93d"/>
    <circle cx="183" cy="180" r="8" fill="#ffd93d"/><circle cx="717" cy="184" r="7" fill="#7ed0b5"/><circle cx="651" cy="92" r="5" fill="#ff8fa8"/><circle cx="243" cy="118" r="4" fill="#b99cff"/>
    <path d="M208 553c122 25 362 25 484 0" stroke="#d8d8d8" stroke-width="8" stroke-linecap="round" opacity=".85"/>
  </svg>`;
  await sharp(Buffer.from(empty)).resize(640, 484).png(PNG_IMAGE).toFile(join(imagesDir, 'empty-diary.png'));

  const handwriting = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
    <rect width="1200" height="900" fill="#fbf7ee"/>
    <path d="M95 130 C240 106 360 148 500 130" stroke="#dfd5c4" stroke-width="2" opacity=".8" fill="none"/>
    <g fill="none" stroke="#3f4c3a" stroke-linecap="round" stroke-linejoin="round">
      <path d="M205 420c24-72 48-96 63-64 13 27-16 126-35 160-8 15-17 2-9-19 14-38 48-90 71-91 24-2 16 56 3 82-9 17-3 25 15 5 17-19 35-49 46-47 13 3 4 42 13 47 11 6 32-39 51-65" stroke-width="8"/>
      <path d="M478 401c31-4 51 4 58 23 5 13-2 30-16 34-10 3-18-2-17-12 2-15 28-29 50-28 21 0 27 17 21 35-7 20-27 38-42 36-12-2-7-20 8-30 18-12 38-13 55-6" stroke-width="8"/>
      <path d="M655 374c-16 51-23 92-25 119-1 18 9 18 17 3 21-40 40-96 51-134" stroke-width="8"/>
      <path d="M701 430c-8 27-14 52-9 58 6 8 25-22 39-55 10-23 16-49 7-55-13-9-37 31-39 59-1 14 7 20 18 13 16-10 29-27 40-45" stroke-width="8"/>
      <path d="M816 418c-17 45-22 78-18 86 7 12 27-16 38-42 13-31 15-59 3-61-17-2-38 39-38 68 0 28 29 20 48 0" stroke-width="8"/>
      <path d="M880 459c21-15 43-28 68-38" stroke-width="8"/>
      <path d="M908 432c-16 46-26 87-27 112-1 15 13 13 24-3 15-23 29-49 38-74" stroke-width="8"/>
    </g>
    <g fill="#c18a68"><circle cx="1020" cy="250" r="8"/><circle cx="1060" cy="332" r="4"/><circle cx="985" cy="340" r="5"/></g>
    <path d="M960 610c-40-55-9-113 53-118 59-5 100 48 69 100-22 37-86 51-122 18z" fill="#aab98a" opacity=".5"/>
    <path d="M1000 520c-9 51 8 80 43 101" stroke="#687b52" stroke-width="5" fill="none" stroke-linecap="round"/>
    <text x="135" y="760" font-family="Segoe Script, Bradley Hand, cursive" font-size="42" fill="#6d7864" transform="rotate(-2 135 760)">a quiet evening, kept.</text>
    <path d="M110 810h650" stroke="#ded3c2" stroke-width="2" opacity=".7"/>
  </svg>`;
  await sharp(Buffer.from(handwriting)).resize(900, 675).png(PNG_IMAGE).toFile(join(demoDir, 'handwriting.png'));

  const placeholder = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#6d8061"/><stop offset="1" stop-color="#354233"/></linearGradient></defs>
    <rect width="1200" height="675" fill="url(#g)"/>
    <circle cx="600" cy="338" r="90" fill="#fffdf6" opacity=".14"/>
    <path d="M575 285v105l91-52z" fill="#fffdf6" opacity=".9"/>
    <path d="M0 580c260-42 390 8 600-12 210-20 400 18 600-6v113H0z" fill="#243024" opacity=".3"/>
  </svg>`;
  await sharp(Buffer.from(placeholder)).resize(600, 338).png(PNG_IMAGE).toFile(join(imagesDir, 'video-placeholder.png'));

  const paper = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 900 900"><rect width="900" height="900" fill="#f7f3ec"/><path d="M80 180c180-30 300 20 440-10s220-30 300 10" stroke="#ebe3d6" stroke-width="2" fill="none"/><path d="M80 300c180-30 300 20 440-10s220-30 300 10" stroke="#ebe3d6" stroke-width="2" fill="none"/></svg>`;
  await sharp(Buffer.from(paper)).jpeg({ quality: 70 }).toFile(join(imagesDir, 'paper-texture.jpg'));
}

async function generateMedia() {
  const poster = join(demoDir, 'city-evening-poster.jpg');
  const videoPath = join(demoDir, 'city-evening.mp4');
  if (!existsSync(videoPath)) {
    execFileSync('ffmpeg', [
      '-y',
      '-loop', '1',
      '-i', poster,
      '-t', '5',
      '-vf', "scale=1200:675,zoompan=z='min(zoom+0.0006,1.07)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=125:s=960x540:fps=25,format=yuv420p",
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', '25',
      '-movflags', '+faststart',
      '-an',
      videoPath,
    ], { stdio: 'ignore' });
  }
  const audioPath = join(demoDir, 'rain.mp3');
  if (!existsSync(audioPath)) {
    execFileSync('ffmpeg', [
      '-y',
      '-f', 'lavfi',
      '-i', 'anoisesrc=color=pink:amplitude=0.12:d=8',
      '-af', 'highpass=f=120,lowpass=f=1200,afade=t=in:st=0:d=1.2,afade=t=out:st=6.3:d=1.7,volume=0.75',
      '-ac', '1',
      '-ar', '44100',
      '-b:a', '80k',
      audioPath,
    ], { stdio: 'ignore' });
  }
}

async function main() {
  await generateIcons();
  await generateMoods();
  await generateDemoPhotos();
  await generateIllustrations();
  await generateMedia();
  console.log('Folda assets generated.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
