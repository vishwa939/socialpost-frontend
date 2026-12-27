import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext.jsx';

export default function FeedToolbar({
  filter,
  onFilterChange,
  searchInput,
  onSearchChange,
}) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleTabClick = (nextFilter) => {
    if (nextFilter === 'mine' && !isAuthenticated) {
      navigate('/login');
      return;
    }
    onFilterChange(nextFilter);
  };

  return (
    <div className="feed-toolbar">
      <div className="feed-tabs" role="tablist" aria-label="Filter posts">
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'all'}
          className={`feed-tab ${filter === 'all' ? 'is-active' : ''}`}
          onClick={() => handleTabClick('all')}
        >
          All Posts
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'popular'}
          className={`feed-tab ${filter === 'popular' ? 'is-active' : ''}`}
          onClick={() => handleTabClick('popular')}
        >
          Most Liked
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'mine'}
          className={`feed-tab ${filter === 'mine' ? 'is-active' : ''}`}
          onClick={() => handleTabClick('mine')}
        >
          My Posts
        </button>
      </div>

      <div className="feed-search">
        <span className="feed-search__icon" aria-hidden="true">
          🔍
        </span>
        <input
          type="search"
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search posts or users..."
          aria-label="Search posts or users"
        />
      </div>
    </div>
  );
}
