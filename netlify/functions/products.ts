import { Handler } from "@netlify/functions"
import { neon } from "@neondatabase/serverless"

const connectionString = process.env.DATABASE_URL

const handler: Handler = async (event) => {
  try {
    if (!connectionString) {
      return { statusCode: 500, body: JSON.stringify({ error: "DATABASE_URL not configured" }) }
    }
    const routeKey = process.env.API_ROUTE_KEY
    if (routeKey) {
      const clientKey = event.headers["x-api-key"] || event.headers["X-Api-Key"] || event.headers["x-api-Key"]
      if (clientKey !== routeKey) {
        return { statusCode: 401, body: JSON.stringify({ error: "Unauthorized" }) }
      }
    }

    const sql = neon(connectionString)
    const method = event.httpMethod.toUpperCase()

    if (method === "GET") {
      const rows = await sql<{
        id: number | string
        name: string
        description: string | null
        price: number | null
        stock: number | null
        created_at: string
      }>`
        select id, name, description, price, stock, created_at
        from public.products
        order by created_at desc
        limit 100
      `
      return { statusCode: 200, body: JSON.stringify({ data: rows }) }
    }

    if (method === "POST") {
      const body = event.body ? JSON.parse(event.body) : {}
      const { name, description = null, price = 0, stock = 0 } = body
      if (!name) return { statusCode: 400, body: JSON.stringify({ error: "name required" }) }
      const rows = await sql<{
        id: number | string
        name: string
        description: string | null
        price: number | null
        stock: number | null
        created_at: string
      }>`
        insert into public.products (name, description, price, stock)
        values (${name}, ${description}, ${price}, ${stock})
        returning id, name, description, price, stock, created_at
      `
      return { statusCode: 201, body: JSON.stringify({ data: rows[0] }) }
    }

    if (method === "PUT" || method === "PATCH") {
      const body = event.body ? JSON.parse(event.body) : {}
      const { id, name, description = null, price = null, stock = null } = body
      if (!id) return { statusCode: 400, body: JSON.stringify({ error: "id required" }) }
      const rows = await sql<{
        id: number | string
        name: string
        description: string | null
        price: number | null
        stock: number | null
        created_at: string
      }>`
        update public.products
        set name = coalesce(${name}, name),
            description = coalesce(${description}, description),
            price = coalesce(${price}, price),
            stock = coalesce(${stock}, stock)
        where id = ${id}
        returning id, name, description, price, stock, created_at
      `
      return { statusCode: 200, body: JSON.stringify({ data: rows[0] }) }
    }

    if (method === "DELETE") {
      const body = event.body ? JSON.parse(event.body) : {}
      const { id } = body
      if (!id) return { statusCode: 400, body: JSON.stringify({ error: "id required" }) }
      await sql`delete from public.products where id = ${id}`
      return { statusCode: 204, body: "" }
    }

    return { statusCode: 405, body: JSON.stringify({ error: "Method not allowed" }) }
  } catch (err) {
    console.error("products function error", err)
    return { statusCode: 500, body: JSON.stringify({ error: "Internal error" }) }
  }
}

export { handler }
