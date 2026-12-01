// Shared with the client form without bundling the server-side HTML sanitizer.
export function validateComment(data) {
  const errors = {};
  if (!data || typeof data !== 'object' || Array.isArray(data) || Object.keys(data).some(k => !['comment', 'name', 'email', 'website'].includes(k)) || Object.values(data).some(v => typeof v !== 'string')) return { error: 'invalid_payload' };
  if (!data.comment?.trim() || data.comment.length > 5000) errors.comment = 'Enter a comment of up to 5,000 characters.';
  if (!data.name?.trim() || data.name.length > 120 || /[\r\n]/.test(data.name)) errors.name = 'Enter your name.';
  if (!data.email || data.email.length > 254 || /[\r\n]/.test(data.email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'Enter a valid email address.';
  if (data.website) { try { const u = new URL(data.website); if (data.website.length > 2048 || /[\r\n]/.test(data.website) || !['http:', 'https:'].includes(u.protocol) || u.username || u.password) throw new Error(); } catch { errors.website = 'Enter a valid website URL.'; } }
  return Object.keys(errors).length ? { error: 'validation_error', fields: errors } : { value: data };
}
