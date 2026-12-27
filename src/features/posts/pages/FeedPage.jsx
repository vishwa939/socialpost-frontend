import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext.jsx';
import { useFeed } from '../hooks/useFeed.js';
import CreatePost from '../components/CreatePost.jsx';
import FeedToolbar from '../components/FeedToolbar.jsx';
import PostCard from '../components/PostCard.jsx';
import ImageLightbox from '../components/ImageLightbox.jsx';
import BottomNav from '../../../shared/components/BottomNav.jsx';
import { PostSkeleton, Spinner } from '../../../shared/components/Loader.jsx';
import '../styles/posts.css';

export default function FeedPage() {
  const { isAuthenticated } = useAuth();
  const composerRef = useRef(null);
  const [lightbox, setLightbox] = useState(null);

  const {
    posts,
    totalPosts,
    hasMore,
    filter,
    setFilter,
    searchInput,
    setSearchInput,
    debouncedSearch,
    loading,
    loadingMore,
    error,
    reload,
    loadMore,
    createPost,
    updatePost,
    deletePost,
    toggleLike,
    addComment,
    deleteComment,
  } = useFeed();

  const focusComposer = () => {
    composerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => composerRef.current?.focus(), 250);
  };

  return (
    <>
      <section className="feed-page">
        {isAuthenticated ? (
          <CreatePost ref={composerRef} onCreatePost={createPost} />
        ) : (
          <div className="guest-banner">
            <div>
              <h2>Join the community feed</h2>
              <p>Sign up or log in to share posts, like, and comment.</p>
            </div>
            <div className="guest-banner__actions">
              <Link to="/login" className="btn btn--ghost btn--sm">
                Log in
              </Link>
              <Link to="/signup" className="btn btn--primary btn--sm">
                Sign up
              </Link>
            </div>
          </div>
        )}

        <FeedToolbar
          filter={filter}
          onFilterChange={setFilter}
          searchInput={searchInput}
          onSearchChange={setSearchInput}
        />

        {error && (
          <div className="alert alert--error feed-error">
            <span>{error}</span>
            <button type="button" className="btn btn--ghost btn--sm" onClick={reload}>
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="feed-list">
            <PostSkeleton />
            <PostSkeleton />
          </div>
        ) : posts.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state__icon" aria-hidden="true">
              {debouncedSearch ? '🔍' : '✨'}
            </span>
            <h3>
              {debouncedSearch
                ? 'No matching posts found'
                : filter === 'mine'
                ? 'You have not posted yet'
                : 'No posts yet'}
            </h3>
            <p>
              {debouncedSearch
                ? 'Try a different keyword or username.'
                : 'Be the first to share a thought or photo!'}
            </p>
          </div>
        ) : (
          <div className="feed-list">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onToggleLike={toggleLike}
                onAddComment={addComment}
                onDeleteComment={deleteComment}
                onUpdatePost={updatePost}
                onDeletePost={deletePost}
                onOpenImage={(url, alt) => setLightbox({ url, alt })}
              />
            ))}

            {hasMore ? (
              <div className="feed-pagination">
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={loadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? (
                    <>
                      <Spinner size="sm" /> Loading...
                    </>
                  ) : (
                    `Load more posts (${posts.length} of ${totalPosts})`
                  )}
                </button>
              </div>
            ) : (
              totalPosts > 0 && (
                <p className="feed-end">You&apos;re all caught up! ({totalPosts} posts)</p>
              )
            )}
          </div>
        )}
      </section>

      <BottomNav
        activeFilter={filter}
        onSelectFilter={setFilter}
        onFocusComposer={focusComposer}
      />

      {lightbox && (
        <ImageLightbox
          imageUrl={lightbox.url}
          alt={lightbox.alt}
          onClose={() => setLightbox(null)}
        />
      )}
    </>
  );
}
