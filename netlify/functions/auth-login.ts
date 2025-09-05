import type { Handler } from "@netlify/functions"
import { setSessionCookie } from "./_session"
import { createRemoteJWKSet, jwtVerify, JWTPayload } from 'jose'

export const handler: Handler = async (event) => {
  try {
    if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method not allowed' }
    const body = event.body ? JSON.parse(event.body) : {}
    const { cpf, password, stack_token } = body as { cpf?: string; password?: string; stack_token?: string }

    // Flow A: Stack Auth token
    if (stack_token && process.env.STACK_AUTH_JWKS_URL) {
      try {
        const JWKS = createRemoteJWKSet(new URL(process.env.STACK_AUTH_JWKS_URL))
        const { payload } = await jwtVerify(stack_token, JWKS)
        const pl = payload as JWTPayload & Record<string, unknown>
        const user = {
          id: String(pl.sub || '1'),
          name: String((pl['name'] as string) || (pl['email'] as string) || 'Usuário'),
          role: String((pl['role'] as string) || 'colaborador'),
        }
        const cookie = setSessionCookie(user)
        return { statusCode: 200, headers: { 'Set-Cookie': cookie, 'content-type': 'application/json' }, body: JSON.stringify({ user }) }
      } catch {
        return { statusCode: 401, body: JSON.stringify({ error: 'invalid stack token' }) }
      }
    }

    // Flow B: CPF + senha (dummy)
    if (!cpf || !password) return { statusCode: 400, body: JSON.stringify({ error: 'cpf and password required' }) }
    let role = 'colaborador'
    let name = 'Usuário'
    if (cpf === '000.000.000-00' && password === 'master123') { role = 'master'; name = 'Master Admin' }
    else if (cpf === '111.111.111-11' && password === 'gerente123') { role = 'gerente'; name = 'Gerente' }
    else if (password !== '123456') { return { statusCode: 401, body: JSON.stringify({ error: 'invalid credentials' }) } }

    const user = { id: '1', name, role }
    const cookie = setSessionCookie(user)
    return { statusCode: 200, headers: { 'Set-Cookie': cookie, 'content-type': 'application/json' }, body: JSON.stringify({ user }) }
  } catch (err) {
    console.error('auth-login error', err)
    return { statusCode: 500, body: JSON.stringify({ error: 'Internal error' }) }
  }
}

