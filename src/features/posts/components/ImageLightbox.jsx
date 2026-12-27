import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext.jsx';
import { useToast } from '../../../shared/context/ToastContext.jsx';
import { formatTimeAgo, getAvatarColor, getInitials } from '../../../shared/utils/formatTime.js';
import { resolveMediaUrl } from '../../../shared/utils/mediaUrl.js';
import { getErrorMessage } from '../../../shared/api/axiosClient.js';
import { CloseIcon, CommentIcon, HeartIcon } from '../../../shared/components/Icons.jsx';
import CommentSection from './CommentSection.jsx';

export default function ImageLightbox({
  post,
  onClose,
  onToggleLike,
  onAddComment,
  onDeleteComment,
}) {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!post) return null;

  const imageUrl = resolveMediaUrl(post.image);
  const isLiked = Boolean(user && post.likes.includes(user.username));

  const handleLike = () => {
    if (!isAuthenticated) {
      showToast('Please log in to like posts.', 'info');
      navigate('/login');
      return;
    }
    onToggleLike(post._id);
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    const trimmed = commentText.trim();
    if (!trimmed) return;

    setSubmitting(true);
    try {
      await onAddComment(post._id, trimmed);
      setCommentText('');
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not add comment.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop lightbox-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Post lightbox"
    >
      <button
        type="button"
        className="lightbox-close"
        onClick={onClose}
        aria-label="Close lightbox"
      >
        <CloseIcon size={24} />
      </button>

      <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
        <div className="lightbox-card__media">
          <img src={imageUrl} alt={`Post by ${post.username}`} />
        </div>

        <div className="lightbox-card__side">
          <div className="lightbox-card__header">
            <span className="avatar-ring">
              <span
                className="avatar avatar--sm"
                style={{ backgroundColor: getAvatarColor(post.username) }}
              >
                {getInitials(post.username)}
              </span>
            </span>
            <div>
              <div className="post-card__username">{post.username}</div>
              <div className="post-card__time">{formatTimeAgo(post.createdAt)}</div>
            </div>
          </div>

          <div className="lightbox-card__scroll">
            {post.text && (
              <p className="lightbox-card__caption">
                <strong>{post.username}</strong> {post.text}
              </p>
            )}
            <CommentSection post={post} onDeleteComment={onDeleteComment} />
          </div>

          <div className="lightbox-card__footer">
            <div className="post-card__icon-bar">
              <button
                type="button"
                className={`icon-action ${isLiked ? 'is-liked' : ''}`}
                onClick={handleLike}
                aria-label={isLiked ? 'Unlike post' : 'Like post'}
              >
                <HeartIcon size={23} filled={isLiked} />
              </button>
              <span className="icon-action" aria-hidden="true">
                <CommentIcon size={22} />
              </span>
            </div>
            <div className="post-card__likes-count">
              {post.likesCount} {post.likesCount === 1 ? 'like' : 'likes'}
            </div>
            <form className="inline-comment-form" onSubmit={handleSubmitComment}>
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={isAuthenticated ? 'Add a comment...' : 'Log in to comment...'}
                maxLength={500}
                disabled={submitting}
              />
              <button
                type="submit"
                className="btn--text"
                disabled={submitting || (isAuthenticated && !commentText.trim())}
              >
                Post
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
