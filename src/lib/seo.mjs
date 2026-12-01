import { validArticleSlug } from './article-core.mjs';
import { allCategories, categoryPath } from './archives.mjs';
import { mediaUrl } from './media.mjs';

export const PUBLIC_ORIGIN = 'https://jobshubhr.com';
export const publicPaths = ['/', '/about-us/', '/services/', '/top-recruitment-agency-in-bangalore/', '/contact-us/'];
export function indexingEnabled(env = process.env) {
  return env.NODE_ENV === 'production' && env.SEO_INDEXING_ENABLED === 'true';
}

export async function publishedSitemapCategories(fetcher = fetch, base = process.env.WORDPRESS_API_BASE_URL || 'https://jobshubhr.com/wp-json/wp/v2') {
  const root = new URL(base);
  if (root.protocol !== 'https:' || root.username || root.password || root.search || root.hash || ['localhost', '127.0.0.1', 'jobshubhr-test.local'].includes(root.hostname)) throw new Error('Invalid sitemap content source');
  const categories = await allCategories(fetcher, root.href.replace(/\/$/, ''));
  const seen = new Set();
  return categories.filter(c => {
    if (c.yoast_head_json?.robots?.index === 'noindex') return false;
    const parentPath = categoryPath(c, categories);
    if (!parentPath) throw new Error('Invalid category hierarchy');
    return categories.some(candidate => { const path = categoryPath(candidate, categories); return path && candidate.count > 0 && path.length >= parentPath.length && parentPath.every((segment, i) => path[i] === segment); });
  }).map(category => {
    const path = categoryPath(category, categories); if (!path) throw new Error('Invalid category hierarchy');
    const url = `${PUBLIC_ORIGIN}/category/${path.map(encodeURIComponent).join('/')}/`;
    if (seen.has(url)) throw new Error('Duplicate category path'); seen.add(url);
    return { url };
  });
}

export async function publishedSitemapPosts(fetcher = fetch, base = process.env.WORDPRESS_API_BASE_URL || 'https://jobshubhr.com/wp-json/wp/v2') {
  const root = new URL(base);
  if (root.protocol !== 'https:' || root.username || root.password || root.search || root.hash || ['localhost', '127.0.0.1', 'jobshubhr-test.local'].includes(root.hostname)) throw new Error('Invalid sitemap content source');
  const records = []; const seen = new Set(); const ids = new Set(); let totalPages = 1; let totalPosts;
  for (let page = 1; page <= totalPages; page++) {
    const url = new URL(`${root.href.replace(/\/$/, '')}/posts`);
    url.search = new URLSearchParams({ status: 'publish', per_page: '100', page: String(page), _embed: 'wp:featuredmedia', _fields: 'id,slug,status,modified_gmt,yoast_head_json,_links,_embedded' });
    const response = await fetcher(url, { next: { revalidate: 300 }, signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error('WordPress sitemap source unavailable');
    const rows = await response.json();
    const pagesHeader = response.headers.get('x-wp-totalpages');
    const totalHeader = response.headers.get('x-wp-total');
    const pages = Number(pagesHeader), total = Number(totalHeader);
    if (!Array.isArray(rows) || pagesHeader === null || totalHeader === null || !Number.isSafeInteger(total) || total < 0 || !Number.isSafeInteger(pages) || pages < 0 || pages > 10000 || (page > 1 && (pages !== totalPages || total !== totalPosts))) throw new Error('Invalid WordPress sitemap response');
    totalPosts = total;
    totalPages = pages;
    for (const post of rows) {
      if (!post || post.status !== 'publish' || !Number.isSafeInteger(post.id) || typeof post.slug !== 'string') throw new Error('Invalid WordPress sitemap entry');
      if (ids.has(post.id)) throw new Error('Duplicate WordPress post');
      ids.add(post.id);
      let slug;
      try { slug = decodeURIComponent(post.slug); } catch { throw new Error('Invalid WordPress post slug'); }
      if (!validArticleSlug(slug) || slug === 'local-comment-phase5b-test' || post.yoast_head_json?.robots?.index === 'noindex') continue;
      const path = `/${encodeURIComponent(slug)}/`;
      if (seen.has(path)) throw new Error('Duplicate WordPress post path');
      seen.add(path);
      const modified = typeof post.modified_gmt === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(post.modified_gmt) ? new Date(`${post.modified_gmt}Z`) : null;
      const image = post._embedded?.['wp:featuredmedia']?.[0]?.source_url;
      let images;
      try { const imageUrl = new URL(image); if (imageUrl.protocol === 'https:' && ['jobshubhr.com', 'www.jobshubhr.com'].includes(imageUrl.hostname) && imageUrl.pathname.startsWith('/wp-content/uploads/')) images = [mediaUrl(imageUrl.href)]; } catch { /* Featured image is optional. */ }
      records.push({ url: `${PUBLIC_ORIGIN}${path}`, ...(modified && Number.isFinite(modified.getTime()) ? { lastModified: modified } : {}), ...(images ? { images } : {}) });
    }
  }
  if (ids.size !== totalPosts) throw new Error('Incomplete WordPress sitemap response');
  return records;
}
