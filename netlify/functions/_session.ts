import type { HandlerEvent } from "@netlify/functions"
import crypto from "node:crypto"
import { createRemoteJWKSet, jwtVerify, JWTPayload } from 'jose'

function b64url(input: Buffer | string) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input)
  return buf.toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_")
}

function sign(payload: Record<string, unknown>, secret: string) {
  const header = { alg: "HS256", typ: "JWT" }
  const h = b64url(JSON.stringify(header))
  const p = b64url(JSON.stringify(payload))
  const data = `${h}.${p}`
  const sig = crypto.createHmac("sha256", secret).update(data).digest()
  return `${data}.${b64url(sig)}`
}

function verify(token: string, secret: string): Record<string, unknown> | null {
  try {
    const [h, p, s] = token.split(".")
    if (!h || !p || !s) return null
    const data = `${h}.${p}`
    const sig = crypto.createHmac("sha256", secret).update(data).digest()
    const ok = b64url(sig) === s
    if (!ok) return null
    const json = JSON.parse(Buffer.from(p, "base64").toString("utf8"))
    return json
  } catch {
    return null
  }
}

export function getSession(event: HandlerEvent): { user?: { id: string; name: string; role: string } } {
  const cookie = event.headers["cookie"] || event.headers["Cookie"]
  if (!cookie) return {}
  const m = /(?:^|; )session=([^;]+)/.exec(cookie)
  if (!m) return {}
  const token = decodeURIComponent(m[1])
  const secret = process.env.JWT_SECRET || "dev-secret"
  const payload = verify(token, secret)
  if (!payload) return {}
  const pl = payload as Record<string, unknown>
  const user = {
    id: String((pl.sub as string) || "1"),
    name: String((pl["name"] as string) || "Usuário"),
    role: String((pl["role"] as string) || "colaborador"),
  }
  return { user }
}

export async function getUserFromAuth(event: HandlerEvent): Promise<{ user?: { id: string; name: string; role: string } }> {
  const authz = (event.headers['authorization'] || event.headers['Authorization']) as string | undefined
  const bearer = authz && authz.startsWith('Bearer ') ? authz.slice('Bearer '.length).trim() : undefined
  const jwksUrl = process.env.STACK_AUTH_JWKS_URL
  if (bearer && jwksUrl) {
    try {
      const JWKS = createRemoteJWKSet(new URL(jwksUrl))
      const { payload } = await jwtVerify(bearer, JWKS)
      const pl = payload as JWTPayload & Record<string, unknown>
      const user = {
        id: String(pl.sub || '1'),
        name: String((pl['name'] as string) || (pl['email'] as string) || 'Usuário'),
        role: String((pl['role'] as string) || 'colaborador'),
      }
      return { user }
    } catch {
      // ignore and fallback
    }
  }
  return getSession(event)
}

export function setSessionCookie(user: { id: string; name: string; role: string }) {
  const secret = process.env.JWT_SECRET || "dev-secret"
  const token = sign({ sub: user.id, name: user.name, role: user.role }, secret)
  const isProd = process.env.NODE_ENV === "production"
  const attrs = [
    `session=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    isProd ? "Secure" : "",
    `Max-Age=${60 * 60 * 24 * 7}`,
  ].filter(Boolean)
  return attrs.join("; ")
}

export function clearSessionCookie() {
  const isProd = process.env.NODE_ENV === "production"
  return [
    "session=; Path=/",
    "HttpOnly",
    "SameSite=Lax",
    isProd ? "Secure" : "",
    "Max-Age=0",
  ].filter(Boolean).join("; ")
}
