import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext.jsx';
import { useFeed } from '../hooks/useFeed.js';
import { getAvatarColor, getInitials } from '../../../shared/utils/formatTime.js';
import Sidebar from '../../../shared/components/Sidebar.jsx';
import RightPanel from '../../../shared/components/RightPanel.jsx';
import Navbar from '../../../shared/components/Navbar.jsx';
import BottomNav from '../../../shared/components/BottomNav.jsx';
import { PostSkeleton, Spinner } from '../../../shared/components/Loader.jsx';
import { ImageIcon, SearchIcon } from '../../../shared/components/Icons.jsx';
import CreatePostModal from '../components/CreatePost.jsx';
import FeedToolbar from '../components/FeedToolbar.jsx';
import PostCard from '../components/PostCard.jsx';
import ImageLightbox from '../components/ImageLightbox.jsx';
import '../styles/posts.css';

export default function FeedPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [composerOpen, setComposerOpen] = useState(false);
  const [lightboxPostId, setLightboxPostId] = useState(null);
  const sentinelRef = useRef(null);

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
    toggleSave,
    addComment,
    deleteComment,
  } = useFeed();

  // Open composer when redirected from Profile with /?compose=1
  useEffect(() => {
    if (searchParams.get('compose') === '1') {
      setComposerOpen(true);
      searchParams.delete('compose');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // Infinite scroll using IntersectionObserver (with Load More button fallback)
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || loadingMore || loading) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, loading, loadMore]);

  const handleHashtagClick = (tag) => {
    setFilter('all');
    setSearchInput(tag);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeLightboxPost = lightboxPostId
    ? posts.find((item) => item._id === lightboxPostId) || null
    : null;

  return (
    <div className="app-shell">
      <Sidebar
        activeFilter={filter}
        onSelectFilter={setFilter}
        onOpenCreate={() => setComposerOpen(true)}
      />

      <Navbar />

      <div className="feed-layout">
        <main className="feed-column">
          <FeedToolbar
            filter={filter}
            onFilterChange={setFilter}
            searchInput={searchInput}
            onSearchChange={setSearchInput}
          />

          <button
            type="button"
            className="composer-trigger"
            onClick={() => setComposerOpen(true)}
          >
            <span className="avatar-ring">
              <span
                className="avatar avatar--sm"
                style={{ backgroundColor: getAvatarColor(user?.username) }}
              >
                {getInitials(user?.username)}
              </span>
            </span>
            <span className="composer-trigger__text">
              Share a photo or thought, {user?.username}...
            </span>
            <span className="composer-trigger__icon" aria-hidden="true">
              <ImageIcon size={20} />
            </span>
          </button>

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
                {debouncedSearch ? <SearchIcon size={32} /> : <ImageIcon size={32} />}
              </span>
              <h3>
                {debouncedSearch
                  ? 'No matching posts found'
                  : filter === 'saved'
                  ? 'No saved posts yet'
                  : 'No posts yet'}
              </h3>
              <p>
                {debouncedSearch
                  ? 'Try a different keyword, #hashtag, or username.'
                  : filter === 'saved'
                  ? 'Tap the bookmark icon on any post to save it here.'
                  : 'Be the first to share a photo or thought!'}
              </p>
            </div>
          ) : (
            <div className="feed-list">
              {posts.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  onToggleLike={toggleLike}
                  onToggleSave={toggleSave}
                  onAddComment={addComment}
                  onDeleteComment={deleteComment}
                  onUpdatePost={updatePost}
                  onDeletePost={deletePost}
                  onOpenLightbox={(postId) => setLightboxPostId(postId)}
                  onHashtagClick={handleHashtagClick}
                />
              ))}

              {hasMore ? (
                <div className="feed-pagination" ref={sentinelRef}>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={loadMore}
                    disabled={loadingMore}
                  >
                    {loadingMore ? (
                      <>
                        <Spinner size="sm" /> Loading more...
                      </>
                    ) : (
                      `Load more posts (${posts.length} of ${totalPosts})`
                    )}
                  </button>
                </div>
              ) : (
                totalPosts > 0 && (
                  <p className="feed-end">You&apos;re all caught up ({totalPosts} posts)</p>
                )
              )}
            </div>
          )}
        </main>

        <RightPanel totalPosts={totalPosts} />
      </div>

      <BottomNav
        activeFilter={filter}
        onSelectFilter={setFilter}
        onOpenCreate={() => setComposerOpen(true)}
      />

      <CreatePostModal
        isOpen={composerOpen}
        onClose={() => setComposerOpen(false)}
        onCreatePost={createPost}
      />

      {activeLightboxPost && (
        <ImageLightbox
          post={activeLightboxPost}
          onClose={() => setLightboxPostId(null)}
          onToggleLike={toggleLike}
          onToggleSave={toggleSave}
          onAddComment={addComment}
          onDeleteComment={deleteComment}
        />
      )}
    </div>
  );
}
