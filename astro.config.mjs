import { defineConfig } from 'astro/config';

export default defineConfig({
  // SITE_URL on GitHub Pages, URL on Netlify
  site: process.env.SITE_URL || process.env.URL || 'https://example.com',
  base: process.env.BASE_PATH || '/',
});
