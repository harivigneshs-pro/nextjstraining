'use client';

import { useState, useOptimistic } from 'react';
import { addComment } from '../actions/feedback';

export default function CommentsPage() {
  const [comments, setComments] = useState([
    {  text: ' ',pending:false },
  ]);

  const [optimisticComments, addOptimisticComment] =
    useOptimistic(
      comments,
      (state:any, newComment:any) => [...state, newComment]
    );

  async function formAction(formData:any) {
    const text = formData.get('comment');

    // Show immediately
    addOptimisticComment({
      text,
      pending: true,
    });

    // Call server action
    const savedComment = await addComment(formData);

    // Update actual state
    setComments((prev:any) => [...prev, savedComment]);
  }

  return (
    <div>
      <h1>Comments</h1>

      <form action={formAction}>
        <input
          type="text"
          name="comment"
          placeholder="Write a comment..."
        />
        <button type="submit">Post</button>
      </form>

      <ul>
        {optimisticComments.map((comment,index) => (
          <li key={index}>
            {comment.text}
            {comment.pending && ' (Posting...)'}
          </li>
        ))}
      </ul>
    </div>
  );
}