import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext.jsx';
import { useToast } from '../../../shared/context/ToastContext.jsx';
import { getErrorMessage } from '../../../shared/api/axiosClient.js';
import { resolveMediaUrl } from '../../../shared/utils/mediaUrl.js';
import {
  addCommentRequest,
  deleteCommentRequest,
  fetchPostsRequest,
  toggleLikeRequest,
  toggleSaveRequest,
} from '../../posts/api/postsApi.js';
import { fetchProfileRequest } from '../api/profileApi.js';
import Sidebar from '../../../shared/components/Sidebar.jsx';
import Navbar from '../../../shared/components/Navbar.jsx';
import BottomNav from '../../../shared/components/BottomNav.jsx';
import Avatar from '../../../shared/components/Avatar.jsx';
import ImageLightbox from '../../posts/components/ImageLightbox.jsx';
import EditProfileModal from '../components/EditProfileModal.jsx';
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
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState('');

  const [activeTab, setActiveTab] = useState('posts');
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState(null);

  const isOwnProfile = Boolean(
    user && username && user.username.toLowerCase() === username.toLowerCase()
  );

  // Reset tab when switching between profiles
  useEffect(() => {
    setActiveTab('posts');
    setEditModalOpen(false);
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
        if (active) setProfile(data.profile);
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

  const handleProfileSaved = (updatedProfile, { avatarOnly }) => {
    const previousUsername = profile?.username;
    setProfile((prev) => (prev ? { ...prev, ...updatedProfile } : updatedProfile));
    updateUser({
      username: updatedProfile.username,
      displayName: updatedProfile.displayName,
      avatar: updatedProfile.avatar,
      bio: updatedProfile.bio,
    });

    if (avatarOnly) {
      showToast(updatedProfile.avatar ? 'Profile photo updated.' : 'Profile photo removed.', 'success');
      setPosts((prev) =>
        prev.map((post) =>
          String(post.author) === String(updatedProfile.id)
            ? { ...post, authorAvatar: updatedProfile.avatar }
            : post
        )
      );
      return;
    }

    showToast('Profile updated!', 'success');
    if (previousUsername && updatedProfile.username !== previousUsername) {
      navigate(`/profile/${updatedProfile.username}`, { replace: true });
    } else {
      loadGridPosts();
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
                  <Avatar
                    username={profile.username}
                    src={profile.avatar}
                    size="profile"
                    ring
                  />
                </div>

                <div className="profile-info">
                  <div className="profile-top-row">
                    <h1 className="profile-username">{profile.username}</h1>
                    {isOwnProfile && (
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => setEditModalOpen(true)}
                      >
                        Edit Profile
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

                  {profile.displayName && (
                    <p className="profile-display-name">{profile.displayName}</p>
                  )}

                  {profile.bio ? (
                    <p className="profile-bio">{profile.bio}</p>
                  ) : (
                    isOwnProfile && (
                      <p className="profile-bio is-muted">
                        Click Edit Profile to add a photo, display name, or bio.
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
                  <h3>{activeTab === 'saved' ? 'No saved posts yet' : 'No posts yet'}</h3>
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

      <EditProfileModal
        isOpen={editModalOpen}
        profile={profile}
        onClose={() => setEditModalOpen(false)}
        onSaved={handleProfileSaved}
      />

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
