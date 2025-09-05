import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import OrdensServico from '../pages/OrdensServico'
import { AuthProvider } from '../contexts/AuthContext'

const fetchSpy = vi.fn()

describe('Ordens de Serviço - key interactions', () => {
  beforeEach(() => {
    // @ts-expect-error test stub
    vi.stubGlobal('fetch', fetchSpy)
    fetchSpy.mockReset()
    fetchSpy.mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString()
      const method = (init?.method || 'GET').toUpperCase()
      if (url.includes('/.netlify/functions/orders')) {
        if (method === 'POST') return { ok: true, json: async () => ({ data: { id: 999 } }) } as Response
        if (method === 'PATCH') return { ok: true, json: async () => ({ data: { id: 1, total_value: 123.45 } }) } as Response
        return { ok: true, json: async () => ({ data: [] }) } as Response
      }
      if (url.includes('/.netlify/functions/order-items')) {
        if (method === 'GET') return { ok: true, json: async () => ({ data: [] }) } as Response
        return { ok: true, json: async () => ({}) } as Response
      }
      return { ok: false, json: async () => ({}) } as Response
    })
  })
  afterEach(() => {
    // @ts-expect-error test stub
    vi.unstubAllGlobals()
  })

  test('creates a new OS (Nova OS button)', async () => {
    render(
      <AuthProvider>
        <OrdensServico />
      </AuthProvider>
    )

    // Create OS
    fireEvent.click(screen.getByRole('button', { name: /nova os/i }))
    fireEvent.click(await screen.findByRole('button', { name: /criar/i }))

    await waitFor(() => {
      expect(screen.getAllByText(/novo cliente/i).length).toBeGreaterThan(0)
    })
    expect(fetchSpy).toHaveBeenCalledWith(expect.stringContaining('/.netlify/functions/orders'), expect.objectContaining({ method: 'POST' }))

    // created entry is added to list with label "Novo Cliente"
    await waitFor(() => {
      expect(screen.getAllByText(/novo cliente/i).length).toBeGreaterThan(0)
    })
  })
})
