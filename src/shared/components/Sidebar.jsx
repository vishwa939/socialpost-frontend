import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import {
  BookmarkIcon,
  FlameIcon,
  HomeIcon,
  LogOutIcon,
  MoonIcon,
  PlusSquareIcon,
  SunIcon,
  UserIcon,
} from './Icons.jsx';

export default function Sidebar({ activeFilter = 'all', onSelectFilter, onOpenCreate }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const isOnProfile = location.pathname.startsWith('/profile/');
  const isMyProfile =
    user && location.pathname.toLowerCase() === `/profile/${user.username.toLowerCase()}`;

  const handleFeedSelect = (nextFilter) => {
    if (onSelectFilter && !isOnProfile) {
      onSelectFilter(nextFilter);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
    }
  };

  const handleCreate = () => {
    if (onOpenCreate) {
      onOpenCreate();
    } else {
      navigate('/?compose=1');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar" aria-label="Primary navigation">
      <div className="sidebar__top">
        <div className="sidebar__brand">
          <Link to="/" className="wordmark wordmark-full">
            SocialPost
          </Link>
          <Link to="/" className="wordmark wordmark-short" aria-label="SocialPost">
            SP
          </Link>
        </div>

        <nav className="sidebar__nav">
          <button
            type="button"
            className={`sidebar__link ${!isOnProfile && activeFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => handleFeedSelect('all')}
          >
            <HomeIcon filled={!isOnProfile && activeFilter === 'all'} />
            <span className="sidebar__label">Feed</span>
          </button>

          <button
            type="button"
            className={`sidebar__link ${!isOnProfile && activeFilter === 'popular' ? 'is-active' : ''}`}
            onClick={() => handleFeedSelect('popular')}
          >
            <FlameIcon filled={!isOnProfile && activeFilter === 'popular'} />
            <span className="sidebar__label">Most Liked</span>
          </button>

          <button
            type="button"
            className={`sidebar__link ${!isOnProfile && activeFilter === 'saved' ? 'is-active' : ''}`}
            onClick={() => handleFeedSelect('saved')}
          >
            <BookmarkIcon filled={!isOnProfile && activeFilter === 'saved'} />
            <span className="sidebar__label">Saved</span>
          </button>

          <button type="button" className="sidebar__link" onClick={handleCreate}>
            <PlusSquareIcon />
            <span className="sidebar__label">Create Post</span>
          </button>

          {user && (
            <Link
              to={`/profile/${user.username}`}
              className={`sidebar__link ${isMyProfile ? 'is-active' : ''}`}
            >
              <UserIcon filled={Boolean(isMyProfile)} />
              <span className="sidebar__label">Profile</span>
            </Link>
          )}
        </nav>
      </div>

      <div className="sidebar__bottom">
        <button type="button" className="sidebar__link" onClick={toggleTheme}>
          {theme === 'light' ? <MoonIcon /> : <SunIcon />}
          <span className="sidebar__label">
            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
          </span>
        </button>

        <button type="button" className="sidebar__link" onClick={handleLogout}>
          <LogOutIcon />
          <span className="sidebar__label">Log Out</span>
        </button>
      </div>
    </aside>
  );
}
