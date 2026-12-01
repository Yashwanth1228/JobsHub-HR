import Link from 'next/link';
import { getComments } from '@/lib/comments.mjs';
import { commentSubmissionEnabled } from '@/lib/comment-submit.mjs';
import CommentForm from './CommentForm';

export default async function ArticleComments({ post, page }) {
  const result = await getComments(post.id, page);
  return <section className="article-comments" aria-labelledby="comments-heading">
    <h2 id="comments-heading">Comments</h2>
    {result.kind === 'unavailable' ? <p>Comments are temporarily unavailable.</p> : result.comments.length === 0 ? <p>No comments to display.</p> : <ol className="article-comments__list">{result.comments.map(comment => <li key={comment.id} id={`comment-${comment.id}`}>
      <strong>{comment.author}</strong>{comment.parent > 0 && <p className="article-comments__reply">Reply{result.comments.some(parent => parent.id === comment.parent) ? <> to <a href={`#comment-${comment.parent}`}>{result.comments.find(parent => parent.id === comment.parent).author}</a></> : ' to an earlier comment'}</p>}
      {/^\d{4}-\d{2}-\d{2}/.test(comment.date) && <time dateTime={comment.date}>{comment.date.slice(0, 10)}</time>}
      <div className="article-comments__content" dangerouslySetInnerHTML={{ __html: comment.content }} />
    </li>)}</ol>}
    {result.kind === 'available' && result.totalPages > 1 && <nav aria-label="Comment pages" className="article-comments__pagination">
      {page > 1 && <Link href={`${post.publicPath}?comment_page=${page - 1}#comments-heading`}>Previous comments</Link>}
      <span>Page {page} of {result.totalPages}</span>
      {page < result.totalPages && <Link href={`${post.publicPath}?comment_page=${page + 1}#comments-heading`}>Next comments</Link>}
    </nav>}
    {post.commentStatus === 'open' ? <CommentForm slug={post.slug} enabled={commentSubmissionEnabled() && post.id === 990000001 && post.slug === 'local-comment-phase5b-test'} /> : post.commentStatus === 'closed' ? <p>Comments are closed.</p> : <p>Comment availability is currently unknown.</p>}
  </section>;
}
