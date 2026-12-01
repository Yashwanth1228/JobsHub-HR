import sanitizeHtml from 'sanitize-html';

export function sanitizeComment(html) {
  return sanitizeHtml(typeof html === 'string' ? html : '', { allowedTags: ['p', 'br', 'strong', 'b', 'em', 'i', 'blockquote', 'ul', 'ol', 'li', 'a'], allowedAttributes: { a: ['href', 'title', 'rel'] }, allowedSchemes: ['http', 'https', 'mailto'], allowProtocolRelative: false, transformTags: { a: (tag, attrs) => ({ tagName: tag, attribs: { ...attrs, rel: 'nofollow ugc noopener noreferrer' } }) }, nonTextTags: ['script', 'style', 'iframe', 'object', 'form'] });
}

export async function getComments(postId, page = 1, fetcher = fetch, base = process.env.WORDPRESS_API_BASE_URL || 'https://jobshubhr.com/wp-json/wp/v2') {
  if (!Number.isSafeInteger(postId) || postId < 1 || !Number.isSafeInteger(page) || page < 1 || page > 10000) return { kind: 'unavailable' };
  try {
    const root = new URL(base);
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

export function validateComment(data) {
  const errors = {};
  if (!data || typeof data !== 'object' || Array.isArray(data) || Object.keys(data).some(k => !['comment', 'name', 'email', 'website'].includes(k)) || Object.values(data).some(v => typeof v !== 'string')) return { error: 'invalid_payload' };
  if (!data.comment?.trim() || data.comment.length > 5000) errors.comment = 'Enter a comment of up to 5,000 characters.';
  if (!data.name?.trim() || data.name.length > 120 || /[\r\n]/.test(data.name)) errors.name = 'Enter your name.';
  if (!data.email || data.email.length > 254 || /[\r\n]/.test(data.email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'Enter a valid email address.';
  if (data.website) { try { const u = new URL(data.website); if (data.website.length > 2048 || /[\r\n]/.test(data.website) || !['http:', 'https:'].includes(u.protocol) || u.username || u.password) throw new Error(); } catch { errors.website = 'Enter a valid website URL.'; } }
  return Object.keys(errors).length ? { error: 'validation_error', fields: errors } : { value: data };
}
