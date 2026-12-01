import { wordpressApiBase } from './wordpress-origin.mjs';
const base = () => process.env.WORDPRESS_API_BASE_URL || 'https://jobshubhr.com/wp-json/wp/v2';

export async function allCategories(fetcher = fetch, root = base()) {
  root = wordpressApiBase(root);
  const categories = []; let pages = 1; let total;
  for (let page = 1; page <= pages; page++) {
    const url = new URL(`${root}/categories`);
    url.search = new URLSearchParams({ per_page: '100', page: String(page), hide_empty: 'false' });
    const res = await fetcher(url, { next: { revalidate: 300 }, signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error('Categories unavailable');
    const rows = await res.json(), p = res.headers.get('x-wp-totalpages'), t = res.headers.get('x-wp-total');
    if (!Array.isArray(rows) || p === null || t === null || !/^\d+$/.test(p) || !/^\d+$/.test(t) || Number(p) > 100 || (page > 1 && (Number(p) !== pages || Number(t) !== total))) throw new Error('Invalid categories');
    pages = Number(p); total = Number(t);
    for (const c of rows) { if (!Number.isSafeInteger(c.id) || !Number.isSafeInteger(c.parent) || typeof c.slug !== 'string' || typeof c.name !== 'string') throw new Error('Invalid category'); categories.push(c); }
  }
  if (categories.length !== total || new Set(categories.map(c => c.id)).size !== total) throw new Error('Incomplete categories');
  return categories;
}
export function categoryPath(category, categories) {
  const path = []; const seen = new Set(); let current = category;
  while (current) {
    if (seen.has(current.id) || path.length >= 20) return null;
    seen.add(current.id); path.unshift(current.slug);
    if (!current.parent) break;
    current = categories.find(c => c.id === current.parent);
    if (!current) return null;
  }
  return path;
}
export async function resolveCategory(slugs, fetcher = fetch, root = base()) {
  if (!Array.isArray(slugs) || !slugs.length || slugs.length > 20 || slugs.some(s => !s || /[\\/?#\x00-\x20]/.test(s))) return { kind: 'not-found' };
  try {
    const categories = await allCategories(fetcher, root);
    const matches = categories.filter(c => { const path = categoryPath(c, categories); return path && path.length === slugs.length && path.every((v, i) => v === slugs[i]); });
    if (matches.length !== 1) return { kind: 'not-found' };
    const category = matches[0];
    const descendants = categories.filter(c => { const path = categoryPath(c, categories); return path && path.length >= slugs.length && slugs.every((s, i) => path[i] === s); });
    return { kind: 'found', category, ids: descendants.map(c => c.id) };
  } catch { return { kind: 'unavailable' }; }
}
export async function archivePosts(page = 1, ids = [], fetcher = fetch, root = base()) {
  if (!Number.isSafeInteger(page) || page < 1 || page > 10000) return { kind: 'not-found' };
  try {
    root = wordpressApiBase(root);
    const url = new URL(`${root}/posts`);
    // Elementor can emit CSS before the JSON when WordPress renders post content.
    // Archive cards need only these fields; retaining _links enables embedded media.
    url.search = new URLSearchParams({ _embed: '1', _fields: 'id,slug,title,_links,_embedded', status: 'publish', orderby: 'date', order: 'desc', per_page: '21', page: String(page), ...(ids.length ? { categories: ids.join(',') } : {}) });
    const res = await fetcher(url, { next: { revalidate: 300 }, signal: AbortSignal.timeout(10000) });
    if (res.status === 400 && page > 1) { const error = await res.json(); if (error.code === 'rest_post_invalid_page_number') return { kind: 'not-found' }; return { kind: 'unavailable' }; }
    if (!res.ok) throw new Error();
    const posts = await res.json(); const raw = res.headers.get('x-wp-totalpages');
    if (!Array.isArray(posts) || raw === null || !/^\d+$/.test(raw)) throw new Error();
    return { kind: 'found', posts, page, totalPages: Number(raw) };
  } catch { return { kind: 'unavailable' }; }
}
