import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.resolve(__dirname, '../src/data/portedGames.json');

const HEADERS = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' };

function cleanText(str) {
  return str
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchHtml(url) {
  const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

async function isUrlReachable(url) {
  try {
    const res = await fetch(url, { method: 'HEAD', headers: HEADERS, signal: AbortSignal.timeout(6000) });
    if (res.ok || (res.status >= 300 && res.status < 400)) return true;
    if (res.status === 405) {
      const g = await fetch(url, { method: 'GET', headers: HEADERS, signal: AbortSignal.timeout(6000) });
      return g.ok;
    }
    return false;
  } catch {
    return false;
  }
}

async function main() {
  const existing = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const existingUrls = new Set(existing.map((g) => (g.s || '').replace(/\/+$/, '').toLowerCase()));
  const existingTitles = new Set(existing.map((g) => g.t.toLowerCase().trim()));
  let nextId = Math.max(0, ...existing.map((g) => Number(g.id) || 0)) + 1;

  const newGamesHtml = await fetchHtml('https://ported2browser.org/new-games/');
  const slugs = [
    ...new Set(
      [...newGamesHtml.matchAll(/href="(https?:\/\/ported2browser\.org\/games\/[^"#?]+\/?|\/games\/[^"#?]+\/?)"/gi)].map(
        (m) => (m[1].startsWith('http') ? m[1] : `https://ported2browser.org${m[1]}`)
      )
    ),
  ];

  const added = [];
  const today = new Date().toISOString().slice(0, 10);

  for (const dirUrl of slugs) {
    const normUrl = dirUrl.replace(/\/+$/, '').toLowerCase();
    if (existingUrls.has(normUrl)) continue;

    try {
      const pageHtml = await fetchHtml(dirUrl);
      const title = cleanText(pageHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || '');
      if (!title || existingTitles.has(title.toLowerCase())) continue;

      const extMatches = [...pageHtml.matchAll(/<a[^>]+href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)]
        .map((m) => ({ u: m[1], t: cleanText(m[2]) }))
        .filter((x) => !x.u.includes('ported2browser.org') && /open project|play|launch|browser/i.test(x.t));

      const primaryLink = extMatches[0];
      if (!primaryLink) continue;

      const reachable = await isUrlReachable(primaryLink.u);
      if (!reachable) continue;

      const ogImg = pageHtml.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i)?.[1] || '';
      const coverImg = ogImg && !ogImg.includes('og-default.png') ? ogImg : '';

      const genreMatch = pageHtml.match(/(?:Genre|Type)\s*[:<][^>]*>\s*([^<]+)/i)?.[1];
      const platformMatch = pageHtml.match(/(?:Platform|System)\s*[:<][^>]*>\s*([^<]+)/i)?.[1];
      const yearMatch = pageHtml.match(/\b(19\d{2}|20\d{2})\b/)?.[1] || '2026';

      const newEntry = {
        id: nextId++,
        t: title,
        p: cleanText(platformMatch || 'Web browser'),
        pg: 'Computers & browser',
        g: cleanText(genreMatch || 'Arcade'),
        y: yearMatch,
        s: dirUrl,
        nr: 1,
        nd: today,
        img: coverImg,
        l: [
          {
            n: primaryLink.t || `Play ${title}`,
            u: primaryLink.u,
            a: 'Community Port',
            c: 'Keyboard',
            k: '',
          },
        ],
      };

      existing.push(newEntry);
      existingUrls.add(normUrl);
      existingTitles.add(title.toLowerCase());
      added.push(title);
    } catch {
      // Skip unreachable game pages cleanly
    }
  }

  if (added.length > 0) {
    fs.writeFileSync(DATA_PATH, JSON.stringify(existing, null, 2));
  }

  console.log(JSON.stringify({ checked: slugs.length, addedCount: added.length, added, totalGames: existing.length }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
