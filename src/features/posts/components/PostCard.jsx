import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext.jsx';
import { useToast } from '../../../shared/context/ToastContext.jsx';
import { formatTimeAgo, getAvatarColor, getInitials } from '../../../shared/utils/formatTime.js';
import { resolveMediaUrl } from '../../../shared/utils/mediaUrl.js';
import { renderCaptionWithHashtags } from '../../../shared/utils/renderCaption.jsx';
import { getErrorMessage } from '../../../shared/api/axiosClient.js';
import {
  BookmarkIcon,
  CommentIcon,
  HeartIcon,
  MoreHorizontalIcon,
  ShareIcon,
} from '../../../shared/components/Icons.jsx';
import CommentSection from './CommentSection.jsx';
import LikesModal from './LikesModal.jsx';

export default function PostCard({
  post,
  onToggleLike,
  onToggleSave,
  onAddComment,
  onDeleteComment,
  onUpdatePost,
  onDeletePost,
  onOpenLightbox,
  onHashtagClick,
}) {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const commentInputRef = useRef(null);
  const menuRef = useRef(null);

  const [showComments, setShowComments] = useState(false);
  const [showLikesModal, setShowLikesModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(post.text);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commenting, setCommenting] = useState(false);

  const isOwner = Boolean(
    user && (post.author ? String(post.author) === String(user.id) : post.username === user.username)
  );
  const isLiked = Boolean(user && post.likes.includes(user.username));
  const imageUrl = resolveMediaUrl(post.image);

  useEffect(() => {
    if (!showMenu) return undefined;
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [showMenu]);

  const handleLikeClick = () => {
    if (!isAuthenticated) {
      showToast('Please log in to like posts.', 'info');
      navigate('/login');
      return;
    }
    onToggleLike(post._id);
  };

  const handleCommentIconClick = () => {
    setShowComments(true);
    setTimeout(() => commentInputRef.current?.focus(), 0);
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
    setShowMenu(false);
    if (!window.confirm('Delete this post permanently?')) return;
    setDeleting(true);
    try {
      await onDeletePost(post._id);
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not delete post.'), 'error');
      setDeleting(false);
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please log in to comment.', 'info');
      navigate('/login');
      return;
    }
    const trimmed = commentText.trim();
    if (!trimmed) return;

    setCommenting(true);
    try {
      await onAddComment(post._id, trimmed);
      setCommentText('');
      setShowComments(true);
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not add comment.'), 'error');
    } finally {
      setCommenting(false);
    }
  };

  const handleCopyLink = async () => {
    const shareUrl = `${window.location.origin}/profile/${encodeURIComponent(post.username)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Profile link copied!', 'success');
    } catch {
      showToast('Could not copy link.', 'error');
    }
  };

  return (
    <article className="post-card">
      <header className="post-card__header">
        <Link to={`/profile/${post.username}`} className="post-card__author">
          <span className="avatar-ring">
            <span
              className="avatar avatar--sm"
              style={{ backgroundColor: getAvatarColor(post.username) }}
            >
              {getInitials(post.username)}
            </span>
          </span>
          <div className="post-card__author-meta">
            <span className="post-card__username">{post.username}</span>
            <span className="post-card__dot">•</span>
            <span className="post-card__time">{formatTimeAgo(post.createdAt)}</span>
          </div>
        </Link>

        {isOwner && !isEditing && (
          <div className="post-menu" ref={menuRef}>
            <button
              type="button"
              className="btn-icon"
              onClick={() => setShowMenu((prev) => !prev)}
              aria-label="Post options"
              disabled={deleting}
            >
              <MoreHorizontalIcon size={20} />
            </button>
            {showMenu && (
              <div className="post-menu__dropdown">
                <button
                  type="button"
                  onClick={() => {
                    setShowMenu(false);
                    setEditText(post.text);
                    setIsEditing(true);
                  }}
                >
                  Edit post
                </button>
                <button type="button" className="is-danger" onClick={handleDelete}>
                  Delete post
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {imageUrl && (
        <button
          type="button"
          className="post-card__image-btn"
          onClick={() => onOpenLightbox?.(post._id)}
          aria-label="Open image lightbox"
        >
          <img
            src={imageUrl}
            alt={`Shared by ${post.username}`}
            className="post-card__image"
            loading="lazy"
          />
        </button>
      )}

      {!imageUrl && !isEditing && post.text && (
        <div className="post-card__text-only">
          <p>{renderCaptionWithHashtags(post.text, onHashtagClick)}</p>
        </div>
      )}

      {isEditing && (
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
      )}

      <div className="post-card__body">
        <div className="post-card__icon-bar">
          <div className="post-card__icon-group">
            <button
              type="button"
              className={`icon-action ${isLiked ? 'is-liked' : ''}`}
              onClick={handleLikeClick}
              aria-label={isLiked ? 'Unlike post' : 'Like post'}
            >
              <HeartIcon size={24} filled={isLiked} />
            </button>
            <button
              type="button"
              className="icon-action"
              onClick={handleCommentIconClick}
              aria-label="Comment on post"
            >
              <CommentIcon size={23} />
            </button>
            <button
              type="button"
              className="icon-action"
              onClick={handleCopyLink}
              aria-label="Copy link"
              title="Copy link"
            >
              <ShareIcon size={21} />
            </button>
          </div>
          {onToggleSave && (
            <button
              type="button"
              className={`icon-action ${post.saved ? 'is-saved' : ''}`}
              onClick={() => onToggleSave(post._id)}
              aria-label={post.saved ? 'Remove bookmark' : 'Save post'}
              title={post.saved ? 'Remove bookmark' : 'Save post'}
            >
              <BookmarkIcon size={22} filled={Boolean(post.saved)} />
            </button>
          )}
        </div>

        <button
          type="button"
          className="post-card__likes-count"
          onClick={() => setShowLikesModal(true)}
        >
          {post.likesCount} {post.likesCount === 1 ? 'like' : 'likes'}
        </button>

        {imageUrl && !isEditing && post.text && (
          <p className="post-card__caption">
            <Link to={`/profile/${post.username}`} className="caption-author-link">
              {post.username}
            </Link>{' '}
            {renderCaptionWithHashtags(post.text, onHashtagClick)}
          </p>
        )}

        {post.commentsCount > 0 && !showComments && (
          <button
            type="button"
            className="post-card__view-comments"
            onClick={() => setShowComments(true)}
          >
            View all {post.commentsCount} {post.commentsCount === 1 ? 'comment' : 'comments'}
          </button>
        )}

        {showComments && (
          <CommentSection post={post} onDeleteComment={onDeleteComment} />
        )}
      </div>

      <form className="inline-comment-form post-card__comment-bar" onSubmit={handleSubmitComment}>
        <input
          ref={commentInputRef}
          type="text"
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder={isAuthenticated ? 'Add a comment...' : 'Log in to add a comment...'}
          maxLength={500}
          disabled={commenting}
        />
        <button
          type="submit"
          className="btn--text"
          disabled={commenting || (isAuthenticated && !commentText.trim())}
        >
          {commenting ? '...' : 'Post'}
        </button>
      </form>

      {showLikesModal && (
        <LikesModal likes={post.likes} onClose={() => setShowLikesModal(false)} />
      )}
    </article>
  );
}
