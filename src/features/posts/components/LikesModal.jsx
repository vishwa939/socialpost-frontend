import { useEffect } from 'react';
import { getAvatarColor, getInitials } from '../../../shared/utils/formatTime.js';

export default function LikesModal({ likes = [], onClose }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-card__header">
          <h3>Liked by ({likes.length})</h3>
          <button
            type="button"
            className="modal-card__close"
            onClick={onClose}
            aria-label="Close likes list"
          >
            ×
          </button>
        </div>
        <div className="modal-card__body">
          {likes.length === 0 ? (
            <p className="comments__empty">Be the first to like this post.</p>
          ) : (
            <ul className="likes-list">
              {likes.map((username) => (
                <li key={username} className="likes-list__item">
                  <span
                    className="avatar avatar--sm"
                    style={{ backgroundColor: getAvatarColor(username) }}
                  >
                    {getInitials(username)}
                  </span>
                  <span>{username}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
