import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext.jsx';
import { useToast } from '../../../shared/context/ToastContext.jsx';
import { getErrorMessage } from '../../../shared/api/axiosClient.js';
import { getAvatarColor, getInitials } from '../../../shared/utils/formatTime.js';
import { resolveMediaUrl } from '../../../shared/utils/mediaUrl.js';
import {
  addCommentRequest,
  deleteCommentRequest,
  fetchPostsRequest,
  toggleLikeRequest,
  toggleSaveRequest,
} from '../../posts/api/postsApi.js';
import { fetchProfileRequest, updateBioRequest } from '../api/profileApi.js';
import Sidebar from '../../../shared/components/Sidebar.jsx';
import Navbar from '../../../shared/components/Navbar.jsx';
import BottomNav from '../../../shared/components/BottomNav.jsx';
import ImageLightbox from '../../posts/components/ImageLightbox.jsx';
import { Spinner } from '../../../shared/components/Loader.jsx';
import { BookmarkIcon, CommentIcon, GridIcon, HeartIcon } from '../../../shared/components/Icons.jsx';
import '../../posts/styles/posts.css';
import '../styles/profile.css';

function formatJoinDate(dateInput) {
  if (!dateInput) return '';
  return new Date(dateInput).toLocaleDateString(undefined, {
    month: 'short',
    year: 'numeric',
  });
}

export default function ProfilePage() {
  const { username } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState('');

  const [activeTab, setActiveTab] = useState('posts');
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);

  const [editingBio, setEditingBio] = useState(false);
  const [bioDraft, setBioDraft] = useState('');
  const [savingBio, setSavingBio] = useState(false);

  const [selectedPostId, setSelectedPostId] = useState(null);

  const isOwnProfile = Boolean(
    user && username && user.username.toLowerCase() === username.toLowerCase()
  );

  // Reset tab when switching between profiles
  useEffect(() => {
    setActiveTab('posts');
    setEditingBio(false);
    setSelectedPostId(null);
  }, [username]);

  // Load profile header
  useEffect(() => {
    let active = true;
    async function loadProfile() {
      setProfileLoading(true);
      setProfileError('');
      try {
        const data = await fetchProfileRequest(username);
        if (active) {
          setProfile(data.profile);
          setBioDraft(data.profile.bio || '');
        }
      } catch (err) {
        if (active) setProfileError(getErrorMessage(err, 'Could not load profile.'));
      } finally {
        if (active) setProfileLoading(false);
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, [username]);

  // Load grid posts (authored or saved)
  const loadGridPosts = useCallback(async () => {
    setPostsLoading(true);
    try {
      const data =
        activeTab === 'saved'
          ? await fetchPostsRequest({ filter: 'saved', page: 1, limit: 50 })
          : await fetchPostsRequest({ filter: 'user', username, page: 1, limit: 50 });
      setPosts(data.posts);
    } catch {
      setPosts([]);
    } finally {
      setPostsLoading(false);
    }
  }, [activeTab, username]);

  useEffect(() => {
    if (!profileError) loadGridPosts();
  }, [loadGridPosts, profileError]);

  const handleSaveBio = async (e) => {
    e.preventDefault();
    setSavingBio(true);
    try {
      const data = await updateBioRequest(bioDraft);
      setProfile((prev) => (prev ? { ...prev, bio: data.profile.bio } : prev));
      setEditingBio(false);
      showToast('Bio updated.', 'success');
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not update bio.'), 'error');
    } finally {
      setSavingBio(false);
    }
  };

  const handleToggleLike = async (postId) => {
    try {
      const data = await toggleLikeRequest(postId);
      setPosts((prev) =>
        prev.map((post) =>
          post._id === postId
            ? { ...post, likes: data.likes, likesCount: data.likesCount }
            : post
        )
      );
      if (activeTab === 'posts') {
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                totalLikesReceived: Math.max(
                  0,
                  prev.totalLikesReceived + (data.liked ? 1 : -1)
                ),
              }
            : prev
        );
      }
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not update like.'), 'error');
    }
  };

  const handleToggleSave = async (postId) => {
    try {
      const data = await toggleSaveRequest(postId);
      setPosts((prev) => {
        if (activeTab === 'saved' && !data.saved) {
          return prev.filter((item) => item._id !== postId);
        }
        return prev.map((post) =>
          post._id === postId ? { ...post, saved: data.saved } : post
        );
      });
      if (activeTab === 'saved' && !data.saved) {
        setSelectedPostId(null);
      }
      showToast(data.saved ? 'Saved to bookmarks.' : 'Removed from saved.', 'info');
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not update saved state.'), 'error');
    }
  };

  const handleAddComment = async (postId, text) => {
    const data = await addCommentRequest(postId, text);
    setPosts((prev) =>
      prev.map((post) =>
        post._id === postId
          ? {
              ...post,
              comments: [...post.comments, data.comment],
              commentsCount: data.commentsCount,
            }
          : post
      )
    );
  };

  const handleDeleteComment = async (postId, commentId) => {
    const data = await deleteCommentRequest(postId, commentId);
    setPosts((prev) =>
      prev.map((post) =>
        post._id === postId
          ? {
              ...post,
              comments: post.comments.filter((c) => c._id !== commentId),
              commentsCount: data.commentsCount,
            }
          : post
      )
    );
  };

  const selectedPost = selectedPostId
    ? posts.find((item) => item._id === selectedPostId) || null
    : null;

  return (
    <div className="app-shell">
      <Sidebar />
      <Navbar />

      <div className="profile-layout">
        <main className="profile-container">
          {profileLoading ? (
            <div className="profile-center-state">
              <Spinner size="md" />
            </div>
          ) : profileError ? (
            <div className="empty-state">
              <h3>Profile not found</h3>
              <p>{profileError}</p>
            </div>
          ) : (
            <>
              <section className="profile-header">
                <div className="profile-avatar-wrap">
                  <span className="avatar-ring profile-avatar-ring">
                    <span
                      className="avatar profile-avatar"
                      style={{ backgroundColor: getAvatarColor(profile.username) }}
                    >
                      {getInitials(profile.username)}
                    </span>
                  </span>
                </div>

                <div className="profile-info">
                  <div className="profile-top-row">
                    <h1 className="profile-username">{profile.username}</h1>
                    {isOwnProfile && !editingBio && (
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => {
                          setBioDraft(profile.bio || '');
                          setEditingBio(true);
                        }}
                      >
                        Edit Bio
                      </button>
                    )}
                  </div>

                  <div className="profile-stats">
                    <span>
                      <strong>{profile.postsCount}</strong>{' '}
                      {profile.postsCount === 1 ? 'post' : 'posts'}
                    </span>
                    <span>
                      <strong>{profile.totalLikesReceived}</strong>{' '}
                      {profile.totalLikesReceived === 1 ? 'like' : 'likes'} received
                    </span>
                    <span className="profile-joined">
                      Joined {formatJoinDate(profile.createdAt)}
                    </span>
                  </div>

                  {editingBio ? (
                    <form className="profile-bio-form" onSubmit={handleSaveBio}>
                      <textarea
                        value={bioDraft}
                        onChange={(e) => setBioDraft(e.target.value)}
                        placeholder="Write a short bio..."
                        maxLength={160}
                        rows={2}
                      />
                      <div className="profile-bio-form__footer">
                        <span className="profile-bio-count">{bioDraft.length}/160</span>
                        <div className="profile-bio-form__actions">
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={() => setEditingBio(false)}
                            disabled={savingBio}
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="btn btn--primary btn--sm"
                            disabled={savingBio}
                          >
                            {savingBio ? 'Saving...' : 'Save'}
                          </button>
                        </div>
                      </div>
                    </form>
                  ) : profile.bio ? (
                    <p className="profile-bio">{profile.bio}</p>
                  ) : (
                    isOwnProfile && (
                      <p className="profile-bio is-muted">
                        Add a short bio to tell the community about yourself.
                      </p>
                    )
                  )}
                </div>
              </section>

              <div className="profile-tabs" role="tablist" aria-label="Profile sections">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'posts'}
                  className={`profile-tab ${activeTab === 'posts' ? 'is-active' : ''}`}
                  onClick={() => setActiveTab('posts')}
                >
                  <GridIcon size={16} />
                  <span>Posts</span>
                </button>

                {isOwnProfile && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'saved'}
                    className={`profile-tab ${activeTab === 'saved' ? 'is-active' : ''}`}
                    onClick={() => setActiveTab('saved')}
                  >
                    <BookmarkIcon size={16} />
                    <span>Saved</span>
                  </button>
                )}
              </div>

              {postsLoading ? (
                <div className="profile-center-state">
                  <Spinner size="md" />
                </div>
              ) : posts.length === 0 ? (
                <div className="empty-state">
                  <h3>
                    {activeTab === 'saved'
                      ? 'No saved posts yet'
                      : 'No posts yet'}
                  </h3>
                  <p>
                    {activeTab === 'saved'
                      ? 'Tap the bookmark icon on any post to save it here.'
                      : isOwnProfile
                      ? 'Share your first photo or thought from the feed.'
                      : `${profile.username} has not shared any posts yet.`}
                  </p>
                </div>
              ) : (
                <div className="profile-grid">
                  {posts.map((post) => {
                    const img = resolveMediaUrl(post.image);
                    return (
                      <button
                        key={post._id}
                        type="button"
                        className={`profile-tile ${img ? '' : 'profile-tile--text'}`}
                        onClick={() => setSelectedPostId(post._id)}
                        aria-label={`Open post by ${post.username}`}
                      >
                        {img ? (
                          <img src={img} alt={post.text || `Post by ${post.username}`} loading="lazy" />
                        ) : (
                          <span className="profile-tile__caption">{post.text}</span>
                        )}
                        <span className="profile-tile__overlay" aria-hidden="true">
                          <span>
                            <HeartIcon size={18} filled /> {post.likesCount}
                          </span>
                          <span>
                            <CommentIcon size={18} /> {post.commentsCount}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      <BottomNav />

      {selectedPost && (
        <ImageLightbox
          post={selectedPost}
          onClose={() => setSelectedPostId(null)}
          onToggleLike={handleToggleLike}
          onToggleSave={handleToggleSave}
          onAddComment={handleAddComment}
          onDeleteComment={handleDeleteComment}
        />
      )}
    </div>
  );
}
