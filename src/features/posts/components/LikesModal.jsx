import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAvatarColor, getInitials } from '../../../shared/utils/formatTime.js';
import { CloseIcon } from '../../../shared/components/Icons.jsx';

export default function LikesModal({ likes = [], onClose }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Likes"
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-card__header">
          <h3>Likes</h3>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label="Close likes list"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="modal-card__body">
          {likes.length === 0 ? (
            <p className="comments__empty">Be the first to like this post.</p>
          ) : (
            <ul className="likes-list">
              {likes.map((username) => (
                <li key={username}>
                  <Link
                    to={`/profile/${username}`}
                    className="likes-list__item"
                    onClick={onClose}
                  >
                    <span className="avatar-ring">
                      <span
                        className="avatar avatar--sm"
                        style={{ backgroundColor: getAvatarColor(username) }}
                      >
                        {getInitials(username)}
                      </span>
                    </span>
                    <div className="likes-list__meta">
                      <span className="likes-list__name">{username}</span>
                      <span className="likes-list__sub">View profile</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="modal-card__footer">
          Total: {likes.length} {likes.length === 1 ? 'person' : 'people'} liked this post
        </div>
      </div>
    </div>
  );
}
