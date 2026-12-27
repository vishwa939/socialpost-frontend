import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/context/AuthContext.jsx';
import { getAvatarColor, getInitials } from '../utils/formatTime.js';
import { CheckIcon } from './Icons.jsx';

export default function RightPanel({ totalPosts = 0, loadedPosts = 0 }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside className="right-panel" aria-label="Community sidebar">
      {isAuthenticated ? (
        <div className="right-panel__user">
          <div className="right-panel__user-info">
            <span className="avatar-ring">
              <span
                className="avatar avatar--md"
                style={{ backgroundColor: getAvatarColor(user.username) }}
              >
                {getInitials(user.username)}
              </span>
            </span>
            <div style={{ minWidth: 0 }}>
              <div className="right-panel__name">{user.username}</div>
              <div className="right-panel__sub">Signed in</div>
            </div>
          </div>
          <button type="button" className="btn--text" onClick={handleLogout}>
            Log out
          </button>
        </div>
      ) : (
        <div className="panel-card">
          <h3 className="panel-card__title">Join SocialPost</h3>
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--muted)' }}>
            Log in or sign up to publish posts, like, and comment.
          </p>
          <div style={{ display: 'flex', gap: '8px' }}>
            <Link to="/login" className="btn btn--ghost btn--sm" style={{ flex: 1 }}>
              Log in
            </Link>
            <Link to="/signup" className="btn btn--primary btn--sm" style={{ flex: 1 }}>
              Sign up
            </Link>
          </div>
        </div>
      )}

      <div className="panel-card">
        <h3 className="panel-card__title">Community</h3>
        <div className="community-stats">
          <div className="community-stat">
            <div className="community-stat__value">{totalPosts}</div>
            <div className="community-stat__label">Matching Posts</div>
          </div>
          <div className="community-stat">
            <div className="community-stat__value">{loadedPosts}</div>
            <div className="community-stat__label">Loaded</div>
          </div>
        </div>
      </div>

      <div className="panel-card">
        <h3 className="panel-card__title">Quick Tips</h3>
        <ul className="tips-list">
          <li>
            <CheckIcon size={15} className="tips-list__icon" />
            <span>Share text, an image, or both — neither field is required alone.</span>
          </li>
          <li>
            <CheckIcon size={15} className="tips-list__icon" />
            <span>Click any photo to view it in the split-pane lightbox.</span>
          </li>
          <li>
            <CheckIcon size={15} className="tips-list__icon" />
            <span>Click the likes count to see everyone who liked a post.</span>
          </li>
        </ul>
      </div>
    </aside>
  );
}
