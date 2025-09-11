import { Handler } from "@netlify/functions"
import { checkAuth } from "./_auth"
import { neon } from "@neondatabase/serverless"

const connectionString = process.env.DATABASE_URL

export const handler: Handler = async (event) => {
  try {
    if (!connectionString) return { statusCode: 500, body: JSON.stringify({ error: 'DATABASE_URL not configured' }) }
    const auth = await checkAuth(event)
    if (!auth.ok) return auth.res as any
    const sql = neon(connectionString)
    const method = event.httpMethod.toUpperCase()

    if (method === 'GET') {
      const orderId = event.queryStringParameters?.order_id
      if (!orderId) return { statusCode: 400, body: JSON.stringify({ error: 'order_id required' }) }
      const rows = await sql<{
        id: number | string
        order_id: number | string
        content_type: string
        data_base64: string
        created_at: string
      }>`
        select id, order_id, content_type, data_base64, created_at
        from public.order_attachments
        where order_id = ${orderId}
        order by created_at desc
      `
      return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: rows }) }
    }

    if (method === 'POST') {
      const body = event.body ? JSON.parse(event.body) : {}
      const { order_id, content_type, data_base64 } = body as { order_id?: number | string; content_type?: string; data_base64?: string }
      if (!order_id || !content_type || !data_base64) return { statusCode: 400, body: JSON.stringify({ error: 'order_id, content_type and data_base64 required' }) }
      const rows = await sql<{ id: number | string }>`
        insert into public.order_attachments (order_id, content_type, data_base64)
        values (${order_id}, ${content_type}, ${data_base64})
        returning id
      `
      return { statusCode: 201, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: rows[0] }) }
    }

    if (method === 'DELETE') {
      const body = event.body ? JSON.parse(event.body) : {}
      const { id } = body as { id?: number | string }
      if (!id) return { statusCode: 400, body: JSON.stringify({ error: 'id required' }) }
      await sql`delete from public.order_attachments where id = ${id}`
      return { statusCode: 204, body: '' }
    }

    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) }
  } catch (err) {
    console.error('order-attachments error', err)
    return { statusCode: 500, body: JSON.stringify({ error: 'Internal error' }) }
  }
}

