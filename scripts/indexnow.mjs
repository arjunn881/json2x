// scripts/indexnow.mjs: tell Bing, Yandex, Naver, Seznam and Yep (IndexNow) about changed URLs.
// Run AFTER a deploy, from the project folder:
//   npm run indexnow                          -> submits every URL in dist/sitemap-0.xml
//   npm run indexnow -- /tools/json-formatter /kb/json-formatting   -> submits only these paths
// The key file public/4081d0f550fa2ace3882fcb622e3260c.txt must be live at https://json2x.com/4081d0f550fa2ace3882fcb622e3260c.txt first.
// Google does not use IndexNow; use Search Console for Google.
import { readFileSync, readdirSync } from "node:fs";

const HOST = "json2x.com";
const KEY = "4081d0f550fa2ace3882fcb622e3260c";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

let urls = process.argv.slice(2).map((p) => `https://${HOST}${p.startsWith("/") ? p : "/" + p}`);
if (urls.length === 0) {
  const dist = new URL("../dist/", import.meta.url);
  // Page sitemaps only (sitemap-0.xml, sitemap-1.xml ...); skip the index and the image sitemap.
  const files = readdirSync(dist).filter((f) => /^sitemap-\d+\.xml$/.test(f));
  for (const f of files) {
    const xml = readFileSync(new URL(f, dist), "utf8");
    urls.push(...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()));
  }
}
urls = [...new Set(urls)].filter((u) => new URL(u).host === HOST);
if (urls.length === 0) { console.error("No URLs found. Run npm run build first."); process.exit(1); }

// Check the key file is live before submitting, or IndexNow answers 403.
const keyRes = await fetch(KEY_LOCATION);
const keyText = keyRes.ok ? (await keyRes.text()).trim() : "";
if (keyText !== KEY) { console.error(`Key file not live at ${KEY_LOCATION} (HTTP ${keyRes.status}). Deploy first.`); process.exit(1); }

// IndexNow accepts up to 10,000 URLs per request.
for (let i = 0; i < urls.length; i += 10000) {
  const batch = urls.slice(i, i + 10000);
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList: batch }),
  });
  console.log(`Batch ${i / 10000 + 1}: ${batch.length} URLs -> HTTP ${res.status} ${res.statusText}`);
}
// 200 = accepted, 202 = accepted (key check pending), 403 = key not valid, 422 = URL not on this host, 429 = too many requests.
