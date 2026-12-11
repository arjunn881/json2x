import type { APIRoute } from 'astro';
import { DOCS } from '../data/docs';
import { KB_TOPICS } from '../data/kb';
import { BLOG_ARTICLES } from '../data/blog';

/**
 * Article index for the header quick search (Ctrl K). Tools are inlined in every page
 * for instant results; guides, error fixes and blog posts load from this file the first
 * time the search box opens, so they do not add weight to every page.
 */
const clip = (s: string, n = 110) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);

export const GET: APIRoute = () => {
  const items = [
    ...KB_TOPICS.map((k) => ({ name: k.h1 || k.title, href: `/kb/${k.slug}`, desc: clip(k.metaDesc), kind: 'kb' })),
    ...DOCS.map((d) => ({
      name: d.frontmatter.title,
      href: `/docs/${d.filename.replace(/\.mdx?$/, '')}`,
      desc: clip(d.frontmatter.description),
      kind: 'docs',
    })),
    ...BLOG_ARTICLES.map((a) => ({ name: a.h1 || a.title, href: `/blog/${a.slug}`, desc: clip(a.metaDesc), kind: 'blog' })),
  ];
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
