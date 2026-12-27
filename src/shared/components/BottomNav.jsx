import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/context/AuthContext.jsx';
import { BookmarkIcon, FlameIcon, HomeIcon, PlusSquareIcon, UserIcon } from './Icons.jsx';

export default function BottomNav({ activeFilter = 'all', onSelectFilter, onOpenCreate }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isOnProfile = location.pathname.startsWith('/profile/');

  const handleSelect = (nextFilter) => {
    if (onSelectFilter && !isOnProfile) {
      onSelectFilter(nextFilter);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
    }
  };

  return (
    <nav className="bottom-nav" aria-label="Mobile navigation">
      <button
        type="button"
        className={`bottom-nav__item ${!isOnProfile && activeFilter === 'all' ? 'is-active' : ''}`}
        onClick={() => handleSelect('all')}
      >
        <HomeIcon size={22} filled={!isOnProfile && activeFilter === 'all'} />
        <span>Feed</span>
      </button>

      <button
        type="button"
        className={`bottom-nav__item ${!isOnProfile && activeFilter === 'popular' ? 'is-active' : ''}`}
        onClick={() => handleSelect('popular')}
      >
        <FlameIcon size={22} filled={!isOnProfile && activeFilter === 'popular'} />
        <span>Top</span>
      </button>

      <button
        type="button"
        className="bottom-nav__item"
        onClick={() => (onOpenCreate ? onOpenCreate() : navigate('/?compose=1'))}
      >
        <PlusSquareIcon size={22} />
        <span>Create</span>
      </button>

      <button
        type="button"
        className={`bottom-nav__item ${!isOnProfile && activeFilter === 'saved' ? 'is-active' : ''}`}
        onClick={() => handleSelect('saved')}
      >
        <BookmarkIcon size={21} filled={!isOnProfile && activeFilter === 'saved'} />
        <span>Saved</span>
      </button>

      <button
        type="button"
        className={`bottom-nav__item ${isOnProfile ? 'is-active' : ''}`}
        onClick={() => user && navigate(`/profile/${user.username}`)}
      >
        <UserIcon size={22} filled={isOnProfile} />
        <span>Profile</span>
      </button>
    </nav>
  );
}
