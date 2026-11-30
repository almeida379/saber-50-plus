import { apiRequest } from './apiClient'

export const activityService = {
  listMine: () => apiRequest('/api/activities/me'),
  listReceived: () => apiRequest('/api/users/me/interactions'),
}
