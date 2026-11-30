# celosia

A static editorial site that mirrors a Substack publication. Posts are pulled from the publication's RSS feed (`<publication>/feed`) at build time, so nothing needs to be copied over by hand: publish on Substack, and the next build picks it up.

Built with [Astro](https://astro.build).

## Develop

```bash
npm install
npm run dev
```

Set the publication in `.env` (see `.env.example`) or in `src/config.ts`:

```
SUBSTACK_URL=https://encelosia.substack.com
```

Behind a corporate/sandbox proxy, Node needs `NODE_USE_ENV_PROXY=1` to reach Substack.

If the feed can't be reached, the site builds with sample posts and shows a notice. Set `REQUIRE_FEED=1` to make the build fail instead (the deploy workflow does this).

## Customise

- **Copy** (blurb, the three columns under the logo, about text): `src/config.ts`
- **Logo**: drop the real wordmark at `public/logo.svg` and it replaces the type-drawn stand-in everywhere. Use `fill="currentColor"` in the SVG so it turns orange in the footer.
- **Colours, type, grid**: `src/styles/global.css`
- **Categories**: Substack's feed has no tags, so recurring title prefixes (`Dominical: …`, `Ahora Mismo: …`) become filter tabs and everything else is filed under *ensayos*. See `assignSeries` in `src/lib/substack.ts`.
- **Frieze**: the spiral border is drawn in code in `src/lib/border.ts` (colour, thickness, spacing). Use `<Border color="…" />` anywhere.

## Deploy

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main`, every hour, and when run manually. Enable it under **Settings → Pages → Source: GitHub Actions**. To point at another publication, add a repository variable `SUBSTACK_URL`.

Any static host works too (Netlify, Vercel, Cloudflare Pages): build command `npm run build`, output `dist`, plus a scheduled rebuild (build hook or cron) so new posts appear.

Note: Substack only includes the full text of free posts in the feed. Paid posts show their preview and link back to Substack.
