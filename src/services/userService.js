import { apiRequest } from './apiClient'

export const userService = {
  getProfile: (id) => apiRequest(`/api/users/${id}`),
  updateProfile: (profile) => apiRequest('/api/users/me', { method: 'PATCH', body: {
    name: profile.name,
    city: profile.city,
    bio: profile.bio || '',
    skills: profile.skills || [],
    avatar: profile.avatar || '',
  } }),
  getUserPublications: (id) => apiRequest(`/api/users/${id}/publications`),
}
