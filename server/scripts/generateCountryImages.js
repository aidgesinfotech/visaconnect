import fs from 'node:fs';
import path from 'node:path';
import { ALL_195_COUNTRIES } from '../data/countries197.js';

const imgDir = path.resolve('public/images/countries');
const flagDir = path.resolve('public/flags');
const flagSrcDir = path.resolve('node_modules/flag-icons/flags/4x3');

export function ensureCountryImages() {
  fs.mkdirSync(imgDir, { recursive: true });
  fs.mkdirSync(flagDir, { recursive: true });

  // Clean up legacy placeholder SVGs inside public/images/countries/
  for (const file of fs.readdirSync(imgDir)) {
    if (file.endsWith('.svg')) {
      fs.unlinkSync(path.join(imgDir, file));
    }
  }

  // Ensure every country has its official vector SVG flag copied locally into public/flags/<iso2>.svg
  let flagsCopied = 0;
  for (const c of ALL_195_COUNTRIES) {
    const code = c.iso2.toLowerCase();
    const destFlag = path.join(flagDir, `${code}.svg`);
    const srcFlag = path.join(flagSrcDir, `${code}.svg`);
    if (!fs.existsSync(destFlag) && fs.existsSync(srcFlag)) {
      fs.copyFileSync(srcFlag, destFlag);
      flagsCopied++;
    }
  }

  const totalImages = fs.readdirSync(imgDir).filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f)).length;
  const totalFlags = fs.readdirSync(flagDir).filter((f) => f.endsWith('.svg')).length;
  return { totalImages, totalFlags, flagsCopied };
}

if (process.argv[1]?.includes('generateCountryImages')) {
  const stats = ensureCountryImages();
  console.log('Local country JPG images:', stats.totalImages, '| Flags:', stats.totalFlags, '| Countries:', ALL_195_COUNTRIES.length);
}
