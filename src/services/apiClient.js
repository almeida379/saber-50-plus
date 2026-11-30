const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
export const isDemoMode = import.meta.env.VITE_AUTH_MODE === 'demo'
export const isApiMode = !isDemoMode

let csrfToken = ''
let csrfHeaderName = 'X-CSRF-TOKEN'
let csrfRequest = null

async function loadCsrfToken(force = false) {
  if (force) {
    csrfToken = ''
    csrfRequest = null
  }
  if (csrfToken) return csrfToken
  if (!csrfRequest) {
    csrfRequest = fetch(`${API_BASE_URL}/api/auth/csrf`, {
      credentials: 'include',
      headers: { Accept: 'application/json' },
    }).then(async (response) => {
      const data = await response.json().catch(() => null)
      if (!response.ok || !data?.token) throw new Error('Não foi possível iniciar uma sessão segura. Tente novamente.')
      csrfToken = data.token
      csrfHeaderName = data.headerName || 'X-CSRF-TOKEN'
      return csrfToken
    }).finally(() => { csrfRequest = null })
  }
  return csrfRequest
}

export async function refreshCsrfToken() {
  return loadCsrfToken(true)
}

export async function apiRequest(path, { method = 'GET', body, headers = {} } = {}) {
  const normalizedMethod = method.toUpperCase()
  const requestHeaders = { Accept: 'application/json', ...headers }
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData
  if (body !== undefined && !isForm) requestHeaders['Content-Type'] = 'application/json'
  if (!['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(normalizedMethod)) {
    requestHeaders[csrfHeaderName] = await loadCsrfToken()
  }
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: normalizedMethod,
      headers: requestHeaders,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      credentials: 'include',
      cache: 'no-store',
    })
  } catch {
    throw new Error('Não foi possível conectar à API. Confira se o back-end está em execução.')
  }
  const data = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(data?.message || 'Não foi possível concluir a solicitação.')
    error.status = response.status
    error.fields = data?.fields || null
    throw error
  }
  return data
}
