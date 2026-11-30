import { apiRequest } from './apiClient'

export const interactionService = {
  toggleLike: (publicationId) => apiRequest(`/api/publications/${publicationId}/likes`, { method: 'POST' }),
  listComments: (publicationId) => apiRequest(`/api/publications/${publicationId}/comments`),
  comment: (publicationId, text) => apiRequest(`/api/publications/${publicationId}/comments`, { method: 'POST', body: { text } }),
  deleteComment: (publicationId, commentId) => apiRequest(`/api/publications/${publicationId}/comments/${commentId}`, { method: 'DELETE' }),
}
