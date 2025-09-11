import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { test, expect } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import Login from '../pages/Login'
import { AuthProvider } from '../contexts/AuthContext'

test('Login form renders and allows submitting with valid credentials', async () => {
	render(
		<AuthProvider>
			<MemoryRouter initialEntries={["/login"]}>
				<Routes>
					<Route path="/login" element={<Login />} />
				</Routes>
			</MemoryRouter>
		</AuthProvider>
	)

	const cpfInput = screen.getByLabelText(/cpf/i)
	const passwordInput = screen.getByLabelText(/senha/i)
	const submit = screen.getByRole('button', { name: /^entrar$/i })

	fireEvent.change(cpfInput, { target: { value: '000.000.000-00' } })
	fireEvent.change(passwordInput, { target: { value: '123456' } })

	fireEvent.click(submit)

	// após login mock, o navigate redireciona; espera que não haja mensagem de erro
	await waitFor(() => {
		const error = screen.queryByText(/cpf ou senha inválidos/i)
		expect(error).toBeNull()
	})
})

test('Login shows error on invalid credentials', async () => {
	render(
		<AuthProvider>
			<MemoryRouter initialEntries={["/login"]}>
				<Routes>
					<Route path="/login" element={<Login />} />
				</Routes>
			</MemoryRouter>
		</AuthProvider>
	)

	const cpfInput = screen.getByLabelText(/cpf/i)
	const passwordInput = screen.getByLabelText(/senha/i)
	const submit = screen.getByRole('button', { name: /^entrar$/i })

	fireEvent.change(cpfInput, { target: { value: '000.000.000-00' } })
	fireEvent.change(passwordInput, { target: { value: 'wrongpass' } })
	fireEvent.click(submit)

	await waitFor(() => {
		expect(screen.getByText(/cpf ou senha inválidos/i)).toBeTruthy()
	})
})

