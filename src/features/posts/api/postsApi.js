import axiosClient from '../../../shared/api/axiosClient.js';

export async function fetchPostsRequest({
  page = 1,
  limit = 10,
  filter = 'all',
  search = '',
  username = '',
}) {
  const params = { page, limit, filter };
  if (search.trim()) params.search = search.trim();
  if (username.trim()) params.username = username.trim();
  const { data } = await axiosClient.get('/posts', { params });
  return data;
}

export async function createPostRequest(formData) {
  const { data } = await axiosClient.post('/posts', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function updatePostRequest(postId, text) {
  const { data } = await axiosClient.patch(`/posts/${postId}`, { text });
  return data;
}

export async function deletePostRequest(postId) {
  const { data } = await axiosClient.delete(`/posts/${postId}`);
  return data;
}

export async function toggleLikeRequest(postId) {
  const { data } = await axiosClient.patch(`/posts/${postId}/like`);
  return data;
}

export async function toggleSaveRequest(postId) {
  const { data } = await axiosClient.patch(`/posts/${postId}/save`);
  return data;
}

export async function addCommentRequest(postId, text) {
  const { data } = await axiosClient.post(`/posts/${postId}/comments`, { text });
  return data;
}

export async function deleteCommentRequest(postId, commentId) {
  const { data } = await axiosClient.delete(`/posts/${postId}/comments/${commentId}`);
  return data;
}
