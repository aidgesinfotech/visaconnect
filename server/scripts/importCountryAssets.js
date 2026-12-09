import fs from 'node:fs';
import path from 'node:path';
import { ALL_195_COUNTRIES } from '../data/countries197.js';
import { ensureCountryImages } from './generateCountryImages.js';

const imgDir = path.resolve('public/images/countries');
const flagshipPublicMap = {
  canada: 'public/images/dest-canada.jpg',
  'united-kingdom': 'public/images/dest-uk.jpg',
  germany: 'public/images/dest-germany.jpg',
  australia: 'public/images/dest-australia.jpg',
  'united-states': 'public/images/dest-usa.jpg',
  'united-arab-emirates': 'public/images/dest-uae.jpg',
  singapore: 'public/images/dest-singapore.jpg',
  ireland: 'public/images/dest-ireland.jpg',
  'new-zealand': 'public/images/dest-nz.jpg',
  switzerland: 'public/images/dest-swiss.jpg',
  france: 'public/images/dest-france.jpg',
  japan: 'public/images/dest-japan.jpg',
};

const REGION_FALLBACK_PHOTO = {
  Europe: 'public/images/dest-france.jpg',
  'North America': 'public/images/dest-usa.jpg',
  'South America': 'public/images/dest-usa.jpg',
  Oceania: 'public/images/dest-australia.jpg',
  'Middle East': 'public/images/dest-uae.jpg',
  Asia: 'public/images/dest-singapore.jpg',
  Africa: 'public/images/dest-uae.jpg',
};

const UA = 'VISAIGO-CountryAssets/1.0 (https://visaigo.in; support@visaigo.in)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function isGoodPhotoUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const lower = url.toLowerCase();
  if (!/\.(jpg|jpeg|webp)(\?|$)/i.test(lower)) return false;
  const bad = ['flag_of_', 'coat_of_arms', 'emblem', 'seal_of', 'locator', '_map', 'orthographic', 'blank_map'];
  return !bad.some((b) => lower.includes(b));
}

async function fetchWithRetry(url, isJson = false) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.status === 429 || res.status >= 500) {
      await sleep(1200 * (attempt + 1));
      continue;
    }
    if (!res.ok) return null;
    return isJson ? await res.json() : Buffer.from(await res.arrayBuffer());
  }
  return null;
}

async function fetchWikiThumbBySearch(query) {
  const api = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    query
  )}&gsrlimit=4&prop=pageimages&pithumbsize=800&format=json&origin=*`;
  const data = await fetchWithRetry(api, true);
  if (!data) return null;
  const pages = Object.values(data?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));
  for (const p of pages) {
    const src = p?.thumbnail?.source;
    if (isGoodPhotoUrl(src)) return src;
  }
  return null;
}

async function fetchCommonsPhoto(query) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
    query
  )}&gsrlimit=5&prop=imageinfo&iiprop=url|mime&iiurlwidth=800&format=json&origin=*`;
  const data = await fetchWithRetry(api, true);
  if (!data) return null;
  const pages = Object.values(data?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));
  for (const p of pages) {
    const ii = p?.imageinfo?.[0];
    const src = ii?.thumburl || ii?.url;
    if (isGoodPhotoUrl(src)) return src;
  }
  return null;
}

async function importOneCountry(c) {
  const dest = path.join(imgDir, `${c.id}.jpg`);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 8000) {
    return { id: c.id, status: 'cached' };
  }

  if (flagshipPublicMap[c.id]) {
    const src = path.resolve(flagshipPublicMap[c.id]);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dest);
      return { id: c.id, status: 'flagship-copied' };
    }
  }

  const queries = [
    `${c.city} ${c.name} skyline`,
    `${c.city}, ${c.name}`,
    `${c.name} city tourism`,
    `${c.name}`,
  ];

  for (const q of queries) {
    try {
      const thumb = await fetchWikiThumbBySearch(q);
      if (thumb) {
        await sleep(200);
        const buf = await fetchWithRetry(thumb, false);
        if (buf && buf.length > 4000) {
          fs.writeFileSync(dest, buf);
          return { id: c.id, status: 'wiki-downloaded' };
        }
      }
    } catch {
      // try next query
    }
  }

  try {
    const commonsUrl = await fetchCommonsPhoto(`${c.city} ${c.name}`);
    if (commonsUrl) {
      await sleep(200);
      const buf = await fetchWithRetry(commonsUrl, false);
      if (buf && buf.length > 4000) {
        fs.writeFileSync(dest, buf);
        return { id: c.id, status: 'commons-downloaded' };
      }
    }
  } catch {
    // ignore
  }

  const fallbackSrc = path.resolve(REGION_FALLBACK_PHOTO[c.region] || 'public/images/dest-singapore.jpg');
  fs.copyFileSync(fallbackSrc, dest);
  return { id: c.id, status: 'region-fallback' };
}

async function main() {
  const baseStats = ensureCountryImages();
  console.log('Flags synced:', baseStats.totalFlags, 'files in public/flags/');

  // Clear out any previous region-fallback duplicates (keep flagship 12 intact)
  const fallbackSizes = new Set(
    Object.values(REGION_FALLBACK_PHOTO).map((p) => fs.statSync(path.resolve(p)).size)
  );
  let cleared = 0;
  for (const c of ALL_195_COUNTRIES) {
    if (flagshipPublicMap[c.id]) continue;
    const p = path.join(imgDir, `${c.id}.jpg`);
    if (fs.existsSync(p) && fallbackSizes.has(fs.statSync(p).size)) {
      fs.unlinkSync(p);
      cleared++;
    }
  }
  if (cleared) console.log('Cleared rate-limited fallback copies to re-fetch:', cleared);

  const queue = [...ALL_195_COUNTRIES];
  const counts = { cached: 0, 'flagship-copied': 0, 'wiki-downloaded': 0, 'commons-downloaded': 0, 'region-fallback': 0 };
  let done = 0;

  async function worker() {
    while (queue.length > 0) {
      const c = queue.shift();
      const res = await importOneCountry(c);
      counts[res.status] = (counts[res.status] || 0) + 1;
      done++;
      if (res.status === 'wiki-downloaded' || res.status === 'commons-downloaded') {
        await sleep(300);
      }
      if (done % 25 === 0 || done === ALL_195_COUNTRIES.length) {
        console.log(`Progress: ${done}/${ALL_195_COUNTRIES.length}`, JSON.stringify(counts));
      }
    }
  }

  await Promise.all(Array.from({ length: 2 }, () => worker()));
  const finalImgCount = fs.readdirSync(imgDir).filter((f) => f.endsWith('.jpg')).length;
  console.log(`Finished! JPG images in public/images/countries/: ${finalImgCount}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
