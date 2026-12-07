#!/usr/bin/env node
/**
 * check-meta.mjs — fails the build when any built page in dist/ ships a
 * <title> or <meta name="description"> that breaks the json2x SERP rules.
 *
 * Rules (lengths are measured on the entity-decoded, rendered text):
 *   <title>             present, unique site-wide, 35–60 chars, "json2x" at most once
 *   meta description    present, unique site-wide, 110–155 chars
 *
 * Lengths are display widths: CJK / full-width characters count as 2 (see len()).
 * Pages that are pure redirects (<meta http-equiv="refresh">) are skipped.
 *
 * Usage:  npm run build && node scripts/check-meta.mjs [distDir] [--table] [--json=out.json]
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const args = process.argv.slice(2);
const DIST = args.find((a) => !a.startsWith('--')) || 'dist';
const SHOW_TABLE = args.includes('--table');
const JSON_OUT = (args.find((a) => a.startsWith('--json=')) || '').slice(7);

const TITLE_MIN = 35;
const TITLE_MAX = 60;
const DESC_MIN = 110;
const DESC_MAX = 155;
const BRAND = /json2x/gi;

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', middot: '·', rarr: '→', copy: '©' };
function decode(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => (n.toLowerCase() in NAMED ? NAMED[n.toLowerCase()] : m))
    .replace(/\s+/g, ' ')
    .trim();
}
// Google truncates by pixel width, not by code point. A CJK/full-width glyph is
// about twice as wide as a Latin one, so it counts as 2 here; everything else as 1.
// For English (every json2x route outside /ja and /ko) this equals the plain length.
const WIDE = /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/u;
const len = (s) => [...s].reduce((n, ch) => n + (WIDE.test(ch) ? 2 : 1), 0);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.html')) out.push(p);
  }
  return out;
}

function route(file) {
  let r = '/' + relative(DIST, file).split(sep).join('/');
  r = r.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  return r;
}

let files;
try {
  files = walk(DIST);
} catch {
  console.error(`check-meta: cannot read "${DIST}". Run \`npm run build\` first.`);
  process.exit(2);
}

const pages = [];
for (const file of files) {
  const html = readFileSync(file, 'utf8');
  if (/<meta[^>]+http-equiv=["']?refresh/i.test(html)) continue;
  const head = html.split(/<\/head>/i)[0];
  const titles = [...head.matchAll(/<title[^>]*>([\s\S]*?)<\/title>/gi)].map((m) => decode(m[1]));
  // Attribute values may legally contain a raw ">" (Astro leaves it unescaped), so
  // a tag is matched as a run of quoted values or non-">" characters.
  const metaTags = head.match(/<meta\b(?:"[^"]*"|'[^']*'|[^'">])*>/gi) || [];
  const descs = metaTags
    .filter((tag) => /\bname\s*=\s*["']description["']/i.test(tag))
    .map((tag) => {
      const c = tag.match(/\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      return c ? decode(c[1] ?? c[2] ?? '') : '';
    });
  pages.push({ route: route(file), titles, descs, title: titles[0] ?? '', desc: descs[0] ?? '' });
}
pages.sort((a, b) => a.route.localeCompare(b.route));

const errors = [];
const fail = (r, msg) => errors.push(`${r}: ${msg}`);
const byTitle = new Map();
const byDesc = new Map();

for (const p of pages) {
  if (p.titles.length === 0 || !p.title) fail(p.route, 'missing <title>');
  else {
    if (p.titles.length > 1) fail(p.route, `${p.titles.length} <title> tags`);
    const n = len(p.title);
    if (n < TITLE_MIN) fail(p.route, `title too short (${n} < ${TITLE_MIN}): "${p.title}"`);
    if (n > TITLE_MAX) fail(p.route, `title too long (${n} > ${TITLE_MAX}): "${p.title}"`);
    const brands = (p.title.match(BRAND) || []).length;
    if (brands > 1) fail(p.route, `title double-branded (json2x ×${brands}): "${p.title}"`);
    (byTitle.get(p.title) || byTitle.set(p.title, []).get(p.title)).push(p.route);
  }
  if (p.descs.length === 0 || !p.desc) fail(p.route, 'missing meta description');
  else {
    if (p.descs.length > 1) fail(p.route, `${p.descs.length} meta description tags`);
    const n = len(p.desc);
    if (n < DESC_MIN) fail(p.route, `description too short (${n} < ${DESC_MIN}): "${p.desc}"`);
    if (n > DESC_MAX) fail(p.route, `description too long (${n} > ${DESC_MAX}): "${p.desc}"`);
    (byDesc.get(p.desc) || byDesc.set(p.desc, []).get(p.desc)).push(p.route);
  }
}
for (const [t, rs] of byTitle) if (rs.length > 1) errors.push(`duplicate title on ${rs.length} pages (${rs.join(', ')}): "${t}"`);
for (const [d, rs] of byDesc) if (rs.length > 1) errors.push(`duplicate description on ${rs.length} pages (${rs.join(', ')}): "${d.slice(0, 80)}…"`);

if (SHOW_TABLE) {
  console.log('| Route | Title | T | D |');
  console.log('|---|---|---:|---:|');
  for (const p of pages) console.log(`| ${p.route} | ${p.title.replace(/\|/g, '\\|')} | ${len(p.title)} | ${len(p.desc)} |`);
  console.log('');
}
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(pages.map(({ route, title, desc }) => ({ route, title, desc, t: len(title), d: len(desc) })), null, 2));

if (errors.length) {
  console.error(`check-meta: ${errors.length} problem(s) across ${pages.length} pages\n`);
  for (const e of errors) console.error('  ✗ ' + e);
  process.exit(1);
}
console.log(`check-meta: ✓ ${pages.length} pages — titles ${TITLE_MIN}–${TITLE_MAX}, descriptions ${DESC_MIN}–${DESC_MAX}, all unique, no double branding.`);
