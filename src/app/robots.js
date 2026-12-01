import { connection } from 'next/server';
import { indexingEnabled, PUBLIC_ORIGIN } from '@/lib/seo.mjs';

export default async function robots() {
  await connection();
  return indexingEnabled() ? { rules: { userAgent: '*', allow: '/', disallow: ['/api/'] }, sitemap: `${PUBLIC_ORIGIN}/sitemap.xml` } : { rules: { userAgent: '*', disallow: '/' } };
}
