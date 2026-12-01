import { validateComment } from './comments.mjs';

const reply = (body, status, headers = {}) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
const localBase = 'https://jobshubhr-test.local/wp-json/wp/v2';
const testSlug = 'local-comment-phase5b-test';

export function commentSubmissionEnabled(env = process.env) {
  return env.NODE_ENV === 'development' && env.COMMENTS_LOCAL_TEST === 'true' && env.WORDPRESS_API_BASE_URL?.replace(/\/$/, '') === localBase && env.COMMENTS_WORDPRESS_ORIGIN === 'https://jobshubhr-test.local' && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(env.COMMENTS_ALLOWED_ORIGIN || '') && !!env.COMMENTS_WP_USER && !!env.COMMENTS_WP_APP_PASSWORD;
}

export async function submitComment(request, env = process.env, fetcher = fetch) {
  if (!commentSubmissionEnabled(env)) return reply({ code: 'comments_unavailable' }, 503);
  if (request.headers.get('origin') !== env.COMMENTS_ALLOWED_ORIGIN) return reply({ code: 'forbidden' }, 403);
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || '')) return reply({ code: 'unsupported_media_type' }, 415);
  const key = request.headers.get('idempotency-key') || '';
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key)) return reply({ code: 'invalid_idempotency_key' }, 400);
  const length = Number(request.headers.get('content-length') || 0);
  if (!Number.isFinite(length) || length < 0 || length > 16384) return reply({ code: 'too_large' }, 413);
  let data;
  try {
    const reader = request.body?.getReader();
    if (!reader) return reply({ code: 'invalid_payload' }, 400);
    let size = 0; const chunks = [];
    while (true) { const { done, value } = await reader.read(); if (done) break; size += value.byteLength; if (size > 16384) { await reader.cancel(); return reply({ code: 'too_large' }, 413); } chunks.push(value); }
    data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch { return reply({ code: 'invalid_payload' }, 400); }
  if (!data || typeof data !== 'object' || Array.isArray(data) || Object.keys(data).some(k => !['slug', 'comment', 'name', 'email', 'website', 'honeypot'].includes(k)) || data.slug !== testSlug || (data.honeypot !== undefined && data.honeypot !== '') || (data.website !== undefined && typeof data.website !== 'string')) return reply({ code: 'invalid_payload' }, 422);
  const checked = validateComment({ comment: data.comment, name: data.name, email: data.email, website: data.website || '' });
  if (checked.error) return reply({ code: checked.error, ...(checked.fields ? { fields: checked.fields } : {}) }, 422);
  try {
    const url = new URL(`${localBase}/posts`);
    url.search = new URLSearchParams({ slug: testSlug, status: 'publish', _fields: 'id,slug,status,comment_status' });
    const postResponse = await fetcher(url, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (!postResponse.ok) return reply({ code: 'comments_unavailable' }, 503);
    const posts = await postResponse.json();
    if (!Array.isArray(posts)) return reply({ code: 'comments_unavailable' }, 503);
    if (posts.length !== 1 || posts[0].slug !== testSlug || posts[0].id !== 990000001 || posts[0].status !== 'publish' || posts[0].comment_status !== 'open') return reply({ code: 'post_unavailable' }, 422);
    const auth = `Basic ${Buffer.from(`${env.COMMENTS_WP_USER}:${env.COMMENTS_WP_APP_PASSWORD}`).toString('base64')}`;
    const response = await fetcher(`${env.COMMENTS_WORDPRESS_ORIGIN}/wp-json/jobshubhr/v1/comments`, { method: 'POST', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000), headers: { Authorization: auth, 'Content-Type': 'application/json', 'Idempotency-Key': key }, body: JSON.stringify({ post: posts[0].id, ...checked.value }) });
    const result = await response.json().catch(() => null);
    if ([200, 201].includes(response.status) && ['pending', 'received'].includes(result?.status)) return reply({ status: result.status }, response.status);
    if (response.status === 429) { const retry = response.headers.get('retry-after'); return reply({ code: 'rate_limited' }, 429, { 'Retry-After': /^\d{1,6}$/.test(retry || '') ? retry : '60' }); }
    if (response.status === 409) return reply({ code: 'idempotency_conflict' }, 409);
    if (response.status === 422) return reply({ code: 'comment_rejected' }, 422);
    return reply({ code: 'comments_unavailable' }, 503);
  } catch { return reply({ code: 'comments_unavailable' }, 503); }
}
