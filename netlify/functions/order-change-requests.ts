import type { Handler } from "@netlify/functions"
import { neon } from "@neondatabase/serverless"
import { checkAuth } from "./_auth"

const connectionString = process.env.DATABASE_URL

export const handler: Handler = async (event) => {
  try {
    if (!connectionString) return { statusCode: 500, body: JSON.stringify({ error: 'DATABASE_URL not configured' }) }
    const auth = await checkAuth(event, { allowPublic: false })
    if (!auth.ok) return auth.res as any
    const user = (auth as any).user as { id?: string; name?: string; role?: string } | undefined
    const sql = neon(connectionString)
    const method = event.httpMethod.toUpperCase()

    if (method === 'POST') {
      const body = event.body ? JSON.parse(event.body) : {}
      const { order_id, req_type, reason = null } = body
      if (!order_id || !req_type) return { statusCode: 400, body: JSON.stringify({ error: 'order_id and req_type required' }) }
      const rows = await sql<{
        id: number | string
      }>`
        insert into public.order_change_requests (order_id, requester_name, requester_role, req_type, reason)
        values (${order_id}, ${user?.name || null}, ${user?.role || null}, ${req_type}, ${reason})
        returning id
      `
      return { statusCode: 201, body: JSON.stringify({ data: rows[0] }) }
    }

    if (method === 'GET') {
      const orderId = event.queryStringParameters?.order_id
      const rows = await sql<{
        id: number | string
        order_id: number | string
        requester_name: string | null
        requester_role: string | null
        req_type: string
        reason: string | null
        status: string
        created_at: string
      }>`
        select id, order_id, requester_name, requester_role, req_type, reason, status, created_at
        from public.order_change_requests
        ${orderId ? neon.raw('where order_id = ' + String(orderId)) : neon.raw('')}
        order by created_at desc
      `
      return { statusCode: 200, body: JSON.stringify({ data: rows }) }
    }

    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) }
  } catch (err) {
    console.error('order-change-requests error', err)
    return { statusCode: 500, body: JSON.stringify({ error: 'Internal error' }) }
  }
}

