import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import {
  FlameIcon,
  HomeIcon,
  LogInIcon,
  LogOutIcon,
  MoonIcon,
  PlusSquareIcon,
  SunIcon,
  UserIcon,
} from './Icons.jsx';

export default function Sidebar({ activeFilter = 'all', onSelectFilter, onOpenCreate }) {
  const { isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleSelect = (nextFilter) => {
    if (nextFilter === 'mine' && !isAuthenticated) {
      navigate('/login');
      return;
    }
    onSelectFilter?.(nextFilter);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreate = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    onOpenCreate?.();
  };

  const handleLogout = () => {
    logout();
    navigate('/');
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
            className={`sidebar__link ${activeFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => handleSelect('all')}
          >
            <HomeIcon filled={activeFilter === 'all'} />
            <span className="sidebar__label">Feed</span>
          </button>

          <button
            type="button"
            className={`sidebar__link ${activeFilter === 'popular' ? 'is-active' : ''}`}
            onClick={() => handleSelect('popular')}
          >
            <FlameIcon filled={activeFilter === 'popular'} />
            <span className="sidebar__label">Most Liked</span>
          </button>

          <button
            type="button"
            className={`sidebar__link ${activeFilter === 'mine' ? 'is-active' : ''}`}
            onClick={() => handleSelect('mine')}
          >
            <UserIcon filled={activeFilter === 'mine'} />
            <span className="sidebar__label">My Posts</span>
          </button>

          <button type="button" className="sidebar__link" onClick={handleCreate}>
            <PlusSquareIcon />
            <span className="sidebar__label">Create Post</span>
          </button>
        </nav>
      </div>

      <div className="sidebar__bottom">
        <button type="button" className="sidebar__link" onClick={toggleTheme}>
          {theme === 'light' ? <MoonIcon /> : <SunIcon />}
          <span className="sidebar__label">
            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
          </span>
        </button>

        {isAuthenticated ? (
          <button type="button" className="sidebar__link" onClick={handleLogout}>
            <LogOutIcon />
            <span className="sidebar__label">Log Out</span>
          </button>
        ) : (
          <Link to="/login" className="sidebar__link">
            <LogInIcon />
            <span className="sidebar__label">Log In</span>
          </Link>
        )}
      </div>
    </aside>
  );
}
