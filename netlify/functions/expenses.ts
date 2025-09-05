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
        description: string
        category: string
        expense_date: string | null
        value: number | null
        created_at: string
      }>`
        select id, description, category, expense_date, value, created_at
        from public.expenses
        order by created_at desc
        limit 200
      `
      return { statusCode: 200, body: JSON.stringify({ data: rows }) }
    }

    if (method === 'POST') {
      const body = event.body ? JSON.parse(event.body) : {}
      const { description, category, expense_date = null, value = 0 } = body
      if (!description || !category) return { statusCode: 400, body: JSON.stringify({ error: 'description and category required' }) }
      const rows = await sql<{
        id: number | string
        description: string
        category: string
        expense_date: string | null
        value: number | null
        created_at: string
      }>`
        insert into public.expenses (description, category, expense_date, value)
        values (${description}, ${category}, ${expense_date}, ${value})
        returning id, description, category, expense_date, value, created_at
      `
      return { statusCode: 201, body: JSON.stringify({ data: rows[0] }) }
    }

    if (method === 'PUT' || method === 'PATCH') {
      const body = event.body ? JSON.parse(event.body) : {}
      const { id, description = null, category = null, expense_date = null, value = null } = body
      if (!id) return { statusCode: 400, body: JSON.stringify({ error: 'id required' }) }
      const rows = await sql<{
        id: number | string
        description: string
        category: string
        expense_date: string | null
        value: number | null
        created_at: string
      }>`
        update public.expenses
        set description = coalesce(${description}, description),
            category = coalesce(${category}, category),
            expense_date = coalesce(${expense_date}, expense_date),
            value = coalesce(${value}, value)
        where id = ${id}
        returning id, description, category, expense_date, value, created_at
      `
      return { statusCode: 200, body: JSON.stringify({ data: rows[0] }) }
    }

    if (method === 'DELETE') {
      const body = event.body ? JSON.parse(event.body) : {}
      const { id } = body
      if (!id) return { statusCode: 400, body: JSON.stringify({ error: 'id required' }) }
      await sql`delete from public.expenses where id = ${id}`
      return { statusCode: 204, body: '' }
    }

    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) }
  } catch (err) {
    console.error('expenses function error', err)
    return { statusCode: 500, body: JSON.stringify({ error: 'Internal error' }) }
  }
}
