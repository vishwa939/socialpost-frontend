import axiosClient from '../../../shared/api/axiosClient.js';

export async function signupRequest(payload) {
  const { data } = await axiosClient.post('/auth/signup', payload);
  return data;
}

export async function loginRequest(payload) {
  const { data } = await axiosClient.post('/auth/login', payload);
  return data;
}

export async function getMeRequest() {
  const { data } = await axiosClient.get('/auth/me');
  return data;
}
