import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext.jsx';
import { useToast } from '../../../shared/context/ToastContext.jsx';
import { formatTimeAgo, getAvatarColor, getInitials } from '../../../shared/utils/formatTime.js';
import { resolveMediaUrl } from '../../../shared/utils/mediaUrl.js';
import { renderCaptionWithHashtags } from '../../../shared/utils/renderCaption.jsx';
import { getErrorMessage } from '../../../shared/api/axiosClient.js';
import {
  BookmarkIcon,
  CloseIcon,
  CommentIcon,
  HeartIcon,
} from '../../../shared/components/Icons.jsx';
import CommentSection from './CommentSection.jsx';

export default function ImageLightbox({
  post,
  onClose,
  onToggleLike,
  onToggleSave,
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
      aria-label="Post detail"
    >
      <button
        type="button"
        className="lightbox-close"
        onClick={onClose}
        aria-label="Close post detail"
      >
        <CloseIcon size={24} />
      </button>

      <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
        <div className={`lightbox-card__media ${imageUrl ? '' : 'lightbox-card__media--text'}`}>
          {imageUrl ? (
            <img src={imageUrl} alt={`Post by ${post.username}`} />
          ) : (
            <p className="lightbox-text-preview">{renderCaptionWithHashtags(post.text)}</p>
          )}
        </div>

        <div className="lightbox-card__side">
          <Link
            to={`/profile/${post.username}`}
            className="lightbox-card__header"
            onClick={onClose}
          >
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
          </Link>

          <div className="lightbox-card__scroll">
            {imageUrl && post.text && (
              <p className="lightbox-card__caption">
                <Link
                  to={`/profile/${post.username}`}
                  className="caption-author-link"
                  onClick={onClose}
                >
                  {post.username}
                </Link>{' '}
                {renderCaptionWithHashtags(post.text)}
              </p>
            )}
            <CommentSection post={post} onDeleteComment={onDeleteComment} />
          </div>

          <div className="lightbox-card__footer">
            <div className="post-card__icon-bar">
              <div className="post-card__icon-group">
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
              {onToggleSave && (
                <button
                  type="button"
                  className={`icon-action ${post.saved ? 'is-saved' : ''}`}
                  onClick={() => onToggleSave(post._id)}
                  aria-label={post.saved ? 'Remove bookmark' : 'Save post'}
                >
                  <BookmarkIcon size={21} filled={Boolean(post.saved)} />
                </button>
              )}
            </div>
            <div className="post-card__likes-count">
              {post.likesCount} {post.likesCount === 1 ? 'like' : 'likes'}
            </div>
            <form className="inline-comment-form" onSubmit={handleSubmitComment}>
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                maxLength={500}
                disabled={submitting}
              />
              <button
                type="submit"
                className="btn--text"
                disabled={submitting || !commentText.trim()}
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
