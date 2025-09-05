import type { HandlerEvent } from "@netlify/functions"
import { getUserFromAuth } from './_session'

export function checkApiKey(event: HandlerEvent) {
  const routeKey = process.env.API_ROUTE_KEY
  const enforce = process.env.ENFORCE_API_ROUTE_KEY === "true"

  // Enforce only when explicitly requested or when a key is present
  if (enforce || routeKey) {
    const clientKey =
      (event.headers["x-api-key"] as string | undefined) ||
      (event.headers["X-Api-Key"] as string | undefined) ||
      (event.headers["x-api-Key"] as string | undefined)
    if (!routeKey) {
      return {
        ok: false as const,
        res: { statusCode: 500, body: JSON.stringify({ error: "API key not configured" }) },
      }
    }
    if (clientKey !== routeKey) {
      return { ok: false as const, res: { statusCode: 401, body: JSON.stringify({ error: "Unauthorized" }) } }
    }
  }
  return { ok: true as const }
}

export async function checkAuth(event: HandlerEvent, opts?: { allowPublic?: boolean }) {
  const { user } = await getUserFromAuth(event)
  if (user) return { ok: true as const, user }
  if (opts?.allowPublic) return { ok: true as const }
  // fallback to API key enforcement if no session
  const res = checkApiKey(event)
  return res
}

export function requireRole(user: { role?: string } | undefined, roles: string[]) {
  if (!user || !user.role) return false
  return roles.includes(user.role)
}
