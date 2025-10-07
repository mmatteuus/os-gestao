import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { test, expect, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import PainelPublico from '../pages/PainelPublico'
import { AccessibilityProvider } from '../contexts/AccessibilityContext'

const mockFetchData = {
  data: [
    {
      id: 1,
      titulo: 'Desenvolvimento de Sistema Web',
      descricao: 'Criação de sistema de gestão empresarial',
      total: 2500.0,
      created_at: '2024-01-15T10:00:00Z',
      cliente: { nome: 'Empresa ABC Ltda' },
    },
  ],
}

// @ts-expect-error stub global fetch for tests
vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
  const url = typeof input === 'string' ? input : input.toString()
  if (url.includes('/.netlify/functions/search-orders')) {
    return { ok: true, json: async () => mockFetchData } as Response
  }
  return { ok: false, json: async () => ({}) } as Response
}))

test('PainelPublico returns mock results for a search term', async () => {
  render(
    <AccessibilityProvider>
      <MemoryRouter>
        <PainelPublico />
      </MemoryRouter>
    </AccessibilityProvider>
  )

  const input = screen.getByPlaceholderText(/Pesquise por nome/i)
  const button = screen.getByRole('button', { name: /buscar/i })

  fireEvent.change(input, { target: { value: 'Desenvolvimento' } })
  fireEvent.click(button)

  await waitFor(() => {
    expect(screen.getByText(/Desenvolvimento de Sistema Web/i)).toBeTruthy()
  })
})

