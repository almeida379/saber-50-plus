import { apiRequest } from './apiClient'

export const mediaService = {
  upload: async (file) => {
    const form = new FormData()
    form.append('file', file)
    const response = await apiRequest('/api/media', { method: 'POST', body: form })
    return response.url
  },
}
