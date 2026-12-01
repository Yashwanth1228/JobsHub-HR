// Only the known WordPress uploads path may be moved to the proposed CMS host.
export function mediaUrl(value, origin = process.env.WORDPRESS_MEDIA_ORIGIN) {
  if (typeof value !== 'string' || origin !== 'https://cms.jobshubhr.com') return value;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || !['jobshubhr.com', 'www.jobshubhr.com'].includes(url.hostname) || url.port || url.username || url.password || !url.pathname.startsWith('/wp-content/uploads/')) return value;
    return `${origin}${url.pathname}${url.search}${url.hash}`;
  } catch { return value; }
}
