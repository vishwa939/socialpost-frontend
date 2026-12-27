import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/context/AuthContext.jsx';

export default function BottomNav({ activeFilter = 'all', onSelectFilter, onFocusComposer }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleMineClick = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    onSelectFilter?.('mine');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateClick = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    onFocusComposer?.();
  };

  return (
    <nav className="bottom-nav" aria-label="Mobile navigation">
      <button
        type="button"
        className={`bottom-nav__item ${activeFilter === 'all' ? 'is-active' : ''}`}
        onClick={() => {
          onSelectFilter?.('all');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        <span className="bottom-nav__icon" aria-hidden="true">🏠</span>
        <span>Feed</span>
      </button>

      <button
        type="button"
        className="bottom-nav__item"
        onClick={handleCreateClick}
      >
        <span className="bottom-nav__icon" aria-hidden="true">➕</span>
        <span>Post</span>
      </button>

      <button
        type="button"
        className={`bottom-nav__item ${activeFilter === 'popular' ? 'is-active' : ''}`}
        onClick={() => {
          onSelectFilter?.('popular');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        <span className="bottom-nav__icon" aria-hidden="true">🔥</span>
        <span>Top</span>
      </button>

      <button
        type="button"
        className={`bottom-nav__item ${activeFilter === 'mine' ? 'is-active' : ''}`}
        onClick={handleMineClick}
      >
        <span className="bottom-nav__icon" aria-hidden="true">👤</span>
        <span>{isAuthenticated ? 'Mine' : 'Log in'}</span>
      </button>
    </nav>
  );
}
