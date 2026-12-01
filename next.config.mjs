/** @type {import('next').NextConfig} */
const nextConfig = {
  agentRules: false,
  skipTrailingSlashRedirect: true,
  async headers() {
    const headers = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      // Report-only until all live resources and inline Next.js scripts are audited.
      { key: 'Content-Security-Policy-Report-Only', value: "default-src 'self' https: data: blob:; script-src 'self' https: 'unsafe-inline' 'unsafe-eval'; style-src 'self' https: 'unsafe-inline'; img-src 'self' https: data: blob:; frame-src https://www.google.com https://maps.google.com; object-src 'none'; base-uri 'self'; frame-ancestors 'self'" },
    ];
    if (!(process.env.NODE_ENV === 'production' && process.env.SEO_INDEXING_ENABLED === 'true')) headers.push({ key: 'X-Robots-Tag', value: 'noindex, nofollow' });
    // Enable only after the deployment's HTTPS behavior is verified.
    if (process.env.NODE_ENV === 'production' && process.env.SECURITY_HSTS_ENABLED === 'true') headers.push({ key: 'Strict-Transport-Security', value: 'max-age=31536000' });
    return [{ source: '/:path*', headers }];
  },
  ...(process.env.NODE_ENV === 'development' && process.env.COMMENTS_LOCAL_TEST === 'true' ? { distDir: '.next-comment-test' } : {}),
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
