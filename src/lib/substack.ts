import { XMLParser } from 'fast-xml-parser';
import { SUBSTACK_URL } from '../config';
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
  s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

const decode = (s: string) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

const truncate = (s: string, n: number) =>
  s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n)).replace(/[,.;:]$/, '') + '…';

const text = (v: unknown): string => {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'object' && '#text' in (v as any)) return String((v as any)['#text']);
  return String(v);
};

const asArray = <T>(v: T | T[] | undefined): T[] => (v == null ? [] : Array.isArray(v) ? v : [v]);

/** Removes Substack's subscribe/share widgets that don't make sense off-platform. */
function cleanHtml(html: string): string {
  return html
    .replace(/<div class="subscription-widget-wrap[\s\S]*?<\/form>\s*<\/div>\s*<\/div>\s*<\/div>/g, '')
    .replace(/<p class="button-wrapper"[\s\S]*?<\/p>/g, '')
    .replace(/<div class="captioned-button-wrap"[\s\S]*?<\/div>\s*<\/div>/g, '')
    .replace(/<a([^>]*?)href="(https?:\/\/[^"]+)"/g, '<a$1href="$2" rel="noopener"');
}

function firstImage(html: string): string | null {
  const m = html.match(/<img[^>]+src="([^"]+)"/);
  return m ? decode(m[1]) : null;
}

let cache: Promise<{ posts: Post[]; source: 'substack' | 'sample' }> | null = null;

export function getPosts() {
  cache ??= load();
  return cache;
}

async function load(): Promise<{ posts: Post[]; source: 'substack' | 'sample' }> {
  const feedUrl = `${SUBSTACK_URL}/feed`;
  try {
    const res = await fetch(feedUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; static-site-builder)' },
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const posts = parseFeed(xml);
    if (!posts.length) throw new Error('feed had no items');
    console.log(`[substack] loaded ${posts.length} posts from ${feedUrl}`);
    return { posts, source: 'substack' };
  } catch (err) {
    if (process.env.REQUIRE_FEED === '1') {
      throw new Error(`[substack] could not load ${feedUrl}: ${(err as Error).message}`);
    }
    console.warn(`[substack] could not load ${feedUrl} (${(err as Error).message}); using sample posts`);
    return { posts: samplePosts, source: 'sample' };
  }
}

export function parseFeed(xml: string): Post[] {
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_', cdataPropName: false as any });
  const doc = parser.parse(xml);
  const items = asArray(doc?.rss?.channel?.item);

  const posts = items.map((item: any): Post => {
    const url = text(item.link);
    const slug = (url.match(/\/p\/([^/?#]+)/)?.[1] ?? url.split('/').filter(Boolean).pop() ?? '').toLowerCase();
    const raw = text(item['content:encoded']);
    const html = cleanHtml(raw);
    const subtitle = decode(text(item.description));
    const enclosure = asArray(item.enclosure).find((e: any) => String(e['@_type'] ?? '').startsWith('image'));
    const cover = enclosure?.['@_url'] ?? firstImage(raw);
    return {
      slug,
      title: decode(text(item.title)),
      subtitle,
      url,
      date: new Date(text(item.pubDate)),
      author: decode(text(item['dc:creator'])),
      cover: cover || null,
      categories: asArray(item.category).map((c) => text(c).toLowerCase()).filter(Boolean),
      html,
      excerpt: truncate(subtitle || stripTags(raw), 140),
    };
  });

  // Unique slugs, newest first
  const seen = new Set<string>();
  return posts
    .filter((p) => p.slug && !seen.has(p.slug) && seen.add(p.slug))
    .sort((a, b) => +b.date - +a.date);
}

export function substackImage(src: string | null, width: number): string | null {
  if (!src) return null;
  // Substack images can be resized through their CDN
  if (src.includes('substackcdn.com/image/fetch/')) {
    return src.replace(/\/image\/fetch\/[^/]*\//, `/image/fetch/w_${width},c_limit,f_auto,q_auto:good,fl_progressive:steep/`);
  }
  if (/substack-post-media\.s3\.amazonaws\.com/.test(src)) {
    return `https://substackcdn.com/image/fetch/w_${width},c_limit,f_auto,q_auto:good,fl_progressive:steep/${encodeURIComponent(src)}`;
  }
  return src;
}

export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
