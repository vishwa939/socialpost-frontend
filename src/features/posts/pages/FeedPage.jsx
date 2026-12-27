import { useState } from 'react';
import { Link } from 'react-router-dom';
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
  const { user, isAuthenticated } = useAuth();
  const [composerOpen, setComposerOpen] = useState(false);
  const [lightboxPostId, setLightboxPostId] = useState(null);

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

          {isAuthenticated ? (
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
          ) : (
            <div className="guest-banner">
              <div>
                <h2>Welcome to SocialPost</h2>
                <p>Log in or sign up to share posts, like, and comment.</p>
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
                  : filter === 'mine'
                  ? 'You have not posted yet'
                  : 'No posts yet'}
              </h3>
              <p>
                {debouncedSearch
                  ? 'Try a different keyword or username.'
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
                  onAddComment={addComment}
                  onDeleteComment={deleteComment}
                  onUpdatePost={updatePost}
                  onDeletePost={deletePost}
                  onOpenLightbox={(postId) => setLightboxPostId(postId)}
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
                  <p className="feed-end">You&apos;re all caught up ({totalPosts} posts)</p>
                )
              )}
            </div>
          )}
        </main>

        <RightPanel totalPosts={totalPosts} loadedPosts={posts.length} />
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
          onAddComment={addComment}
          onDeleteComment={deleteComment}
        />
      )}
    </div>
  );
}
