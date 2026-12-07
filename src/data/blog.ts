export interface BlogSection {
  heading: string;
  body: string;
}

export interface BlogFAQ {
  q: string;
  a: string;
}

export interface BlogArticle {
  slug: string;
  title: string;
  /** Exact SERP <title>, rendered verbatim with no suffix (see scripts/check-meta.mjs). Falls back to `title`. */
  metaTitle?: string;
  metaDesc: string;
  h1: string;
  category: string;
  readTime: string;
  date: string;
  /** Last substantive revision (YYYY-MM-DD); feeds dateModified. Falls back to date. */
  updated?: string;
  author: string;
  primaryTool: string;
  tags: string[];
  intro: string;
  sections: BlogSection[];
  faqs?: BlogFAQ[];
}

import { BLOG_POSTS_1 } from './blog-posts-1';
import { BLOG_POSTS_2 } from './blog-posts-2';
import { BLOG_POSTS_3 } from './blog-posts-3';

/** Newest first. Article bodies live in blog-posts-1/2/3.ts. */
export const BLOG_ARTICLES: BlogArticle[] = [...BLOG_POSTS_1, ...BLOG_POSTS_2, ...BLOG_POSTS_3];
