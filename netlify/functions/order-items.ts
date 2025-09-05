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
      const orderId = event.queryStringParameters?.order_id
      if (!orderId) return { statusCode: 400, body: JSON.stringify({ error: 'order_id required' }) }
      const rows = await sql<{
        id: number | string
        order_id: number | string
        product_id: number | string | null
        service_id: number | string | null
        product_name: string | null
        service_name: string | null
        quantity: number
        unit_price: number
        total_price: number
      }>`
        select oi.id, oi.order_id, oi.product_id, oi.service_id, p.name as product_name, s.name as service_name,
               oi.quantity, oi.unit_price, oi.total_price
        from public.order_items oi
        left join public.products p on p.id = oi.product_id
        left join public.services s on s.id = oi.service_id
        where oi.order_id = ${orderId}
        order by oi.created_at desc
      `
      return { statusCode: 200, body: JSON.stringify({ data: rows }) }
    }

    if (method === 'POST') {
      const body = event.body ? JSON.parse(event.body) : {}
      const { order_id, product_id = null, service_id = null, quantity = 1, unit_price = 0 } = body
      if (!order_id || (!product_id && !service_id)) return { statusCode: 400, body: JSON.stringify({ error: 'order_id and product_id/service_id required' }) }
      const total = Number(quantity) * Number(unit_price)
      const rows = await sql<{
        id: number | string
      }>`
        insert into public.order_items (order_id, product_id, service_id, quantity, unit_price, total_price)
        values (${order_id}, ${product_id}, ${service_id}, ${quantity}, ${unit_price}, ${total})
        returning id
      `
      // recalc total
      await sql`select public.recalc_order_total(${order_id})`
      return { statusCode: 201, body: JSON.stringify({ data: rows[0] }) }
    }

    if (method === 'PUT' || method === 'PATCH') {
      const body = event.body ? JSON.parse(event.body) : {}
      const { id, quantity = null, unit_price = null } = body
      if (!id) return { statusCode: 400, body: JSON.stringify({ error: 'id required' }) }
      const updated = await sql<{
        order_id: number | string
      }>`
        update public.order_items
        set quantity = coalesce(${quantity}, quantity),
            unit_price = coalesce(${unit_price}, unit_price),
            total_price = coalesce(${quantity}, quantity) * coalesce(${unit_price}, unit_price)
        where id = ${id}
        returning order_id
      `
      const orderId = updated[0]?.order_id
      if (orderId) await sql`select public.recalc_order_total(${orderId})`
      return { statusCode: 200, body: JSON.stringify({ data: { id } }) }
    }

    if (method === 'DELETE') {
      const body = event.body ? JSON.parse(event.body) : {}
      const { id } = body
      if (!id) return { statusCode: 400, body: JSON.stringify({ error: 'id required' }) }
      const rows = await sql<{
        order_id: number | string
      }>`
        delete from public.order_items where id = ${id} returning order_id
      `
      const orderId = rows[0]?.order_id
      if (orderId) await sql`select public.recalc_order_total(${orderId})`
      return { statusCode: 204, body: '' }
    }

    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) }
  } catch (err) {
    console.error('order-items function error', err)
    return { statusCode: 500, body: JSON.stringify({ error: 'Internal error' }) }
  }
}
