// Edit these to change the site's copy. SUBSTACK_URL can also be set as an env var at build time.
export const SUBSTACK_URL = (
  import.meta.env.SUBSTACK_URL ||
  process.env.SUBSTACK_URL ||
  'https://encelosia.substack.com'
).replace(/\/$/, '');

export const SITE = {
  name: 'celosia',
  description: 'Notes, essays and dispatches from Celosia.',
  // Tiny caps blurb that sits tucked under the wordmark
  blurb:
    'Celosia is a journal of slow looking — a collection of essays, images and dispatches written in the margins of everyday life, and a celebration of craft and quiet attention.',
  // The three columns under the wordmark
  columns: [
    { label: 'Instagram', value: '@celosia', href: 'https://instagram.com/' },
    { label: 'Notes & Dispatches', value: '', href: '' },
    { label: 'Substack', value: SUBSTACK_URL.replace(/^https?:\/\//, ''), href: SUBSTACK_URL },
  ],
  aboutTitle: 'About Celosia',
  about:
    'My intention with Celosia is to write slowly and share what I find along the way — essays, images and small observations, sent first by letter and kept here as an archive.',
};
