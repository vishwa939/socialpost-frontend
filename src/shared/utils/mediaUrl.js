import { API_BASE_URL } from '../api/axiosClient.js';

export function resolveMediaUrl(relativePath) {
  if (!relativePath) return null;
  if (/^https?:\/\//i.test(relativePath) || relativePath.startsWith('data:')) {
    return relativePath;
  }
  const normalized = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;
  return `${API_BASE_URL}${normalized}`;
}
