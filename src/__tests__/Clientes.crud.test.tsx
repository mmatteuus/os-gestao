import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import Clientes from '../pages/Clientes'

// Stub fetch for Netlify Functions endpoints
const fetchSpy = vi.fn()

describe('Clientes page - CRUD buttons', () => {
  beforeEach(() => {
    // @ts-expect-error test stub
    vi.stubGlobal('fetch', fetchSpy)
    fetchSpy.mockReset()
    fetchSpy.mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString()
      if (url.includes('/.netlify/functions/clients')) {
        const method = (init?.method || 'GET').toUpperCase()
        if (method === 'GET') {
          return { ok: true, json: async () => ({ data: [] }) } as Response
        }
        if (method === 'POST') {
          return { ok: true, json: async () => ({ data: { id: 101, name: 'Novo', email: null, phone: null, address: null } }) } as Response
        }
        if (method === 'PUT') {
          return { ok: true, json: async () => ({ data: { id: 101 } }) } as Response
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

  test('creates a new client via dialog and save button', async () => {
    render(<Clientes />)

    const newBtn = screen.getByRole('button', { name: /novo cliente/i })
    fireEvent.click(newBtn)

    const dialog = await screen.findByRole('dialog')
    const di = within(dialog)
    const tbs = di.getAllByRole('textbox')
    fireEvent.change(tbs[0], { target: { value: 'Cliente Teste' } })
    fireEvent.change(tbs[1], { target: { value: 'cli@teste.com' } })
    fireEvent.click(di.getByRole('button', { name: /salvar/i }))

    await waitFor(() => {
      expect(screen.getByText('Cliente Teste')).toBeTruthy()
    })
    expect(fetchSpy).toHaveBeenCalledWith(expect.stringContaining('/.netlify/functions/clients'), expect.objectContaining({ method: 'POST' }))
  })

  test('edits an existing client via edit button', async () => {
    // seed initial state by creating first
    render(<Clientes />)
    fireEvent.click(screen.getByRole('button', { name: /novo cliente/i }))
    const dialog = await screen.findByRole('dialog')
    const di = within(dialog)
    const tbs = di.getAllByRole('textbox')
    fireEvent.change(tbs[0], { target: { value: 'Cliente A' } })
    fireEvent.click(di.getByRole('button', { name: /salvar/i }))
    await screen.findByText('Cliente A')

    // click edit on first row
    const editBtn = screen.getAllByRole('button', { name: /editar cliente/i })[0]
    fireEvent.click(editBtn)

    const dialogEdit = await screen.findByRole('dialog')
    const dei = within(dialogEdit)
    const tbsEdit = dei.getAllByRole('textbox')
    fireEvent.change(tbsEdit[0], { target: { value: 'Cliente A Editado' } })
    fireEvent.click(dei.getByRole('button', { name: /salvar/i }))

    await waitFor(() => {
      expect(screen.getByText('Cliente A Editado')).toBeTruthy()
    })
  })

  test('removes a client via delete flow', async () => {
    render(<Clientes />)
    fireEvent.click(screen.getByRole('button', { name: /novo cliente/i }))
    const dialog = await screen.findByRole('dialog')
    const di = within(dialog)
    const tbs = di.getAllByRole('textbox')
    fireEvent.change(tbs[0], { target: { value: 'Cliente X' } })
    fireEvent.click(di.getByRole('button', { name: /salvar/i }))
    await screen.findByText('Cliente X')

    // open delete alert (ghost icon button)
    const deleteBtns = screen.getAllByRole('button', { name: /remover cliente/i })
    fireEvent.click(deleteBtns[deleteBtns.length - 1])

    // confirm
    const remover = await screen.findByRole('button', { name: /remover/i })
    fireEvent.click(remover)

    await waitFor(() => {
      expect(screen.queryByText('Cliente X')).toBeNull()
    })
    expect(fetchSpy).toHaveBeenCalledWith(expect.stringContaining('/.netlify/functions/clients'), expect.objectContaining({ method: 'DELETE' }))
  })
})
