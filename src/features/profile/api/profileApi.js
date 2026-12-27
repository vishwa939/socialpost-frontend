import axiosClient from '../../../shared/api/axiosClient.js';

export async function fetchProfileRequest(username) {
  const { data } = await axiosClient.get(`/users/${encodeURIComponent(username)}`);
  return data;
}

export async function updateBioRequest(bio) {
  const { data } = await axiosClient.patch('/users/me/bio', { bio });
  return data;
}

export async function updateProfileRequest(payload) {
  const { data } = await axiosClient.patch('/users/me/profile', payload);
  return data;
}

export async function uploadAvatarRequest(file) {
  const formData = new FormData();
  formData.append('image', file);
  const { data } = await axiosClient.patch('/users/me/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function removeAvatarRequest() {
  const { data } = await axiosClient.delete('/users/me/avatar');
  return data;
}
