import test from 'node:test';
import assert from 'node:assert/strict';
import { wordpressApiBase } from '../src/lib/wordpress-origin.mjs';
import config from '../next.config.mjs';

test('production rejects local CMS overrides without altering development testing', () => {
  assert.throws(() => wordpressApiBase('https://jobshubhr-test.local/wp-json/wp/v2', { NODE_ENV: 'production' }));
  assert.throws(() => wordpressApiBase('https://192.168.1.2/wp-json/wp/v2', { NODE_ENV: 'production' }));
  assert.throws(() => wordpressApiBase('https://user:secret@example.com/wp-json', { NODE_ENV: 'production' }));
  assert.equal(wordpressApiBase('https://jobshubhr-test.local/wp-json/wp/v2', { NODE_ENV: 'development' }), 'https://jobshubhr-test.local/wp-json/wp/v2');
});
test('security headers preserve staging noindex and do not enable HSTS by default', async () => {
  const saved = { ...process.env };
  try {
    Object.assign(process.env, { NODE_ENV: 'production', SEO_INDEXING_ENABLED: 'false', SECURITY_HSTS_ENABLED: 'false' });
    const headers = (await config.headers())[0].headers;
    for (const key of ['X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy', 'X-Frame-Options', 'Content-Security-Policy-Report-Only', 'X-Robots-Tag']) assert.ok(headers.some(h => h.key === key));
    assert.equal(headers.some(h => h.key === 'Strict-Transport-Security'), false);
  } finally { process.env = saved; }
});
