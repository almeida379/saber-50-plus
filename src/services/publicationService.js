import { apiRequest } from './apiClient'

const toPayload = (publication) => ({
  type: publication.type,
  status: publication.status,
  title: publication.title,
  description: publication.description || '',
  objectives: publication.objectives || '',
  category: publication.category || '',
  city: publication.city || '',
  modality: publication.modality || 'Online',
  cover: publication.cover || '',
  offer: publication.offer || '',
  lessons: (publication.lessons || []).map(({ title, description, link }) => ({ title, description: description || '', link: link || '' })),
})

export const publicationService = {
  list: async (filters = {}) => {
    const params = new URLSearchParams(Object.entries({ page: 0, size: 100, ...filters }).filter(([, value]) => value !== '' && value !== null && value !== undefined))
    const result = await apiRequest(`/api/publications${params.size ? `?${params}` : ''}`)
    return result?.content || result || []
  },
  get: (id) => apiRequest(`/api/publications/${id}`),
  create: (publication) => apiRequest('/api/publications', { method: 'POST', body: toPayload(publication) }),
  update: (id, publication) => apiRequest(`/api/publications/${id}`, { method: 'PUT', body: toPayload(publication) }),
  remove: (id) => apiRequest(`/api/publications/${id}`, { method: 'DELETE' }),
}
