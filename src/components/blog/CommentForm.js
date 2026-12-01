'use client';

import { useRef, useState } from 'react';
import { validateComment } from '@/lib/comment-validation.mjs';

const empty = { comment: '', name: '', email: '', website: '', honeypot: '' };
export default function CommentForm({ slug, enabled }) {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const inFlight = useRef(false);
  const retry = useRef(null);
  async function submit(event) {
    event.preventDefault();
    if (!enabled || inFlight.current) return;
    const { honeypot, ...fields } = values;
    const checked = validateComment(fields);
    if (checked.error) { setErrors(checked.fields || {}); setMessage('Please check the highlighted fields.'); return; }
    setErrors({}); setMessage(''); inFlight.current = true; setLoading(true);
    const signature = JSON.stringify(values);
    if (!retry.current || retry.current.signature !== signature) retry.current = { signature, key: crypto.randomUUID() };
    try {
      const response = await fetch('/api/comments', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': retry.current.key }, body: JSON.stringify({ slug, ...values }) });
      const result = await response.json();
      if (response.ok && result.status === 'pending') { setValues(empty); retry.current = null; setMessage('Thank you for your comment. It has been submitted and is awaiting moderation.'); }
      else if (response.ok && result.status === 'received') { setValues(empty); retry.current = null; setMessage('Thank you. Your comment was received.'); }
      else if (response.status === 429) setMessage('Too many requests. Please wait before trying again.');
      else if (result.fields) { setErrors(result.fields); setMessage('Please check the highlighted fields.'); }
      else if (response.status === 409) { retry.current = null; setMessage('This request conflicts with an earlier submission. Please try again.'); }
      else if (response.status === 422) { retry.current = null; setMessage('Your comment could not be accepted. Please check the fields and article status.'); }
      else setMessage('The service is unavailable. Please retry without changing your comment.');
    } catch { setMessage('The service is unavailable. Please retry without changing your comment.'); }
    finally { inFlight.current = false; setLoading(false); }
  }
  return <div className="article-comments__form"><h3>Leave a comment</h3>{!enabled && <p>Comment submission is not yet available.</p>}<form aria-label="Leave a comment" onSubmit={submit} noValidate>
    {['comment', 'name', 'email', 'website'].map(field => <label key={field}>{field[0].toUpperCase() + field.slice(1)}{field === 'comment' ? <textarea name={field} rows={5} value={values[field]} disabled={!enabled || loading} required aria-invalid={!!errors[field]} aria-describedby={errors[field] ? `comment-error-${field}` : undefined} onChange={e => setValues({ ...values, [field]: e.target.value })} /> : <input name={field} type={field === 'email' ? 'email' : field === 'website' ? 'url' : 'text'} value={values[field]} disabled={!enabled || loading} required={field !== 'website'} aria-invalid={!!errors[field]} aria-describedby={errors[field] ? `comment-error-${field}` : undefined} onChange={e => setValues({ ...values, [field]: e.target.value })} />}{errors[field] && <span id={`comment-error-${field}`}>{errors[field]}</span>}</label>)}
    <label style={{ position: 'absolute', left: '-10000px' }} aria-hidden="true">Leave empty<input name="honeypot" tabIndex={-1} autoComplete="off" value={values.honeypot} onChange={e => setValues({ ...values, honeypot: e.target.value })} /></label>
    <button type="submit" disabled={!enabled || loading}>{loading ? 'Submitting…' : 'Post Comment'}</button><p role="status" aria-live="polite">{message}</p>
  </form></div>;
}
