import test from 'node:test';
import assert from 'node:assert/strict';
import { indexingEnabled, publishedSitemapCategories, publishedSitemapPosts } from '../src/lib/seo.mjs';

test('indexing requires an explicit production opt-in', () => {
  assert.equal(indexingEnabled({ NODE_ENV: 'development', SEO_INDEXING_ENABLED: 'true' }), false);
  assert.equal(indexingEnabled({ NODE_ENV: 'production' }), false);
  assert.equal(indexingEnabled({ NODE_ENV: 'production', SEO_INDEXING_ENABLED: 'true' }), true);
});
test('sitemap follows all pages and excludes noindex and reserved routes', async () => {
  const fetcher = async url => {
    const page = Number(url.searchParams.get('page'));
    return Response.json(page === 1 ? [{ id: 1, slug: 'first', status: 'publish', modified_gmt: '2026-01-01T00:00:00' }, { id: 2, slug: 'about-us', status: 'publish' }] : [{ id: 3, slug: 'hidden', status: 'publish', yoast_head_json: { robots: { index: 'noindex' } } }, { id: 4, slug: 'second', status: 'publish' }], { headers: { 'x-wp-totalpages': '2', 'x-wp-total': '4' } });
  };
  const result = await publishedSitemapPosts(fetcher);
  assert.deepEqual(result.map(item => item.url), ['https://jobshubhr.com/first/', 'https://jobshubhr.com/second/']);
  assert.equal(result[0].lastModified.toISOString(), '2026-01-01T00:00:00.000Z');
});
test('sitemap fails rather than returning incomplete data when a page is unavailable', async () => {
  await assert.rejects(publishedSitemapPosts(async url => Number(url.searchParams.get('page')) === 1 ? Response.json([{ id: 1, slug: 'one', status: 'publish' }], { headers: { 'x-wp-totalpages': '2', 'x-wp-total': '2' } }) : new Response('', { status: 503 })));
  await assert.rejects(publishedSitemapPosts(fetch, 'https://jobshubhr-test.local/wp-json/wp/v2'));
});
test('sitemap includes nested categories and filters explicit noindex', async () => {
  const rows = [{ id: 1, parent: 0, slug: 'recruitment', name: 'Recruitment', count: 2 }, { id: 2, parent: 1, slug: 'hr', name: 'HR', count: 1 }, { id: 3, parent: 0, slug: 'hidden', name: 'Hidden', count: 1, yoast_head_json: { robots: { index: 'noindex' } } }];
  const result = await publishedSitemapCategories(async () => Response.json(rows, { headers: { 'x-wp-totalpages': '1', 'x-wp-total': '3' } }));
  assert.deepEqual(result.map(c => c.url), ['https://jobshubhr.com/category/recruitment/', 'https://jobshubhr.com/category/recruitment/hr/']);
});
