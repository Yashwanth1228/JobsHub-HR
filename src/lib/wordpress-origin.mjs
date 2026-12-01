// Reject common local hostnames and literal private addresses in production.
export function isLocalCmsHost(value) {
  const host = value.toLowerCase();
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host === '[::1]' || /^\[(?:fc|fd|fe[89ab])/i.test(host)) return true;
  const parts = host.split('.').map(Number);
  return parts.length === 4 && parts.every(n => Number.isInteger(n) && n >= 0 && n <= 255) && (parts[0] === 127 || parts[0] === 10 || parts[0] === 0 || (parts[0] === 169 && parts[1] === 254) || (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) || (parts[0] === 192 && parts[1] === 168));
}

// Never allow an accidentally inherited LocalWP endpoint in production.
export function wordpressApiBase(value = process.env.WORDPRESS_API_BASE_URL || 'https://jobshubhr.com/wp-json/wp/v2', env = process.env) {
  const url = new URL(value);
  const host = url.hostname.toLowerCase();
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) throw new Error('Invalid WordPress API configuration');
  if (env.NODE_ENV === 'production' && isLocalCmsHost(host)) throw new Error('Local WordPress API is not permitted in production');
  return url.href.replace(/\/$/, '');
}
