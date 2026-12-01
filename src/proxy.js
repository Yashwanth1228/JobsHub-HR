import { NextResponse } from "next/server";
import { lookupArticle, validArticleSlug } from "@/lib/article-core.mjs";
import { archivePosts, resolveCategory } from '@/lib/archives.mjs';

// A missing post must be identified before React begins streaming the response.
export async function proxy(request) {
  const path = request.nextUrl.pathname;
  if (['/sitemap_index.xml', '/post-sitemap.xml', '/page-sitemap.xml', '/category-sitemap.xml'].includes(path) && ['GET', 'HEAD'].includes(request.method)) { const url = request.nextUrl.clone(); url.pathname = '/sitemap.xml'; return NextResponse.redirect(url, 308); }
  if (path.startsWith('/api/') || path === '/api' || path.startsWith('/_next/') || /\.[a-z0-9]+$/i.test(path)) return NextResponse.next();
  if (['GET', 'HEAD'].includes(request.method) && path !== '/' && !path.endsWith('/')) { const url = new URL(request.url); url.pathname = `${path}/`; return new Response(null, { status: 308, headers: { Location: url.toString() } }); }
  if (path === '/home-page/') {
    const posts = await archivePosts(Number(request.nextUrl.searchParams.get('page') || 1));
    if (posts.kind === 'not-found') return new NextResponse('Page not found', { status: 404, headers: { 'X-Robots-Tag': 'noindex' } });
    if (posts.kind === 'unavailable') return new NextResponse('Archive temporarily unavailable', { status: 503, headers: { 'Retry-After': '60', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' } });
    return NextResponse.next();
  }
  if (path.startsWith('/category/')) {
    let parts; try { parts = path.slice('/category/'.length).replace(/\/$/, '').split('/').map(decodeURIComponent); } catch { return new NextResponse('Not found', { status: 404 }); }
    const category = await resolveCategory(parts);
    if (category.kind === 'not-found') return new NextResponse('Page not found', { status: 404, headers: { 'X-Robots-Tag': 'noindex' } });
    if (category.kind === 'unavailable') return new NextResponse('Category temporarily unavailable', { status: 503, headers: { 'Retry-After': '60', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' } });
    const posts = await archivePosts(Number(request.nextUrl.searchParams.get('page') || 1), category.ids);
    if (posts.kind === 'not-found') return new NextResponse('Page not found', { status: 404, headers: { 'X-Robots-Tag': 'noindex' } });
    if (posts.kind === 'unavailable') return new NextResponse('Category temporarily unavailable', { status: 503, headers: { 'Retry-After': '60', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' } });
    return NextResponse.next();
  }
  let slug;
  try { slug = decodeURIComponent(request.nextUrl.pathname.slice(1).replace(/\/$/, "")); }
  catch { return NextResponse.next(); }
  if (!validArticleSlug(slug) || ["favicon.ico", "robots.txt", "sitemap.xml", "manifest.webmanifest"].includes(slug)) return NextResponse.next();
  const result = await lookupArticle(slug);
  if (result.kind === "found") return NextResponse.next();
  if (result.kind === "unavailable") return new NextResponse("<!doctype html><html lang=\"en\"><head><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><meta name=\"robots\" content=\"noindex\"><title>Article temporarily unavailable</title></head><body><main><h1>Article temporarily unavailable</h1><p>Please try again shortly.</p><a href=\"\">Try again</a></main></body></html>", { status: 503, headers: { "content-type": "text/html; charset=utf-8", "retry-after": "60", "cache-control": "no-store" } });
  return new NextResponse("<!doctype html><html lang=\"en\"><head><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><meta name=\"robots\" content=\"noindex\"><title>Page not found</title></head><body><main><h1>Page not found</h1><p>The page you requested could not be found.</p><a href=\"/\">Return home</a></main></body></html>", { status: 404, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

export const config = { matcher: ["/:path*"] };
