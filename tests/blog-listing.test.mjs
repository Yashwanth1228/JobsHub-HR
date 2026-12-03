import test from 'node:test';
import assert from 'node:assert/strict';
import { getPublishedPosts, wordpressImage } from '../src/lib/wordpress.js';
import { cardMediaUrl } from '../src/lib/media.mjs';

test('blog listing requests only card fields and retains embedded media and pagination', async () => {
  const original = globalThis.fetch; let calls = 0;
  globalThis.fetch = async url => { calls++; assert.equal(url.searchParams.get('_fields'), 'id,slug,title,_links,_embedded'); assert.equal(url.searchParams.get('_embed'), '1'); return Response.json([{ id: calls, slug: `post-${calls}`, title: { rendered: 'Post' }, _embedded: { 'wp:featuredmedia': [{ source_url: 'https://jobshubhr.com/wp-content/uploads/a.jpg' }] } }], { headers: { 'x-wp-totalpages': '2' } }); };
  try { const result = await getPublishedPosts(2); assert.equal(result.error, false); assert.equal(result.posts.length, 2); assert.equal(result.posts[0]._embedded['wp:featuredmedia'][0].source_url, 'https://jobshubhr.com/wp-content/uploads/a.jpg'); }
  finally { globalThis.fetch = original; }
});

test('card images allow only the selected LocalWP uploads in development and retain live media behavior', () => {
  const local = 'https://jobshubhr-test.local/wp-content/uploads/2026/12/image.png';
  const env = { NODE_ENV: 'development', WORDPRESS_API_BASE_URL: 'https://jobshubhr-test.local/wp-json/wp/v2' };
  assert.equal(cardMediaUrl(local, env), local);
  assert.equal(cardMediaUrl(local, { ...env, NODE_ENV: 'production' }), null);
  assert.equal(cardMediaUrl(local, { ...env, WORDPRESS_API_BASE_URL: 'https://jobshubhr.com/wp-json/wp/v2' }), null);
  for (const url of ['http://jobshubhr-test.local/wp-content/uploads/a.png', 'https://jobshubhr-test.local/wp-admin/a.png', 'https://jobshubhr-test.local.evil.example/wp-content/uploads/a.png', 'https://user@jobshubhr-test.local/wp-content/uploads/a.png', 'https://jobshubhr-test.local:444/wp-content/uploads/a.png', 'javascript:alert(1)']) assert.equal(cardMediaUrl(url, env), null);
  assert.equal(cardMediaUrl('https://jobshubhr.com/wp-content/uploads/a.jpg', { WORDPRESS_MEDIA_ORIGIN: 'https://cms.jobshubhr.com' }), 'https://cms.jobshubhr.com/wp-content/uploads/a.jpg');
  assert.equal(wordpressImage({}), null);
});
