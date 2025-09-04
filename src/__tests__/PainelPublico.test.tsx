import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { test, expect, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'

// Mock do cliente supabase usado pelo PainelPublico
vi.mock('../integrations/supabase/client', () => {
  return {
    supabase: {
      from: () => ({
        select: () => ({
          or: async () => ({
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
            error: null,
          }),
        }),
      }),
    },
  }
})

import PainelPublico from '../pages/PainelPublico'

test('PainelPublico returns mock results for a search term', async () => {
  render(
    <MemoryRouter>
      <PainelPublico />
    </MemoryRouter>
  )

  const input = screen.getByPlaceholderText(/Ex: 123 ou 'Manutenção sistema'/i)
  const button = screen.getByRole('button', { name: /buscar/i })

  fireEvent.change(input, { target: { value: 'Desenvolvimento' } })
  fireEvent.click(button)

  await waitFor(() => {
    expect(screen.getByText(/Desenvolvimento de Sistema Web/i)).toBeTruthy()
  })
})
