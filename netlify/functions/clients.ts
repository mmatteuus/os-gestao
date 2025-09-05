import { Handler } from "@netlify/functions"
import { neon } from "@neondatabase/serverless"

const connectionString = process.env.DATABASE_URL

export const handler: Handler = async (event) => {
  try {
    if (!connectionString) return { statusCode: 500, body: JSON.stringify({ error: 'DATABASE_URL not configured' }) }
    const routeKey = process.env.API_ROUTE_KEY
    if (routeKey) {
      const clientKey = event.headers["x-api-key"] || event.headers["X-Api-Key"] || event.headers["x-api-Key"]
      if (clientKey !== routeKey) {
        return { statusCode: 401, body: JSON.stringify({ error: 'Unauthorized' }) }
      }
    }
    const sql = neon(connectionString)
    const method = event.httpMethod.toUpperCase()

    if (method === 'GET') {
      const rows = await sql<{
        id: number | string
        name: string | null
        email: string | null
        phone: string | null
        address: string | null
        created_at: string
      }>`
        select id, name, email, phone, address, created_at
        from public.clients
        order by created_at desc
        limit 200
      `
      return { statusCode: 200, body: JSON.stringify({ data: rows }) }
    }

    if (method === 'POST') {
      const body = event.body ? JSON.parse(event.body) : {}
      const { name, email = null, phone = null, address = null } = body
      if (!name) return { statusCode: 400, body: JSON.stringify({ error: 'name required' }) }
      const rows = await sql<{
        id: number | string
        name: string | null
        email: string | null
        phone: string | null
        address: string | null
        created_at: string
      }>`
        insert into public.clients (name, email, phone, address)
        values (${name}, ${email}, ${phone}, ${address})
        returning id, name, email, phone, address, created_at
      `
      return { statusCode: 201, body: JSON.stringify({ data: rows[0] }) }
    }

    if (method === 'PUT' || method === 'PATCH') {
      const body = event.body ? JSON.parse(event.body) : {}
      const { id, name, email = null, phone = null, address = null } = body
      if (!id) return { statusCode: 400, body: JSON.stringify({ error: 'id required' }) }
      const rows = await sql<{
        id: number | string
        name: string | null
        email: string | null
        phone: string | null
        address: string | null
        created_at: string
      }>`
        update public.clients
        set name = coalesce(${name}, name),
            email = coalesce(${email}, email),
            phone = coalesce(${phone}, phone),
            address = coalesce(${address}, address)
        where id = ${id}
        returning id, name, email, phone, address, created_at
      `
      return { statusCode: 200, body: JSON.stringify({ data: rows[0] }) }
    }

    if (method === 'DELETE') {
      const body = event.body ? JSON.parse(event.body) : {}
      const { id } = body
      if (!id) return { statusCode: 400, body: JSON.stringify({ error: 'id required' }) }
      await sql`delete from public.clients where id = ${id}`
      return { statusCode: 204, body: '' }
    }

    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) }
  } catch (err) {
    console.error('clients function error', err)
    return { statusCode: 500, body: JSON.stringify({ error: 'Internal error' }) }
  }
}
