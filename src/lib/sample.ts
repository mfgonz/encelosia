import type { Post } from './substack';

// Shown only when the Substack feed can't be reached at build time (e.g. offline dev).
const entries: [string, string, string, string][] = [
  ['falling into the slow season', 'On learning to notice what changes when nothing seems to.', 'essays', '2026-11-24'],
  ['a kitchen in the late afternoon', 'Tiles, copper and the long shadow that arrives every day at five.', 'places', '2026-11-12'],
  ['notes on cockscomb', 'The flower this letter is named after, and why it refuses to wilt.', 'botany', '2026-10-30'],
  ['what the market taught me', 'Early mornings, bargaining, and the vocabulary of ripe fruit.', 'places', '2026-10-18'],
  ['dyeing with marigold', 'A small, imperfect experiment in turning petals into colour.', 'craft', '2026-10-02'],
  ['letters I never sent', 'Fragments from a drawer of drafts.', 'essays', '2026-09-21'],
  ['the colour orange', 'A short history of a colour that was named after a fruit.', 'culture', '2026-09-07'],
  ['on keeping a notebook', 'Why the most useful pages are the messiest ones.', 'craft', '2026-08-26'],
  ['rooms with good light', 'A loose catalogue of places that made me want to stay.', 'places', '2026-08-10'],
  ['tending a small garden', 'Seeds, patience and the satisfaction of a crooked row.', 'botany', '2026-07-28'],
];

export const samplePosts: Post[] = entries.map(([title, subtitle, cat, date]) => {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return {
    slug,
    title,
    subtitle,
    url: '#',
    date: new Date(date + 'T12:00:00Z'),
    author: 'Celosia',
    cover: null,
    categories: [cat],
    excerpt: subtitle,
    html: `<p>${subtitle}</p><p>This is placeholder text. When the site is built with access to your Substack feed, the full text of each post appears here, with its images and formatting.</p><blockquote><p>Look closely at the small things.</p></blockquote><p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus posuere velit aliquet. Donec ullamcorper nulla non metus auctor fringilla.</p>`,
  };
});
