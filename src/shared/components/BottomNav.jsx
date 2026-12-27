import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/context/AuthContext.jsx';
import { FlameIcon, HomeIcon, PlusSquareIcon, UserIcon } from './Icons.jsx';

export default function BottomNav({ activeFilter = 'all', onSelectFilter, onOpenCreate }) {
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
    onOpenCreate?.();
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
        <HomeIcon size={22} filled={activeFilter === 'all'} />
        <span>Feed</span>
      </button>

      <button
        type="button"
        className={`bottom-nav__item ${activeFilter === 'popular' ? 'is-active' : ''}`}
        onClick={() => {
          onSelectFilter?.('popular');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        <FlameIcon size={22} filled={activeFilter === 'popular'} />
        <span>Most Liked</span>
      </button>

      <button type="button" className="bottom-nav__item" onClick={handleCreateClick}>
        <PlusSquareIcon size={22} />
        <span>Create</span>
      </button>

      <button
        type="button"
        className={`bottom-nav__item ${activeFilter === 'mine' ? 'is-active' : ''}`}
        onClick={handleMineClick}
      >
        <UserIcon size={22} filled={activeFilter === 'mine'} />
        <span>{isAuthenticated ? 'Profile' : 'Log in'}</span>
      </button>
    </nav>
  );
}
