import { apiRequest } from './apiClient'

export const enrollmentService = {
  listMine: () => apiRequest('/api/enrollments/me'),
  enroll: (publicationId) => apiRequest(`/api/publications/${publicationId}/enrollments`, { method: 'POST' }),
  cancel: (publicationId) => apiRequest(`/api/publications/${publicationId}/enrollments/me`, { method: 'DELETE' }),
  expressInterest: (publicationId) => apiRequest(`/api/publications/${publicationId}/interests`, { method: 'POST' }),
  removeInterest: (publicationId) => apiRequest(`/api/publications/${publicationId}/interests/me`, { method: 'DELETE' }),
}
