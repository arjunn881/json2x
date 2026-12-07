#!/usr/bin/env node
/**
 * Build verification script for json2x.com static SEO output in `dist/`.
 *
 * Verifies:
 *  1. Every page has a unique `<title>` (<= 60 chars) and `<meta name="description">` (<= 155 chars).
 *  2. Every `/tools/*` page contains valid, parseable `application/ld+json` with
 *     `SoftwareApplication`, `BreadcrumbList`, and `FAQPage`, plus matching semantic `<details>/<summary>` DOM elements.
 *  3. Zero internal links point to `.html` extensions or redirected `/kb/tools/*` doorway paths.
 *  4. Canonicals point strictly to clean extensionless `https://json2x.com...` URLs,
 *     and pruned locales (`/ja/`, `/ko/`, `/it/`, `/fr/`) carry `noindex, follow`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isNoindexLocalePath } from '../src/i18n/indexing.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const REDIRECTED_KB_TOOL_PATHS = new Set([
  '/kb/tools/json-formatter-online',
  '/kb/tools/json-validator-online',
  '/kb/tools/json-lint',
  '/kb/tools/json-to-csv-converter',
  '/kb/tools/json-schema-generator-online',
  '/kb/tools/json-to-drizzle-orm-schema',
  '/kb/tools/json-to-zod-schema',
]);

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (fs.statSync(full).isDirectory()) {
      if (entry !== '_astro' && entry !== 'assets') walkHtml(full, out);
    } else if (entry.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

if (!fs.existsSync(DIST)) {
  console.error('dist/ directory not found. Run `npm run build` first.');
  process.exit(1);
}

const files = walkHtml(DIST);
const errors = [];
const seenTitles = new Map();

for (const file of files) {
  const rel = path.relative(DIST, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');

  // 1. Title check (unique & <= 60 chars)
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtml(titleMatch[1].trim()) : '';
  if (!title) {
    errors.push(`[${rel}] Missing <title>`);
  } else {
    if (title.length > 60) {
      errors.push(`[${rel}] <title> too long (${title.length} > 60): "${title}"`);
    }
    if (seenTitles.has(title)) {
      errors.push(`[${rel}] Duplicate <title> also used on ${seenTitles.get(title)}: "${title}"`);
    } else {
      seenTitles.set(title, rel);
    }
  }

  // 2. Meta description check (<= 155 chars)
  const descMatch = html.match(/<meta\s+name=["']description["']\s+content=(["'])([\s\S]*?)\1/i);
  const desc = descMatch ? decodeHtml(descMatch[2].trim()) : '';
  if (!desc) {
    errors.push(`[${rel}] Missing <meta name="description">`);
  } else if (desc.length > 155) {
    errors.push(`[${rel}] <meta name="description"> too long (${desc.length} > 155): "${desc}"`);
  }

  // 3. Extensionless canonical & pruned locale noindex check
  if (rel !== '404.html' && rel !== '500.html') {
    const canMatch = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
    if (!canMatch || !canMatch[1].startsWith('https://json2x.com') || canMatch[1].endsWith('.html')) {
      errors.push(`[${rel}] Invalid canonical URL: ${canMatch?.[1]}`);
    }
  }
  {
    // Locales listed in src/i18n/indexing.mjs must be noindex; every other locale must be indexable.
    const robotsMatch = html.match(/<meta\s+name=["']robots["']\s+content=["']([^"']+)["']/i);
    const isLocaleRoute = /^(es|de|pt|ja|ko|it|fr)(\/|\.html$)/.test(rel);
    if (isNoindexLocalePath('/' + rel)) {
      if (!robotsMatch || !robotsMatch[1].includes('noindex') || !robotsMatch[1].includes('follow')) {
        errors.push(`[${rel}] Pruned locale missing noindex, follow (got: ${robotsMatch?.[1]})`);
      }
    } else if (isLocaleRoute && robotsMatch && robotsMatch[1].includes('noindex')) {
      errors.push(`[${rel}] Indexed locale page is noindex (got: ${robotsMatch[1]})`);
    }
  }

  // 4. Tool pages JSON-LD + semantic <details>/<summary> FAQs
  if (/^(?:(?:es|de|pt|ja|ko|it|fr)\/)?tools\/(?!index\.html$)[^/]+\.html$/.test(rel)) {
    const ldBlocks = [...html.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)];
    const types = new Set();
    for (const m of ldBlocks) {
      try {
        const parsed = JSON.parse(m[1]);
        if (parsed && parsed['@type']) types.add(parsed['@type']);
      } catch (e) {
        errors.push(`[${rel}] Invalid JSON-LD syntax: ${e.message}`);
      }
    }
    for (const reqType of ['SoftwareApplication', 'BreadcrumbList', 'FAQPage']) {
      if (!types.has(reqType)) {
        errors.push(`[${rel}] Missing required Schema.org ${reqType} JSON-LD`);
      }
    }
    if (!html.includes('<details') || !html.includes('<summary')) {
      errors.push(`[${rel}] Missing semantic <details>/<summary> elements for FAQPage rich snippet`);
    }
  }

  // 5. Zero internal links pointing to `.html` or redirected `/kb/tools/*` paths
  const hrefMatches = [...html.matchAll(/<a\b[^>]*\bhref=(["'])([^"']+)\1/gi)];
  for (const m of hrefMatches) {
    const href = m[2].trim();
    if (!href || href.startsWith('http://') || href.startsWith('https://') || href.startsWith('#') || href.startsWith('mailto:')) {
      continue;
    }
    const clean = href.split('#')[0].split('?')[0].replace(/\/+$/, '') || '/';
    if (clean.endsWith('.html') && !clean.startsWith('/assets/')) {
      errors.push(`[${rel}] Internal link uses .html extension: "${href}"`);
    }
    if (REDIRECTED_KB_TOOL_PATHS.has(clean)) {
      errors.push(`[${rel}] Internal link points to redirected /kb/tools/* path: "${href}"`);
    }
  }
}

console.log(`Scanned ${files.length} HTML files in dist/`);
console.log(`Errors found: ${errors.length}`);
if (errors.length > 0) {
  for (const err of errors) console.error('  ✗', err);
  process.exit(1);
}
console.log('✓ ALL SEO VERIFICATION CHECKS PASSED!');
