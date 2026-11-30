import { apiRequest, refreshCsrfToken } from './apiClient'

async function authenticate(path, body) {
  const user = await apiRequest(path, { method: 'POST', body })
  await refreshCsrfToken()
  return user
}

export const authService = {
  signIn: (credentials) => authenticate('/api/auth/login', credentials),
  register: (profile) => authenticate('/api/auth/register', profile),
  requestPasswordReset: (email) => apiRequest('/api/auth/password-reset', { method: 'POST', body: { email } }),
  signOut: async () => { await apiRequest('/api/auth/logout', { method: 'POST' }); await refreshCsrfToken() },
  currentUser: () => apiRequest('/api/users/me'),
}
