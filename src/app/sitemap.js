import { connection } from 'next/server';
import { indexingEnabled, publicPaths, publishedSitemapPosts, publishedSitemapCategories, PUBLIC_ORIGIN } from '@/lib/seo.mjs';

export default async function sitemap() {
  await connection();
  if (!indexingEnabled()) return [];
  const [posts, categories] = await Promise.all([publishedSitemapPosts(), publishedSitemapCategories()]);
  return [...publicPaths.map(path => ({ url: `${PUBLIC_ORIGIN}${path}` })), ...posts, ...categories];
}
