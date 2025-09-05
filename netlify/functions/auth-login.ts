import type { Handler } from "@netlify/functions"
import { setSessionCookie } from "./_session"

export const handler: Handler = async (event) => {
  try {
    if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method not allowed' }
    const body = event.body ? JSON.parse(event.body) : {}
    const { cpf, password } = body as { cpf?: string; password?: string }
    if (!cpf || !password) return { statusCode: 400, body: JSON.stringify({ error: 'cpf and password required' }) }

    // Dummy auth: use simple mapping only for skeleton
    let role = 'colaborador'
    let name = 'Usuário'
    if (cpf === '000.000.000-00' && password === 'master123') { role = 'master'; name = 'Master Admin' }
    else if (cpf === '111.111.111-11' && password === 'gerente123') { role = 'gerente'; name = 'Gerente' }
    else if (password !== '123456') { return { statusCode: 401, body: JSON.stringify({ error: 'invalid credentials' }) } }

    const user = { id: '1', name, role }
    const cookie = setSessionCookie(user)
    return {
      statusCode: 200,
      headers: { 'Set-Cookie': cookie, 'content-type': 'application/json' },
      body: JSON.stringify({ user })
    }
  } catch (err) {
    console.error('auth-login error', err)
    return { statusCode: 500, body: JSON.stringify({ error: 'Internal error' }) }
  }
}

