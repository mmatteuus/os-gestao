import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import Servicos from '../pages/Servicos'

const fetchSpy = vi.fn()

describe('Serviços page - CRUD buttons', () => {
  beforeEach(() => {
    // @ts-expect-error test stub
    vi.stubGlobal('fetch', fetchSpy)
    fetchSpy.mockReset()
    fetchSpy.mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString()
      if (url.includes('/.netlify/functions/services')) {
        const method = (init?.method || 'GET').toUpperCase()
        if (method === 'GET') return { ok: true, json: async () => ({ data: [] }) } as Response
        if (method === 'POST') return { ok: true, json: async () => ({ data: { id: 301, name: 'Serv T', description: '', price: 10 } }) } as Response
        if (method === 'PUT') return { ok: true, json: async () => ({ data: { id: 301 } }) } as Response
        if (method === 'DELETE') return { ok: true, json: async () => ({}) } as Response
      }
      return { ok: false, json: async () => ({}) } as Response
    })
  })
  afterEach(() => {
    // @ts-expect-error test stub
    vi.unstubAllGlobals()
  })

  test('create/edit/delete service flow', async () => {
    render(<Servicos />)

    fireEvent.click(screen.getByRole('button', { name: /novo servi/i }))
    // Aguarda e escopa dentro do diálogo
    const dialog = await screen.findByRole('dialog')
    const di = within(dialog)
    const inputs = di.getAllByRole('textbox')
    fireEvent.change(inputs[0], { target: { value: 'Serviço Teste' } })
    fireEvent.change(inputs[1], { target: { value: 'Desc' } })
    // preço pode ser spinbutton dependendo da versão do jsdom
    const priceInput = di.queryByRole('spinbutton') || inputs[2]
    fireEvent.change(priceInput as HTMLElement, { target: { value: '55' } })
    fireEvent.click(di.getByRole('button', { name: /salvar/i }))

    await waitFor(() => expect(screen.getByText('Serviço Teste')).toBeTruthy())
    expect(fetchSpy).toHaveBeenCalledWith(expect.stringContaining('/.netlify/functions/services'), expect.objectContaining({ method: 'POST' }))

    const editBtns = screen.getAllByRole('button', { name: /editar servi/i })
    const editBtn = editBtns[editBtns.length - 1]
    fireEvent.click(editBtn)
    const dialogEdit = await screen.findByRole('dialog')
    const dei = within(dialogEdit)
    const inputsEdit = dei.getAllByRole('textbox')
    fireEvent.change(inputsEdit[0], { target: { value: 'Serviço Editado' } })
    fireEvent.click(screen.getByRole('button', { name: /salvar/i }))
    await waitFor(() => expect(screen.getByText('Serviço Editado')).toBeTruthy())

    const delBtns = screen.getAllByRole('button', { name: /remover servi/i })
    fireEvent.click(delBtns[delBtns.length - 1])
    fireEvent.click(await screen.findByRole('button', { name: /remover/i }))
    await waitFor(() => {
      // garante que houve tentativa de deletar
      expect(
        fetchSpy.mock.calls.some(
          (c) => String(c[0]).includes('/.netlify/functions/services') && (c[1] as RequestInit | undefined)?.method === 'DELETE'
        )
      ).toBe(true)
    })
  })
})
