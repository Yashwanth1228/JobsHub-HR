// Only the known WordPress uploads path may be moved to the proposed CMS host.
export function mediaUrl(value, origin = process.env.WORDPRESS_MEDIA_ORIGIN) {
  if (typeof value !== 'string' || origin !== 'https://cms.jobshubhr.com') return value;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || !['jobshubhr.com', 'www.jobshubhr.com'].includes(url.hostname) || url.port || url.username || url.password || !url.pathname.startsWith('/wp-content/uploads/')) return value;
    return `${origin}${url.pathname}${url.search}${url.hash}`;
  } catch { return value; }
}

// LocalWP is permitted for card images only when that exact CMS is selected in development.
export function cardMediaUrl(value, env = process.env) {
  try {
    if (typeof value !== 'string' || /[\u0000-\u0020\u007f\\]/.test(value)) return null;
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    if (['jobshubhr.com', 'www.jobshubhr.com'].includes(url.hostname)) return mediaUrl(url.href, env.WORDPRESS_MEDIA_ORIGIN);
    if (env.NODE_ENV !== 'development' || url.hostname !== 'jobshubhr-test.local' || !url.pathname.startsWith('/wp-content/uploads/')) return null;
    const api = new URL(env.WORDPRESS_API_BASE_URL);
    if (api.origin !== 'https://jobshubhr-test.local' || api.username || api.password || api.pathname.replace(/\/$/, '') !== '/wp-json/wp/v2' || api.search || api.hash) return null;
    return url.href;
  } catch { return null; }
}
