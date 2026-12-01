import test from 'node:test';
import assert from 'node:assert/strict';
import { getPublishedPosts } from '../src/lib/wordpress.js';

test('blog listing requests only card fields and retains embedded media and pagination', async () => {
  const original = globalThis.fetch; let calls = 0;
  globalThis.fetch = async url => { calls++; assert.equal(url.searchParams.get('_fields'), 'id,slug,title,_links,_embedded'); assert.equal(url.searchParams.get('_embed'), '1'); return Response.json([{ id: calls, slug: `post-${calls}`, title: { rendered: 'Post' }, _embedded: { 'wp:featuredmedia': [{ source_url: 'https://jobshubhr.com/wp-content/uploads/a.jpg' }] } }], { headers: { 'x-wp-totalpages': '2' } }); };
  try { const result = await getPublishedPosts(2); assert.equal(result.error, false); assert.equal(result.posts.length, 2); assert.equal(result.posts[0]._embedded['wp:featuredmedia'][0].source_url, 'https://jobshubhr.com/wp-content/uploads/a.jpg'); }
  finally { globalThis.fetch = original; }
});
