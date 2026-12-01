import sanitizeHtml from 'sanitize-html';
import { wordpressApiBase } from './wordpress-origin.mjs';
export { validateComment } from './comment-validation.mjs';

export function sanitizeComment(html) {
  return sanitizeHtml(typeof html === 'string' ? html : '', { allowedTags: ['p', 'br', 'strong', 'b', 'em', 'i', 'blockquote', 'ul', 'ol', 'li', 'a'], allowedAttributes: { a: ['href', 'title', 'rel'] }, allowedSchemes: ['http', 'https', 'mailto'], allowProtocolRelative: false, transformTags: { a: (tag, attrs) => ({ tagName: tag, attribs: { ...attrs, rel: 'nofollow ugc noopener noreferrer' } }) }, nonTextTags: ['script', 'style', 'iframe', 'object', 'form'] });
}

export async function getComments(postId, page = 1, fetcher = fetch, base = process.env.WORDPRESS_API_BASE_URL || 'https://jobshubhr.com/wp-json/wp/v2') {
  if (!Number.isSafeInteger(postId) || postId < 1 || !Number.isSafeInteger(page) || page < 1 || page > 10000) return { kind: 'unavailable' };
  try {
    const root = new URL(wordpressApiBase(base));
    if (root.protocol !== 'https:' || root.username || root.password || root.search || root.hash) throw new Error();
    const url = new URL(`${root.href.replace(/\/$/, '')}/comments`);
    url.search = new URLSearchParams({ post: String(postId), page: String(page), per_page: '20', order: 'asc', orderby: 'date', _fields: 'id,post,parent,status,author_name,date,content' }).toString();
    const response = await fetcher(url, { next: { revalidate: 300 }, signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error();
    const rows = await response.json();
    if (!Array.isArray(rows)) throw new Error();
    const totalPages = Number(response.headers.get('x-wp-totalpages'));
    if (!Number.isSafeInteger(totalPages) || totalPages < 0) throw new Error();
    // This unauthenticated endpoint defaults to approved comments; reject explicit non-approved statuses.
    const comments = rows.filter(row => row && row.post === postId && (row.status === undefined || ['approved', 'approve'].includes(row.status)) && Number.isSafeInteger(row.id) && row.id > 0 && Number.isSafeInteger(row.parent) && row.parent >= 0 && typeof row.author_name === 'string' && typeof row.content?.rendered === 'string').map(row => ({ id: row.id, parent: row.parent, author: row.author_name, date: typeof row.date === 'string' ? row.date : '', content: sanitizeComment(row.content.rendered) }));
    return { kind: 'available', comments, page, totalPages };
  } catch { return { kind: 'unavailable' }; }
}

