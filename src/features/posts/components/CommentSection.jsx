import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext.jsx';
import { formatTimeAgo, getAvatarColor, getInitials } from '../../../shared/utils/formatTime.js';
import { getErrorMessage } from '../../../shared/api/axiosClient.js';

export default function CommentSection({ post, onAddComment, onDeleteComment }) {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');

  const handleDelete = async (commentId) => {
    setDeletingId(commentId);
    setError('');
    try {
      await onDeleteComment(post._id, commentId);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not delete comment.'));
    } finally {
      setDeletingId(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const trimmed = text.trim();
    if (!trimmed) return;

    setSubmitting(true);
    setError('');
    try {
      await onAddComment(post._id, trimmed);
      setText('');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not add comment.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="comments">
      <div className="comments__list">
        {post.comments.length === 0 ? (
          <p className="comments__empty">No comments yet. Start the conversation!</p>
        ) : (
          post.comments.map((comment) => {
            const isOwner = user?.username === comment.username;
            return (
              <div key={comment._id} className="comment-item">
                <span
                  className="avatar avatar--sm"
                  style={{ backgroundColor: getAvatarColor(comment.username) }}
                >
                  {getInitials(comment.username)}
                </span>
                <div className="comment-item__body">
                  <div className="comment-item__header">
                    <span className="comment-item__author">{comment.username}</span>
                    <span className="comment-item__time">
                      {formatTimeAgo(comment.createdAt)}
                    </span>
                    {isOwner && (
                      <button
                        type="button"
                        className="comment-item__delete"
                        onClick={() => handleDelete(comment._id)}
                        disabled={deletingId === comment._id}
                        aria-label="Delete comment"
                        title="Delete comment"
                      >
                        {deletingId === comment._id ? '...' : 'Delete'}
                      </button>
                    )}
                  </div>
                  <p className="comment-item__text">{comment.text}</p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {error && <div className="alert alert--error">{error}</div>}

      <form className="comment-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            isAuthenticated ? 'Write a comment...' : 'Log in to write a comment...'
          }
          maxLength={500}
          disabled={submitting}
        />
        <button
          type="submit"
          className="btn btn--primary btn--sm"
          disabled={submitting || (isAuthenticated && !text.trim())}
        >
          {submitting ? '...' : 'Send'}
        </button>
      </form>
    </div>
  );
}
