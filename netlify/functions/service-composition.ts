import type { Handler } from "@netlify/functions"
import { neon } from "@neondatabase/serverless"
import { checkAuth } from "./_auth"

const connectionString = process.env.DATABASE_URL

export const handler: Handler = async (event) => {
  try {
    if (!connectionString) return { statusCode: 500, body: JSON.stringify({ error: 'DATABASE_URL not configured' }) }
    const auth = await checkAuth(event)
    if (!auth.ok) return auth.res as any
    const sql = neon(connectionString)
    const method = event.httpMethod.toUpperCase()

    if (method === 'GET') {
      const serviceId = event.queryStringParameters?.service_id
      if (!serviceId) return { statusCode: 400, body: JSON.stringify({ error: 'service_id required' }) }
      const rows = await sql<{
        id: number | string
        product_id: number | string
        quantity: number
        unit_price: number | null
        name: string | null
      }>`
        select sp.id, sp.product_id, sp.quantity, sp.unit_price, p.name
        from public.service_products sp
        left join public.products p on p.id = sp.product_id
        where sp.service_id = ${serviceId}
        order by sp.created_at desc
      `
      return { statusCode: 200, body: JSON.stringify({ data: rows }) }
    }

    if (method === 'POST') {
      const body = event.body ? JSON.parse(event.body) : {}
      const { service_id, product_id, quantity = 1, unit_price = null } = body
      if (!service_id || !product_id) return { statusCode: 400, body: JSON.stringify({ error: 'service_id and product_id required' }) }
      const rows = await sql<{ id: number | string }>`
        insert into public.service_products (service_id, product_id, quantity, unit_price)
        values (${service_id}, ${product_id}, ${quantity}, ${unit_price})
        returning id
      `
      return { statusCode: 201, body: JSON.stringify({ data: rows[0] }) }
    }

    if (method === 'DELETE') {
      const body = event.body ? JSON.parse(event.body) : {}
      const { id } = body
      if (!id) return { statusCode: 400, body: JSON.stringify({ error: 'id required' }) }
      await sql`delete from public.service_products where id = ${id}`
      return { statusCode: 204, body: '' }
    }

    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) }
  } catch (err) {
    console.error('service-composition error', err)
    return { statusCode: 500, body: JSON.stringify({ error: 'Internal error' }) }
  }
}
