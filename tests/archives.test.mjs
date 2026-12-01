import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveCategory, archivePosts, categoryPath } from '../src/lib/archives.mjs';
import { mediaUrl } from '../src/lib/media.mjs';

const rows = [{ id: 1, parent: 0, slug: 'recruitment', name: 'Recruitment' }, { id: 2, parent: 1, slug: 'hr', name: 'HR' }, { id: 3, parent: 2, slug: 'staff', name: 'Staff' }, { id: 4, parent: 0, slug: 'hr', name: 'Other HR' }];
const categories = async () => Response.json(rows, { headers: { 'x-wp-totalpages': '1', 'x-wp-total': '4' } });
test('category paths require the full parent chain and include descendants', async () => {
  const found = await resolveCategory(['recruitment', 'hr'], categories);
  assert.equal(found.kind, 'found'); assert.equal(found.category.id, 2); assert.deepEqual(found.ids, [2, 3]);
  assert.equal((await resolveCategory(['bad', 'hr'], categories)).kind, 'not-found');
  assert.equal((await resolveCategory(['hr'], categories)).category.id, 4);
  assert.equal(categoryPath({ id: 9, parent: 9, slug: 'loop' }, [{ id: 9, parent: 9, slug: 'loop' }]), null);
});
test('category lookup distinguishes upstream failure', async () => {
  assert.equal((await resolveCategory(['recruitment'], async () => new Response('', { status: 503 }))).kind, 'unavailable');
});
test('archive uses category IDs and the requested page', async () => {
  const result = await archivePosts(2, [2, 3], async url => { assert.equal(url.searchParams.get('categories'), '2,3'); assert.equal(url.searchParams.get('page'), '2'); assert.equal(url.searchParams.get('_fields'), 'id,slug,title,_links,_embedded'); assert.equal(url.searchParams.get('_embed'), '1'); return Response.json([], { headers: { 'x-wp-totalpages': '2' } }); });
  assert.equal(result.kind, 'found'); assert.equal(result.totalPages, 2);
  assert.equal((await archivePosts(1, [], async () => { throw new Error(); })).kind, 'unavailable');
});
test('archive rejects Elementor-prefixed non-JSON responses as unavailable', async () => {
  const result = await archivePosts(1, [2], async () => new Response('<style id="elementor-post-1">x</style>[]', { status: 200, headers: { 'content-type': 'application/json', 'x-wp-totalpages': '1' } }));
  assert.equal(result.kind, 'unavailable');
});
test('media rewrite is constrained to the verified uploads path and approved CMS origin', () => {
  assert.equal(mediaUrl('https://jobshubhr.com/wp-content/uploads/a.jpg', 'https://cms.jobshubhr.com'), 'https://cms.jobshubhr.com/wp-content/uploads/a.jpg');
  for (const url of ['https://other.example/wp-content/uploads/a.jpg', 'https://jobshubhr.com/wp-admin/a.jpg']) assert.equal(mediaUrl(url, 'https://cms.jobshubhr.com'), url);
  assert.equal(mediaUrl('https://jobshubhr.com/wp-content/uploads/a.jpg', 'https://evil.example'), 'https://jobshubhr.com/wp-content/uploads/a.jpg');
});
