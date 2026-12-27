import axiosClient from '../../../shared/api/axiosClient.js';

export async function fetchProfileRequest(username) {
  const { data } = await axiosClient.get(`/users/${encodeURIComponent(username)}`);
  return data;
}

export async function updateBioRequest(bio) {
  const { data } = await axiosClient.patch('/users/me/bio', { bio });
  return data;
}
