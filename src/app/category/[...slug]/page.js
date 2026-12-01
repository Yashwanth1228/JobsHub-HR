import { notFound } from 'next/navigation';
import Footer from '@/components/layout/Footer';
import ArchivePage from '@/components/blog/ArchivePage';
import { archivePosts, resolveCategory } from '@/lib/archives.mjs';
import { wordpressTitle } from '@/lib/wordpress';

export const instant = false;

async function categoryFor(slug) { const result = await resolveCategory(slug); if (result.kind === 'not-found') notFound(); if (result.kind === 'unavailable') throw new Error('Category temporarily unavailable'); return result; }
export async function generateMetadata({ params }) {
  const { slug } = await params; const { category } = await categoryFor(slug); const canonical = `https://jobshubhr.com/category/${slug.map(encodeURIComponent).join('/')}/`;
  const seo = category.yoast_head_json || {}; const title = seo.title || `Category: ${wordpressTitle(category.name)}`; const description = seo.description || undefined;
  return { title, description, alternates: { canonical }, robots: { index: seo.robots?.index !== 'noindex', follow: seo.robots?.follow !== 'nofollow' }, openGraph: { title: seo.og_title || title, description: seo.og_description || description, url: canonical } };
}
export default async function CategoryArchive({ params, searchParams }) {
  const { slug } = await params; const { category, ids } = await categoryFor(slug); const query = await searchParams;
  const result = await archivePosts(Number(query?.page || 1), ids); if (result.kind === 'not-found') notFound();
  return <><main><ArchivePage heading={`Category: ${wordpressTitle(category.name)}`} description={category.description ? wordpressTitle(category.description) : ''} result={result} path={`/category/${slug.map(encodeURIComponent).join('/')}/`} /></main><Footer /></>;
}
