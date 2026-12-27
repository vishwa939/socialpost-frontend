import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext.jsx';
import { useToast } from '../../../shared/context/ToastContext.jsx';
import { formatTimeAgo, getAvatarColor, getInitials } from '../../../shared/utils/formatTime.js';
import { resolveMediaUrl } from '../../../shared/utils/mediaUrl.js';
import { getErrorMessage } from '../../../shared/api/axiosClient.js';
import CommentSection from './CommentSection.jsx';
import LikesModal from './LikesModal.jsx';

export default function PostCard({
  post,
  onToggleLike,
  onAddComment,
  onDeleteComment,
  onUpdatePost,
  onDeletePost,
  onOpenImage,
}) {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [showComments, setShowComments] = useState(false);
  const [showLikesModal, setShowLikesModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(post.text);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isOwner = Boolean(
    user && (post.author ? String(post.author) === String(user.id) : post.username === user.username)
  );
  const isLiked = Boolean(user && post.likes.includes(user.username));
  const imageUrl = resolveMediaUrl(post.image);

  const handleLikeClick = () => {
    if (!isAuthenticated) {
      showToast('Please log in to like posts.', 'info');
      navigate('/login');
      return;
    }
    onToggleLike(post._id);
  };

  const handleSaveEdit = async () => {
    const trimmed = editText.trim();
    if (!trimmed && !post.image) {
      showToast('Post must contain text or an image.', 'error');
      return;
    }

    setSavingEdit(true);
    try {
      await onUpdatePost(post._id, trimmed);
      setIsEditing(false);
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not update post.'), 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post permanently?')) return;
    setDeleting(true);
    try {
      await onDeletePost(post._id);
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not delete post.'), 'error');
      setDeleting(false);
    }
  };

  return (
    <article className="post-card">
      <header className="post-card__header">
        <div className="post-card__author">
          <span
            className="avatar avatar--md"
            style={{ backgroundColor: getAvatarColor(post.username) }}
          >
            {getInitials(post.username)}
          </span>
          <div>
            <div className="post-card__username">{post.username}</div>
            <div className="post-card__time">{formatTimeAgo(post.createdAt)}</div>
          </div>
        </div>

        {isOwner && !isEditing && (
          <div className="post-card__owner-actions">
            <button
              type="button"
              className="post-card__meta-btn"
              onClick={() => {
                setEditText(post.text);
                setIsEditing(true);
              }}
            >
              Edit
            </button>
            <button
              type="button"
              className="post-card__meta-btn is-danger"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? '...' : 'Delete'}
            </button>
          </div>
        )}
      </header>

      <div className="post-card__content">
        {isEditing ? (
          <div className="post-edit">
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              maxLength={1000}
              rows={3}
            />
            <div className="post-edit__actions">
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => setIsEditing(false)}
                disabled={savingEdit}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={handleSaveEdit}
                disabled={savingEdit}
              >
                {savingEdit ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        ) : (
          post.text && <p className="post-card__text">{post.text}</p>
        )}

        {imageUrl && (
          <button
            type="button"
            className="post-card__image-btn"
            onClick={() => onOpenImage?.(imageUrl, `Post by ${post.username}`)}
            aria-label="View full image"
          >
            <img
              src={imageUrl}
              alt={`Shared by ${post.username}`}
              className="post-card__image"
              loading="lazy"
            />
          </button>
        )}
      </div>

      <div className="post-card__stats">
        <button
          type="button"
          className="post-card__stat-btn"
          onClick={() => setShowLikesModal(true)}
        >
          {post.likesCount} {post.likesCount === 1 ? 'like' : 'likes'}
        </button>
        <button
          type="button"
          className="post-card__stat-btn"
          onClick={() => setShowComments((prev) => !prev)}
        >
          {post.commentsCount} {post.commentsCount === 1 ? 'comment' : 'comments'}
        </button>
      </div>

      <div className="post-card__actions">
        <button
          type="button"
          className={`action-btn ${isLiked ? 'is-liked' : ''}`}
          onClick={handleLikeClick}
        >
          <span aria-hidden="true">{isLiked ? '❤️' : '🤍'}</span>
          <span>{isLiked ? 'Liked' : 'Like'}</span>
        </button>

        <button
          type="button"
          className={`action-btn ${showComments ? 'is-active' : ''}`}
          onClick={() => setShowComments((prev) => !prev)}
        >
          <span aria-hidden="true">💬</span>
          <span>Comment</span>
        </button>
      </div>

      {showComments && (
        <CommentSection
          post={post}
          onAddComment={onAddComment}
          onDeleteComment={onDeleteComment}
        />
      )}

      {showLikesModal && (
        <LikesModal likes={post.likes} onClose={() => setShowLikesModal(false)} />
      )}
    </article>
  );
}
