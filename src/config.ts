// Edit these to change the site's copy. SUBSTACK_URL can also be set as an env var at build time.
export const SUBSTACK_URL = (
  import.meta.env.SUBSTACK_URL ||
  process.env.SUBSTACK_URL ||
  'https://encelosia.substack.com'
).replace(/\/$/, '');

// Only posts published AFTER this moment appear on the site. Older Substack posts stay on
// Substack but are hidden here. Set to null to show everything.
export const SHOW_POSTS_AFTER: string | null = '2026-11-01T17:22:45Z';

export const SITE = {
  name: 'Celosía',
  lang: 'es',
  description: 'Mi filtro del mundo desde Panamá: ensayo, cultura y espacio.',
  // Tiny caps blurb tucked under the wordmark
  blurb: 'Celosía — mi filtro del mundo desde Panamá: ensayo, cultura y espacio.',
  // The three columns under the wordmark
  columns: [
    { label: 'Substack', value: SUBSTACK_URL.replace(/^https?:\/\//, ''), href: SUBSTACK_URL },
    { label: 'Hecho en Panamá', value: '', href: '' },
    { label: 'Escrito por', value: 'Maria Irene Diaz', href: `${SUBSTACK_URL}/about` },
  ],
  aboutTitle: 'Sobre Celosía',
  about:
    'Aquí escribo cada dos miércoles sobre lo que me mueve, me confunde y eventualmente encuentro cómo nombrar.',
};
