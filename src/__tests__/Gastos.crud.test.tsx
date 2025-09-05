import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import Gastos from '../pages/Gastos'

const fetchSpy = vi.fn()

describe('Gastos page - CRUD buttons', () => {
  beforeEach(() => {
    // @ts-expect-error test stub
    vi.stubGlobal('fetch', fetchSpy)
    fetchSpy.mockReset()
    fetchSpy.mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString()
      if (url.includes('/.netlify/functions/expenses')) {
        const method = (init?.method || 'GET').toUpperCase()
        if (method === 'GET') return { ok: true, json: async () => ({ data: [] }) } as Response
        if (method === 'POST') return { ok: true, json: async () => ({ data: { id: 401, description: 'Gasto T', category: 'Geral', expense_date: '2024-01-01', value: 1 } }) } as Response
        if (method === 'PUT') return { ok: true, json: async () => ({ data: { id: 401 } }) } as Response
        if (method === 'DELETE') return { ok: true, json: async () => ({}) } as Response
      }
      return { ok: false, json: async () => ({}) } as Response
    })
  })
  afterEach(() => {
    // @ts-expect-error test stub
    vi.unstubAllGlobals()
  })

  test('create/edit/delete expense flow', async () => {
    render(<Gastos />)

    fireEvent.click(screen.getByRole('button', { name: /novo gasto/i }))
    const dialog = await screen.findByRole('dialog')
    const di = within(dialog)
    const textboxes = di.getAllByRole('textbox')
    fireEvent.change(textboxes[0], { target: { value: 'Gasto Teste' } })
    fireEvent.change(textboxes[1], { target: { value: 'Geral' } })
    const valorInput = di.queryByRole('spinbutton') || textboxes[2]
    fireEvent.change(valorInput as HTMLElement, { target: { value: '12.34' } })
    fireEvent.click(di.getByRole('button', { name: /salvar/i }))

    await waitFor(() => expect(screen.getByText('Gasto Teste')).toBeTruthy())
    expect(fetchSpy).toHaveBeenCalledWith(expect.stringContaining('/.netlify/functions/expenses'), expect.objectContaining({ method: 'POST' }))

    // edit (primeiro registro)
    const editBtn = screen.getAllByRole('button', { name: /editar gasto/i })[0]
    fireEvent.click(editBtn)
    const dialogEdit = await screen.findByRole('dialog')
    const dei = within(dialogEdit)
    const tbs = dei.getAllByRole('textbox')
    fireEvent.change(tbs[0], { target: { value: 'Gasto Editado' } })
    fireEvent.click(dei.getByRole('button', { name: /salvar/i }))
    await waitFor(() => expect(screen.getByText('Gasto Editado')).toBeTruthy())
    // update pode ser apenas local se o item não tiver serverId

    // delete
    const delBtns = screen.getAllByRole('button', { name: /remover gasto/i })
    fireEvent.click(delBtns[delBtns.length - 1])
    fireEvent.click(await screen.findByRole('button', { name: /remover/i }))
    await waitFor(() => {
      expect(
        fetchSpy.mock.calls.some(
          (c) => String(c[0]).includes('/.netlify/functions/expenses') && (c[1] as RequestInit | undefined)?.method === 'DELETE'
        )
      ).toBe(true)
    })
  })
})
