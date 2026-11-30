import { XMLParser } from 'fast-xml-parser';
import { parse, type HTMLElement } from 'node-html-parser';
import { SUBSTACK_URL, SHOW_POSTS_AFTER } from '../config';
import { samplePosts } from './sample';

export interface Post {
  slug: string;
  title: string;
  subtitle: string;
  url: string; // canonical Substack URL
  date: Date;
  author: string;
  cover: string | null;
  categories: string[];
  html: string;
  excerpt: string;
}

const stripTags = (s: string) =>
  decode(s.replace(/<[^>]*>/g, ' ')).replace(/[\u00a0\u034f\u00ad\u200b-\u200d]/g, ' ').replace(/\s+/g, ' ').trim();

const NAMED: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: '\u00a0' };
const decode = (s: string) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === '#') {
      const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return NAMED[e.toLowerCase()] ?? m;
  });

const truncate = (s: string, n: number) =>
  s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n)).replace(/[,.;:]$/, '') + '…';

const text = (v: unknown): string => {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'object' && '#text' in (v as any)) return String((v as any)['#text']);
  return String(v);
};

const asArray = <T>(v: T | T[] | undefined): T[] => (v == null ? [] : Array.isArray(v) ? v : [v]);

const attrs = (el: HTMLElement): Record<string, any> => {
  try {
    return JSON.parse(el.getAttribute('data-attrs') || '{}');
  } catch {
    return {};
  }
};

/**
 * Turns Substack's email/web HTML into plain HTML that works off-platform:
 * drops subscribe/share widgets and UI chrome, and rebuilds embeds that need
 * Substack's JavaScript (galleries, Spotify, videos).
 */
function cleanHtml(html: string, postUrl: string): string {
  const root = parse(html);
  const remove = [
    '.subscription-widget-wrap-editor',
    '.subscription-widget-wrap',
    '.captioned-button-wrap',
    '.image-link-expand',
    '.pencraft',
    'form',
  ];
  root.querySelectorAll(remove.join(',')).forEach((el) => el.remove());

  // Buttons: keep real links, drop subscribe/share prompts
  root.querySelectorAll('.button-wrapper').forEach((el) => {
    const { url = '', text = '' } = attrs(el);
    if (!url || /\/subscribe|action=share|utm_content=share|\/share\b|\/comments\b|[?&]comments=/.test(url)) el.remove();
    else el.replaceWith(`<p class="link-button"><a href="${url}">${text || url}</a></p>`);
  });

  root.querySelectorAll('.mention-wrap').forEach((el) => {
    const { name = '' } = attrs(el);
    el.replaceWith(`<span class="mention">${name}</span>`);
  });

  root.querySelectorAll('.image-gallery-embed').forEach((el) => {
    const images: { src: string }[] = attrs(el)?.gallery?.images ?? [];
    const caption = attrs(el)?.gallery?.caption ?? '';
    if (!images.length) return el.remove();
    const imgs = images
      .map((im) => `<img src="${substackImage(im.src, 900)}" alt="" loading="lazy">`)
      .join('');
    el.replaceWith(
      `<figure class="gallery" style="--n:${Math.min(images.length, 3)}"><div>${imgs}</div>${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`,
    );
  });

  root.querySelectorAll('.spotify-wrap').forEach((el) => {
    const { url = '', title = '', subtitle = '' } = attrs(el);
    const m = url.match(/open\.spotify\.com\/(track|album|playlist|episode|show)\/([A-Za-z0-9]+)/);
    el.replaceWith(
      m
        ? `<figure class="embed embed--spotify"><iframe src="https://open.spotify.com/embed/${m[1]}/${m[2]}" loading="lazy" allow="encrypted-media" title="${title || 'Spotify'}"></iframe><figcaption><a href="https://open.spotify.com/${m[1]}/${m[2]}">Escuchar en Spotify ↗</a></figcaption></figure>`
        : `<p><a href="${url}">${title} — ${subtitle}</a></p>`,
    );
  });

  root.querySelectorAll('.youtube-wrap').forEach((el) => {
    const { videoId } = attrs(el);
    if (videoId)
      el.replaceWith(
        `<figure class="embed embed--video"><iframe src="https://www.youtube-nocookie.com/embed/${videoId}?rel=0" loading="lazy" allow="fullscreen" allowfullscreen title="Video de YouTube"></iframe><figcaption><a href="https://www.youtube.com/watch?v=${videoId}">Ver en YouTube ↗</a></figcaption></figure>`,
      );
  });

  // Substack-hosted video only plays on Substack
  root.querySelectorAll('.native-video-embed').forEach((el) => {
    el.replaceWith(`<p class="link-button"><a href="${postUrl}">Ver el video en Substack ↗</a></p>`);
  });

  root.querySelectorAll('a[href]').forEach((a) => {
    a.setAttribute('rel', 'noopener');
    // the image links just open Substack's lightbox
    if (a.classList.contains('image-link')) a.removeAttribute('href');
  });
  root.querySelectorAll('img').forEach((img) => {
    img.setAttribute('loading', 'lazy');
    img.removeAttribute('srcset');
    img.removeAttribute('sizes');
    const src = img.getAttribute('src');
    if (src) img.setAttribute('src', substackImage(src, 1400)!);
  });
  // <picture> sources point at the same image in other formats; the <img> is enough
  root.querySelectorAll('picture source').forEach((el) => el.remove());

  return root.toString();
}

function firstImage(html: string): string | null {
  const m = html.match(/<img[^>]+src="([^"]+)"/);
  return m ? decode(m[1]) : null;
}

let cache: Promise<{ posts: Post[]; source: 'substack' | 'sample' }> | null = null;

export function getPosts() {
  cache ??= load().then(({ posts, source }) => {
    if (source !== 'substack' || !SHOW_POSTS_AFTER) return { posts, source };
    const cutoff = new Date(SHOW_POSTS_AFTER);
    const visible = posts.filter((p) => p.date > cutoff);
    console.log(`[substack] showing ${visible.length} of ${posts.length} posts (published after ${SHOW_POSTS_AFTER})`);
    return { posts: visible, source };
  });
  return cache;
}

// Copy of the feed kept in the repo, used when the live feed can't be fetched
// (Substack refuses requests from some cloud/CI networks).
const SNAPSHOT = 'data/feed.xml';

async function load(): Promise<{ posts: Post[]; source: 'substack' | 'sample' }> {
  const feedUrl = `${SUBSTACK_URL}/feed`;
  const errors: string[] = [];

  try {
    const res = await fetch(feedUrl, {
      headers: { 'User-Agent': 'celosia-site/1.0 (+https://github.com/mfgonz/encelosia)' },
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const posts = parseFeed(await res.text());
    if (!posts.length) throw new Error('feed had no items');
    console.log(`[substack] loaded ${posts.length} posts from ${feedUrl}`);
    return { posts, source: 'substack' };
  } catch (err) {
    errors.push(`${feedUrl}: ${(err as Error).message}`);
  }

  try {
    const fs = await import('node:fs');
    const posts = parseFeed(fs.readFileSync(SNAPSHOT, 'utf8'));
    if (!posts.length) throw new Error('snapshot had no items');
    console.warn(`[substack] live feed unavailable (${errors[0]}); loaded ${posts.length} posts from ${SNAPSHOT}`);
    return { posts, source: 'substack' };
  } catch (err) {
    errors.push(`${SNAPSHOT}: ${(err as Error).message}`);
  }

  if (process.env.REQUIRE_FEED === '1') {
    throw new Error(`[substack] no feed available — ${errors.join('; ')}`);
  }
  console.warn(`[substack] no feed available (${errors.join('; ')}); using sample posts`);
  return { posts: samplePosts, source: 'sample' };
}

export function parseFeed(xml: string): Post[] {
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_', cdataPropName: false as any });
  const doc = parser.parse(xml);
  const items = asArray(doc?.rss?.channel?.item);

  const posts = items.map((item: any): Post => {
    const url = text(item.link);
    const slug = (url.match(/\/p\/([^/?#]+)/)?.[1] ?? url.split('/').filter(Boolean).pop() ?? '').toLowerCase();
    const raw = text(item['content:encoded']);
    const html = cleanHtml(raw, url);
    const subtitle = decode(text(item.description));
    const enclosure = asArray(item.enclosure).find((e: any) => String(e['@_type'] ?? '').startsWith('image'));
    const cover = enclosure?.['@_url'] ?? firstImage(raw);
    return {
      slug,
      title: decode(text(item.title)).trim(),
      subtitle: subtitle.trim(),
      url,
      date: new Date(text(item.pubDate)),
      author: decode(text(item['dc:creator'])).trim(),
      cover: cover || null,
      categories: asArray(item.category).map((c) => text(c).toLowerCase()).filter(Boolean),
      html,
      excerpt: truncate(stripTags(subtitle) || stripTags(raw), 140),
    };
  });

  // Unique slugs, newest first
  const seen = new Set<string>();
  const unique = posts
    .filter((p) => p.slug && !seen.has(p.slug) && seen.add(p.slug))
    .sort((a, b) => +b.date - +a.date);
  return assignSeries(unique);
}

/**
 * Substack's feed has no tags, so recurring title prefixes ("Dominical: …",
 * "Ahora Mismo: …") become categories, and the prefix moves out of the title.
 * Everything else is filed under DEFAULT_CATEGORY.
 */
const DEFAULT_CATEGORY = 'ensayos';
function assignSeries(posts: Post[]): Post[] {
  const prefixOf = (t: string) => t.match(/^([^:]{2,24}):\s+\S/)?.[1].trim();
  const counts = new Map<string, number>();
  posts.forEach((p) => {
    const k = prefixOf(p.title)?.toLowerCase();
    if (k) counts.set(k, (counts.get(k) ?? 0) + 1);
  });
  return posts.map((p) => {
    if (p.categories.length) return p;
    const prefix = prefixOf(p.title);
    if (prefix && (counts.get(prefix.toLowerCase()) ?? 0) >= 2) {
      const rest = p.title.slice(prefix.length + 1).trim();
      return { ...p, categories: [prefix.toLowerCase()], title: rest.charAt(0).toLocaleUpperCase('es') + rest.slice(1) };
    }
    return { ...p, categories: [DEFAULT_CATEGORY] };
  });
}

export function substackImage(src: string | null, width: number): string | null {
  if (!src) return null;
  // Substack images can be resized through their CDN
  if (src.includes('substackcdn.com/image/fetch/')) {
    return src.replace(/\/image\/fetch\/[^/]*\/(?=https?)/, `/image/fetch/w_${width},c_limit,f_auto,q_auto:good,fl_progressive:steep/`);
  }
  if (/substack-post-media\.s3\.amazonaws\.com/.test(src)) {
    return `https://substackcdn.com/image/fetch/w_${width},c_limit,f_auto,q_auto:good,fl_progressive:steep/${encodeURIComponent(src)}`;
  }
  return src;
}

export const formatDate = (d: Date) =>
  d.toLocaleDateString('es-PA', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Panama' }).replace('.', '');
