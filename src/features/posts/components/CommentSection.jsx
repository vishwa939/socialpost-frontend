import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext.jsx';
import { formatTimeAgo, getAvatarColor, getInitials } from '../../../shared/utils/formatTime.js';
import { getErrorMessage } from '../../../shared/api/axiosClient.js';

export default function CommentSection({ post, onDeleteComment }) {
  const { user } = useAuth();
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

  return (
    <div className="comments">
      {error && <div className="alert alert--error">{error}</div>}
      <div className="comments__list">
        {post.comments.length === 0 ? (
          <p className="comments__empty">No comments yet. Start the conversation!</p>
        ) : (
          post.comments.map((comment) => {
            const isOwner = user?.username === comment.username;
            return (
              <div key={comment._id} className="comment-item">
                <Link to={`/profile/${comment.username}`} className="comment-avatar-link">
                  <span
                    className="avatar avatar--xs"
                    style={{ backgroundColor: getAvatarColor(comment.username) }}
                  >
                    {getInitials(comment.username)}
                  </span>
                </Link>
                <div className="comment-item__body">
                  <p className="comment-item__text">
                    <Link
                      to={`/profile/${comment.username}`}
                      className="comment-item__author"
                    >
                      {comment.username}
                    </Link>{' '}
                    {comment.text}
                  </p>
                  <div className="comment-item__meta">
                    <span>{formatTimeAgo(comment.createdAt)}</span>
                    {isOwner && (
                      <button
                        type="button"
                        className="comment-item__delete"
                        onClick={() => handleDelete(comment._id)}
                        disabled={deletingId === comment._id}
                      >
                        {deletingId === comment._id ? '...' : 'Delete'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
