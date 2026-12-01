import { submitComment } from '@/lib/comment-submit.mjs';

export async function POST(request) {
  return submitComment(request);
}
