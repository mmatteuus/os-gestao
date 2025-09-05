import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import Produtos from '../pages/Produtos'

const fetchSpy = vi.fn()

describe('Produtos page - CRUD buttons', () => {
  beforeEach(() => {
    // @ts-expect-error test stub
    vi.stubGlobal('fetch', fetchSpy)
    fetchSpy.mockReset()
    fetchSpy.mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString()
      if (url.includes('/.netlify/functions/products')) {
        const method = (init?.method || 'GET').toUpperCase()
        if (method === 'GET') {
          return { ok: true, json: async () => ({ data: [] }) } as Response
        }
        if (method === 'POST') {
          return { ok: true, json: async () => ({ data: { id: 201, name: 'Produto T', description: '', price: 9.9 } }) } as Response
        }
        if (method === 'PUT') {
          return { ok: true, json: async () => ({ data: { id: 201 } }) } as Response
        }
        if (method === 'DELETE') {
          return { ok: true, json: async () => ({}) } as Response
        }
      }
      return { ok: false, json: async () => ({}) } as Response
    })
  })
  afterEach(() => {
    // @ts-expect-error test stub
    vi.unstubAllGlobals()
  })

  test('create -> edit -> delete product flow', async () => {
    render(<Produtos />)
    // create
    fireEvent.click(screen.getByRole('button', { name: /novo produto/i }))
    const dialog = await screen.findByRole('dialog')
    const di = within(dialog)
    const textboxes = di.getAllByRole('textbox')
    fireEvent.change(textboxes[0], { target: { value: 'Produto Teste' } })
    fireEvent.change(textboxes[1], { target: { value: 'Desc' } })
    const spins = di.getAllByRole('spinbutton')
    fireEvent.change(spins[0], { target: { value: '19.9' } })
    fireEvent.change(spins[1], { target: { value: '10.0' } })
    fireEvent.click(di.getByRole('button', { name: /salvar/i }))

    await waitFor(() => expect(screen.getByText('Produto Teste')).toBeTruthy())
    expect(fetchSpy).toHaveBeenCalledWith(expect.stringContaining('/.netlify/functions/products'), expect.objectContaining({ method: 'POST' }))

    // edit
    const editBtn = screen.getByRole('button', { name: /editar produto/i })
    fireEvent.click(editBtn)
    const dialogEdit = await screen.findByRole('dialog')
    const dei = within(dialogEdit)
    const edits = dei.getAllByRole('textbox')
    fireEvent.change(edits[0], { target: { value: 'Produto Editado' } })
    fireEvent.click(dei.getByRole('button', { name: /salvar/i }))
    await waitFor(() => expect(screen.getByText('Produto Editado')).toBeTruthy())
    // update pode ser apenas local se o item inicial não tiver serverId

    // delete
    const delBtn = screen.getByRole('button', { name: /remover produto/i })
    fireEvent.click(delBtn)
    fireEvent.click(await screen.findByRole('button', { name: /remover/i }))
    await waitFor(() => expect(screen.queryByText('Produto Editado')).toBeNull())
    expect(fetchSpy).toHaveBeenCalledWith(expect.stringContaining('/.netlify/functions/products'), expect.objectContaining({ method: 'DELETE' }))
  })
})
