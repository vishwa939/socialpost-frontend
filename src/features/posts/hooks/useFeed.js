import { useCallback, useEffect, useRef, useState } from 'react';
import {
  addCommentRequest,
  createPostRequest,
  deleteCommentRequest,
  deletePostRequest,
  fetchPostsRequest,
  toggleLikeRequest,
  toggleSaveRequest,
  updatePostRequest,
} from '../api/postsApi.js';
import { getErrorMessage } from '../../../shared/api/axiosClient.js';
import { useAuth } from '../../auth/context/AuthContext.jsx';
import { useToast } from '../../../shared/context/ToastContext.jsx';

const PAGE_SIZE = 10;

export function useFeed() {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPosts, setTotalPosts] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [filter, setFilter] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const requestIdRef = useRef(0);
  const likingIdsRef = useRef(new Set());
  const savingIdsRef = useRef(new Set());

  // Debounce search queries to avoid spamming the backend
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Reset to "all" if user logs out while viewing "mine"
  useEffect(() => {
    if (!isAuthenticated && filter === 'mine') {
      setFilter('all');
    }
  }, [isAuthenticated, filter]);

  const loadFeed = useCallback(
    async ({ targetPage = 1, append = false } = {}) => {
      // Avoid firing a 401 request when transitioning out of "mine" on logout
      if (filter === 'mine' && !isAuthenticated) {
        return;
      }

      const requestId = ++requestIdRef.current;

      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError('');

      try {
        const data = await fetchPostsRequest({
          page: targetPage,
          limit: PAGE_SIZE,
          filter,
          search: debouncedSearch,
        });

        // Ignore stale out-of-order responses
        if (requestId !== requestIdRef.current) return;

        setPosts((prev) => {
          if (!append) return data.posts;
          const existingIds = new Set(prev.map((p) => p._id));
          const uniqueNext = data.posts.filter((p) => !existingIds.has(p._id));
          return [...prev, ...uniqueNext];
        });
        setPage(data.pagination.page);
        setTotalPosts(data.pagination.totalPosts);
        setHasMore(data.pagination.hasMore);
      } catch (err) {
        if (requestId !== requestIdRef.current) return;
        setError(getErrorMessage(err, 'Failed to load feed.'));
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [filter, debouncedSearch, isAuthenticated]
  );

  useEffect(() => {
    loadFeed({ targetPage: 1, append: false });
  }, [loadFeed]);

  const loadMore = useCallback(() => {
    if (loadingMore || !hasMore) return;
    loadFeed({ targetPage: page + 1, append: true });
  }, [loadingMore, hasMore, page, loadFeed]);

  const createPost = useCallback(
    async (formData) => {
      const data = await createPostRequest(formData);
      if (filter !== 'popular' && !debouncedSearch) {
        setPosts((prev) => [data.post, ...prev]);
        setTotalPosts((prev) => prev + 1);
      } else {
        loadFeed({ targetPage: 1, append: false });
      }
      showToast('Post published!', 'success');
      return data.post;
    },
    [filter, debouncedSearch, loadFeed, showToast]
  );

  const updatePost = useCallback(
    async (postId, text) => {
      const data = await updatePostRequest(postId, text);
      setPosts((prev) =>
        prev.map((item) => (item._id === postId ? data.post : item))
      );
      showToast('Post updated.', 'success');
      return data.post;
    },
    [showToast]
  );

  const deletePost = useCallback(
    async (postId) => {
      await deletePostRequest(postId);
      setPosts((prev) => prev.filter((item) => item._id !== postId));
      setTotalPosts((prev) => Math.max(0, prev - 1));
      showToast('Post deleted.', 'info');
    },
    [showToast]
  );

  // Optimistic like toggle with per-post in-flight guard against rapid double-clicks
  const toggleLike = useCallback(
    async (postId) => {
      if (!user || likingIdsRef.current.has(postId)) return;
      likingIdsRef.current.add(postId);

      const username = user.username;
      let previousSnapshot = null;

      setPosts((prev) =>
        prev.map((post) => {
          if (post._id !== postId) return post;
          previousSnapshot = post;
          const alreadyLiked = post.likes.includes(username);
          const nextLikes = alreadyLiked
            ? post.likes.filter((name) => name !== username)
            : [...post.likes, username];
          return {
            ...post,
            likes: nextLikes,
            likesCount: nextLikes.length,
          };
        })
      );

      try {
        const data = await toggleLikeRequest(postId);
        setPosts((prev) =>
          prev.map((post) =>
            post._id === postId
              ? { ...post, likes: data.likes, likesCount: data.likesCount }
              : post
          )
        );
      } catch (err) {
        if (previousSnapshot) {
          setPosts((prev) =>
            prev.map((post) => (post._id === postId ? previousSnapshot : post))
          );
        }
        showToast(getErrorMessage(err, 'Could not update like.'), 'error');
      } finally {
        likingIdsRef.current.delete(postId);
      }
    },
    [user, showToast]
  );

  const toggleSave = useCallback(
    async (postId) => {
      if (!user || savingIdsRef.current.has(postId)) return;
      savingIdsRef.current.add(postId);

      let prevSaved = false;
      setPosts((prev) =>
        prev.map((post) => {
          if (post._id !== postId) return post;
          prevSaved = Boolean(post.saved);
          return { ...post, saved: !prevSaved };
        })
      );

      try {
        const data = await toggleSaveRequest(postId);
        setPosts((prev) => {
          if (filter === 'saved' && !data.saved) {
            return prev.filter((item) => item._id !== postId);
          }
          return prev.map((post) =>
            post._id === postId ? { ...post, saved: data.saved } : post
          );
        });
        if (filter === 'saved' && !data.saved) {
          setTotalPosts((prev) => Math.max(0, prev - 1));
        }
        showToast(data.saved ? 'Saved to bookmarks.' : 'Removed from saved.', 'info');
      } catch (err) {
        setPosts((prev) =>
          prev.map((post) =>
            post._id === postId ? { ...post, saved: prevSaved } : post
          )
        );
        showToast(getErrorMessage(err, 'Could not save post.'), 'error');
      } finally {
        savingIdsRef.current.delete(postId);
      }
    },
    [user, filter, showToast]
  );

  const addComment = useCallback(async (postId, text) => {
    const data = await addCommentRequest(postId, text);
    setPosts((prev) =>
      prev.map((post) => {
        if (post._id !== postId) return post;
        const nextComments = [...post.comments, data.comment];
        return {
          ...post,
          comments: nextComments,
          commentsCount: data.commentsCount,
        };
      })
    );
    return data.comment;
  }, []);

  const deleteComment = useCallback(
    async (postId, commentId) => {
      const data = await deleteCommentRequest(postId, commentId);
      setPosts((prev) =>
        prev.map((post) => {
          if (post._id !== postId) return post;
          const nextComments = post.comments.filter((c) => c._id !== commentId);
          return {
            ...post,
            comments: nextComments,
            commentsCount: data.commentsCount,
          };
        })
      );
      showToast('Comment removed.', 'info');
    },
    [showToast]
  );

  return {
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
    reload: () => loadFeed({ targetPage: 1, append: false }),
    loadMore,
    createPost,
    updatePost,
    deletePost,
    toggleLike,
    toggleSave,
    addComment,
    deleteComment,
  };
}
