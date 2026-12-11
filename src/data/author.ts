/**
 * Who is credited as the author of blog posts, docs and KB articles.
 *
 * Until a real maintainer is named, content is credited to the JSON2X organization.
 * Job-title personas ("Performance Architect", etc.) are not used: they are not
 * real people and weaken E-E-A-T.
 *
 * To credit a real person, change this to, for example:
 *   { type: 'Person', name: 'Full Name', url: 'https://json2x.com/about#maintainer',
 *     sameAs: ['https://github.com/<handle>', 'https://www.linkedin.com/in/<handle>'] }
 * and add a short bio with id="maintainer" to the About page.
 */
export const CONTENT_AUTHOR: {
  type: 'Person' | 'Organization';
  name: string;
  url: string;
  sameAs: string[];
} = {
  type: 'Person',
  name: 'Arjuna Nayak',
  url: 'https://json2x.com/about#maintainer',
  sameAs: ['https://github.com/arjunannayak18'],
};

/** JSON-LD `author` node for articles. */
export function authorSchema() {
  return {
    '@type': CONTENT_AUTHOR.type,
    '@id': CONTENT_AUTHOR.url,
    name: CONTENT_AUTHOR.name,
    url: CONTENT_AUTHOR.url,
    sameAs: CONTENT_AUTHOR.sameAs,
  };
}
