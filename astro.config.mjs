// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { NOINDEX_LOCALES, isNoindexLocalePath } from './src/i18n/indexing.mjs';

const SITE = 'https://json2x.com';
const ALL_LOCALES = ['en', 'es', 'ja', 'fr', 'de', 'pt', 'ko', 'it'];
const INDEXED_LOCALES = ALL_LOCALES.filter((l) => !NOINDEX_LOCALES.includes(/** @type {any} */ (l)));

/**
 * <lastmod> for a sitemap URL: the newest dateModified/datePublished found in the
 * built page's JSON-LD. The sitemap integration runs after pages are written to dist/.
 * @param {string} url
 */
function lastmodFor(url) {
  const pathname = new URL(url).pathname.replace(/\/$/, '');
  const file = join(process.cwd(), 'dist', pathname === '' ? 'index.html' : `${pathname}.html`);
  let html;
  try {
    html = readFileSync(file, 'utf8');
  } catch {
    return undefined;
  }
  const dates = [...html.matchAll(/"(?:dateModified|datePublished)":"(\d{4}-\d{2}-\d{2})/g)].map((m) => m[1]);
  return dates.length ? dates.sort().at(-1) : undefined;
}

// https://astro.build/config
export default defineConfig({
  site: SITE,
  output: 'static',
  i18n: {
    locales: ALL_LOCALES,
    defaultLocale: 'en',
    routing: {
      prefixDefaultLocale: false
    }
  },
  build: {
    format: 'file'
  },
  vite: {
    plugins: [tailwindcss()]
  },
  integrations: [
    sitemap({
      // One index for crawlers: sitemap-index.xml lists sitemap-0.xml and the hand-written image sitemap.
      customSitemaps: [`${SITE}/sitemap-images.xml`],
      filter: (page) => {
        const pathname = new URL(page).pathname.replace(/\.html$/, '');
        if (pathname.startsWith('/404') || pathname.startsWith('/500')) return false;
        // Locales listed in src/i18n/indexing.mjs are noindexed, so they stay out of the sitemap.
        // Consolidated /kb/tools/* slugs are not built at all, so they need no filter here.
        if (isNoindexLocalePath(pathname)) return false;
        return true;
      },
      i18n: {
        defaultLocale: 'en',
        locales: Object.fromEntries(INDEXED_LOCALES.map((l) => [l, l]))
      },
      namespaces: {
        xhtml: true
      },
      serialize(item) {
        // (The root is written as "https://json2x.com"; an empty path is the same URL as "/".)
        const lastmod = lastmodFor(item.url);
        const base = { ...item, ...(lastmod ? { lastmod } : {}) };
        if (item.links && item.links.length > 0) {
          const activeLinks = item.links.filter((l) => INDEXED_LOCALES.includes(l.lang));
          const enLink = activeLinks.find((l) => l.lang === 'en');
          if (activeLinks.length === INDEXED_LOCALES.length && enLink) {
            return { ...base, links: [...activeLinks, { lang: 'x-default', url: enLink.url }] };
          }
          // Strip partial/orphan links if a route is not localized across all indexed locales
          const { links: _dropped, ...rest } = base;
          return rest;
        }
        return base;
      }
    })
  ]
});
