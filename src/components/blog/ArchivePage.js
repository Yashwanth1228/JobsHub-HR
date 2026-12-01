import Image from 'next/image';
import Link from 'next/link';
import { wordpressImage, wordpressTitle } from '@/lib/wordpress';
import './BlogPage.css';

export default function ArchivePage({ heading, description, result, path }) {
  return <section className="blog-wrap blog-listing"><h1>{heading}</h1>{description && <p>{description}</p>}
    {result.kind === 'unavailable' ? <p role="status">Blog posts are temporarily unavailable.</p> : result.posts.length === 0 ? <p>No published posts are available.</p> : <div className="blog-grid">{result.posts.map(post => { const title = wordpressTitle(post.title?.rendered); const image = wordpressImage(post); const href = `/${post.slug}/`; return <article className="blog-card" key={post.id}><Link href={href} className="blog-card-image" aria-label={title}>{image ? <Image src={image} alt="" width={600} height={400} sizes="(max-width: 767px) 100vw, (max-width: 1024px) 50vw, 33vw" unoptimized /> : <span className="blog-image-missing">Featured image unavailable</span>}</Link><h2><Link href={href}>{title}</Link></h2><Link className="blog-read-more" href={href}>Read More »</Link></article>; })}</div>}
    {result.kind === 'found' && result.totalPages > 1 && <nav className="blog-more" aria-label="Archive pages">{result.page > 1 && <Link href={`${path}?page=${result.page - 1}`}>Previous</Link>} <span>Page {result.page} of {result.totalPages}</span> {result.page < result.totalPages && <Link href={`${path}?page=${result.page + 1}`}>Next</Link>}</nav>}
  </section>;
}
