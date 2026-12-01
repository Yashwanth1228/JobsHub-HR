import Footer from '@/components/layout/Footer';
import ArchivePage from '@/components/blog/ArchivePage';
import { archivePosts } from '@/lib/archives.mjs';
import { notFound } from 'next/navigation';

export const instant = false;

export const metadata = { title: 'Archives | JobsHub HR', alternates: { canonical: 'https://jobshubhr.com/home-page/' }, robots: { index: false, follow: true } };
export default async function HomeArchive({ searchParams }) {
  const params = await searchParams; const result = await archivePosts(Number(params?.page || 1));
  if (result.kind === 'not-found') notFound();
  return <><main><ArchivePage heading="Archives" path="/home-page/" result={result} /></main><Footer /></>;
}
