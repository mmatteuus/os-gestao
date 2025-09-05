import type { Handler } from "@netlify/functions"
import { clearSessionCookie } from "./_session"

export const handler: Handler = async () => {
  const cookie = clearSessionCookie()
  return { statusCode: 204, headers: { 'Set-Cookie': cookie } }
}

