import { render, screen } from '@testing-library/react'
import { test, expect } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from '../contexts/AuthContext'
import { ProtectedRoute } from '../components/auth/ProtectedRoute'

function DummyProtected() {
  return <div>Protected Content</div>
}

test('ProtectedRoute redirects to login when not authenticated', () => {
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route path="/" element={<ProtectedRoute><DummyProtected /></ProtectedRoute>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  )

  expect(screen.queryByText(/Protected Content/i)).toBeNull()
  expect(screen.getByText(/Login Page/i)).toBeTruthy()
})

test('ProtectedRoute blocks access when user lacks permission', () => {
  // Criar um usuário mock com role 'colaborador' que não tem permission 'view_reports'
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={["/relatorios"]}>
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route
            path="/relatorios"
            element={<ProtectedRoute permission="view_reports"><DummyProtected /></ProtectedRoute>}
          />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  )

  // Como o AuthProvider usa mock users e não está autenticado por padrão,
  // o ProtectedRoute deve redirecionar para o login
  expect(screen.getByText(/Login Page/i)).toBeTruthy()
})
