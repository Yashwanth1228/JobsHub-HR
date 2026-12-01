import test from 'node:test';
import assert from 'node:assert/strict';
import { getComments, sanitizeComment, validateComment } from '../src/lib/comments.mjs';
import { submitComment } from '../src/lib/comment-submit.mjs';

test('only approved comments for the requested post are exposed', async () => {
  const data = [{ id: 1, post: 9, parent: 0, status: 'approved', author_name: 'Reader', author_email: 'private@example.com', author_ip: '127.0.0.1', date: '2026-01-01', content: { rendered: '<p>Hello<script>bad()</script></p>' } }, { id: 2, post: 9, parent: 1, status: 'hold', author_name: 'Pending', content: { rendered: 'Hidden' } }];
  const result = await getComments(9, 1, async () => new Response(JSON.stringify(data), { headers: { 'x-wp-totalpages': '1' } }));
  assert.equal(result.comments.length, 1); assert.equal(result.comments[0].content, '<p>Hello</p>'); assert.equal('author_email' in result.comments[0], false);
});
test('comment sanitizer rejects scripts and unsafe URLs', () => {
  const value = sanitizeComment('<p onclick="x()">ok<a href="javascript:alert(1)">link</a><script>x()</script></p>');
  assert.doesNotMatch(value, /onclick|javascript|script/);
});
test('comment fetch failure remains unavailable', async () => {
  assert.equal((await getComments(9, 1, async () => { throw new Error(); })).kind, 'unavailable');
  assert.equal((await getComments(0)).kind, 'unavailable');
});
test('public approved endpoint may omit status while explicit pending stays hidden', async () => {
  const data = [{ id: 1, post: 9, parent: 0, author_name: 'Reader', content: { rendered: 'Public' } }, { id: 2, post: 9, parent: 0, status: 'spam', author_name: 'Spam', content: { rendered: 'Hidden' } }];
  const result = await getComments(9, 1, async () => new Response(JSON.stringify(data), { headers: { 'x-wp-totalpages': '1' } }));
  assert.equal(result.comments.length, 1);
});
test('proposed form validation rejects malformed data', () => {
  assert.ok(validateComment({ comment: '', name: '', email: 'bad', website: 'javascript:alert(1)' }).fields.email);
  assert.equal(validateComment({ comment: 'Test', name: 'Reader', email: 'reader@example.com', website: '' }).value.name, 'Reader');
  assert.equal(validateComment({ comment: 'Test', name: 'Reader', email: 'reader@example.com', extra: 'x' }).error, 'invalid_payload');
});
test('comment validation rejects header injection and oversized or credentialed website URLs', () => {
  const input = { comment: 'Test', name: 'Reader', email: 'reader@example.com', website: '' };
  assert.ok(validateComment({ ...input, email: 'reader@example.com\r\nBcc:other@example.com' }).fields.email);
  assert.ok(validateComment({ ...input, website: 'https://user:secret@example.com/' }).fields.website);
  assert.ok(validateComment({ ...input, website: `https://example.com/${'a'.repeat(2049)}` }).fields.website);
});
test('comment submission endpoint is disabled', async () => {
  const response = await submitComment(null, {});
  assert.equal(response.status, 503);
  assert.equal((await response.json()).code, 'comments_unavailable');
});
test('local submission validates and forwards only the verified synthetic post', async () => {
  const env = { NODE_ENV: 'development', COMMENTS_LOCAL_TEST: 'true', WORDPRESS_API_BASE_URL: 'https://jobshubhr-test.local/wp-json/wp/v2', COMMENTS_WORDPRESS_ORIGIN: 'https://jobshubhr-test.local', COMMENTS_ALLOWED_ORIGIN: 'http://127.0.0.1:3114', COMMENTS_WP_USER: 'test', COMMENTS_WP_APP_PASSWORD: 'test' };
  const data = { slug: 'local-comment-phase5b-test', comment: 'Hello', name: 'Test', email: 'test@example.com', website: '' };
  const request = body => new Request('http://127.0.0.1:3114/api/comments', { method: 'POST', headers: { origin: env.COMMENTS_ALLOWED_ORIGIN, 'content-type': 'application/json', 'idempotency-key': 'ac9fc63a-67db-4dec-a008-7b3c94632f50' }, body: JSON.stringify(body) });
  let calls = 0;
  const mock = async (url, options) => { calls++; if (calls === 1) return Response.json([{ id: 990000001, slug: data.slug, status: 'publish', comment_status: 'open' }]); assert.equal(JSON.parse(options.body).post, 990000001); return Response.json({ status: 'pending' }, { status: 201 }); };
  assert.equal((await submitComment(request(data), env, mock)).status, 201);
  assert.equal((await submitComment(request({ ...data, slug: 'production-post' }), env, mock)).status, 422);
  assert.equal((await submitComment(request(data), { ...env, NODE_ENV: 'production' }, mock)).status, 503);
});
test('local submission handles upstream rate limits, authorization failures and closed posts', async () => {
  const env = { NODE_ENV: 'development', COMMENTS_LOCAL_TEST: 'true', WORDPRESS_API_BASE_URL: 'https://jobshubhr-test.local/wp-json/wp/v2', COMMENTS_WORDPRESS_ORIGIN: 'https://jobshubhr-test.local', COMMENTS_ALLOWED_ORIGIN: 'http://127.0.0.1:3114', COMMENTS_WP_USER: 'test', COMMENTS_WP_APP_PASSWORD: 'test' };
  const payload = { slug: 'local-comment-phase5b-test', comment: 'Hello', name: 'Test', email: 'test@example.com', website: '' };
  const request = () => new Request('http://127.0.0.1:3114/api/comments', { method: 'POST', headers: { origin: env.COMMENTS_ALLOWED_ORIGIN, 'content-type': 'application/json', 'idempotency-key': 'ac9fc63a-67db-4dec-a008-7b3c94632f50' }, body: JSON.stringify(payload) });
  const post = open => Response.json([{ id: 990000001, slug: payload.slug, status: 'publish', comment_status: open ? 'open' : 'closed' }]);
  assert.equal((await submitComment(request(), env, async () => post(false))).status, 422);
  assert.equal((await submitComment(request(), env, async () => { throw new Error('timeout'); })).status, 503);
  for (const status of [401, 429]) {
    let calls = 0;
    const response = await submitComment(request(), env, async () => ++calls === 1 ? post(true) : Response.json({}, { status, headers: { 'Retry-After': '42' } }));
    assert.equal(response.status, status === 401 ? 503 : 429);
    if (status === 429) assert.equal(response.headers.get('Retry-After'), '42');
  }
});
