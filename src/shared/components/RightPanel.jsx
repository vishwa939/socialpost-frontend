import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/context/AuthContext.jsx';
import { getAvatarColor, getInitials } from '../utils/formatTime.js';
import { CheckIcon } from './Icons.jsx';

export default function RightPanel({ totalPosts = 0 }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="right-panel" aria-label="Community sidebar">
      {user && (
        <div className="right-panel__user">
          <Link to={`/profile/${user.username}`} className="right-panel__user-info">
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
              <div className="right-panel__sub">View profile</div>
            </div>
          </Link>
          <button type="button" className="btn--text" onClick={handleLogout}>
            Log out
          </button>
        </div>
      )}

      <div className="panel-card">
        <h3 className="panel-card__title">Community</h3>
        <div className="community-stats community-stats--single">
          <div className="community-stat">
            <div className="community-stat__value">{totalPosts}</div>
            <div className="community-stat__label">Posts in this view</div>
          </div>
        </div>
      </div>

      <div className="panel-card">
        <h3 className="panel-card__title">Quick Tips</h3>
        <ul className="tips-list">
          <li>
            <CheckIcon size={15} className="tips-list__icon" />
            <span>Click any username to open their Instagram-style profile.</span>
          </li>
          <li>
            <CheckIcon size={15} className="tips-list__icon" />
            <span>Use #hashtags in captions to make posts searchable.</span>
          </li>
          <li>
            <CheckIcon size={15} className="tips-list__icon" />
            <span>Bookmark posts to find them later in Saved.</span>
          </li>
        </ul>
      </div>
    </aside>
  );
}
