/** @type {import('next').NextConfig} */
const nextConfig = {
  agentRules: false,
  skipTrailingSlashRedirect: true,
  async headers() {
    return process.env.NODE_ENV === 'production' && process.env.SEO_INDEXING_ENABLED === 'true' ? [] : [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }];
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
