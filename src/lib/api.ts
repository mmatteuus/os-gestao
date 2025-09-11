export const API_BASE = import.meta.env.PROD ? '/.netlify/functions' : '/api'

export function apiUrl(path: string) {
  if (!path) return API_BASE + '/'
  const p = path.startsWith('/') ? path.slice(1) : path
  return `${API_BASE}/${p}`
}

export function apiFetch(path: string, init?: RequestInit) {
  return fetch(apiUrl(path), init)
}

