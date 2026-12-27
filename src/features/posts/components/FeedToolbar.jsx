import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext.jsx';
import { CloseIcon, SearchIcon } from '../../../shared/components/Icons.jsx';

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
      <div className="feed-search">
        <SearchIcon size={16} className="feed-search__icon" />
        <input
          type="search"
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search"
          aria-label="Search posts or users"
        />
        {searchInput && (
          <button
            type="button"
            className="feed-search__clear"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            <CloseIcon size={14} />
          </button>
        )}
      </div>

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
          aria-selected={filter === 'saved'}
          className={`feed-tab ${filter === 'saved' ? 'is-active' : ''}`}
          onClick={() => handleTabClick('saved')}
        >
          Saved
        </button>
      </div>
    </div>
  );
}
