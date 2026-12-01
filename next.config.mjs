/** @type {import('next').NextConfig} */
const nextConfig = {
  agentRules: false,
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
