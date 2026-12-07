// @ts-check
/**
 * Single switch for which locales Google may index.
 *
 * Locales listed here are still built and reachable from the language switcher,
 * but every page in them gets `noindex, follow`, they are left out of the
 * sitemap, and no indexable page lists them in hreflang / og:locale:alternate.
 *
 * To put a locale back in search (for example ja or ko), remove it from this
 * list and rebuild. Nothing else needs to change.
 *
 * Read by: src/components/seo/SEO.astro, src/layouts/BaseLayout.astro,
 * src/i18n/utils.ts (hreflang) and astro.config.mjs (sitemap).
 */
export const NOINDEX_LOCALES = /** @type {const} */ (['it', 'fr']);

/** @param {string} locale */
export function isNoindexLocale(locale) {
  return /** @type {readonly string[]} */ (NOINDEX_LOCALES).includes(locale);
}

/**
 * True when a pathname (clean or `.html`) sits under a noindexed locale prefix.
 * @param {string} pathname
 */
export function isNoindexLocalePath(pathname) {
  const first = pathname.replace(/^\/+/, '').split(/[/.]/)[0];
  return isNoindexLocale(first);
}
