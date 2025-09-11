import { Handler } from "@netlify/functions"
import { checkAuth } from "./_auth"
import { neon } from "@neondatabase/serverless"

// Expects DATABASE_URL set in Netlify env (Neon connection string)
const connectionString = process.env.DATABASE_URL

export const handler: Handler = async (event) => {
  try {
    const auth = await checkAuth(event, { allowPublic: true })
    if (!auth.ok) return auth.res as any
    if (!connectionString) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "DATABASE_URL not configured" })
      }
    }

    const q = (event.queryStringParameters?.q || "").trim()
    if (!q) return { statusCode: 400, body: JSON.stringify({ error: "Missing q" }) }

    const sql = neon(connectionString)
    const num = Number(q)
    const isNumeric = !isNaN(num)
    const digits = q.replace(/\D/g, '')

    let rows: Array<{
      id: number
      description: string | null
      total_value: number | null
      created_at: string
      client_name: string | null
    }>

    if (isNumeric && digits.length <= 6) {
      rows = await sql<{
        id: number
        description: string | null
        total_value: number | null
        created_at: string
        client_name: string | null
      }>`
        select o.id, o.description, o.total_value, o.created_at, c.name as client_name
        from public.orders o
        left join public.clients c on c.id = o.client_id
        where o.id = ${num}
        order by o.created_at desc
        limit 25
      `
    } else {
      const term = `%${q}%`
      rows = await sql<{
        id: number
        description: string | null
        total_value: number | null
        created_at: string
        client_name: string | null
      }>`
        select o.id, o.description, o.total_value, o.created_at, c.name as client_name
        from public.orders o
        left join public.clients c on c.id = o.client_id
        where 
          o.description ilike ${term}
          or c.name ilike ${term}
          or (${digits} <> '' and (
            regexp_replace(coalesce(c.cpf_cnpj,''), '[^0-9]', '', 'g') like '%' || ${digits} || '%'
            or regexp_replace(coalesce(c.phone,''), '[^0-9]', '', 'g') like '%' || ${digits} || '%'
          ))
        order by o.created_at desc
        limit 25
      `
    }

    const data = rows.map((r) => ({
      id: r.id,
      titulo: r.description ?? `OS #${r.id}`,
      descricao: r.description ?? "",
      total: r.total_value ?? 0,
      created_at: r.created_at,
      cliente: r.client_name ? { nome: r.client_name } : undefined,
    }))

    return {
      statusCode: 200,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ data })
    }
  } catch (err) {
    console.error("search-orders error", err)
    return { statusCode: 500, body: JSON.stringify({ error: "Internal error" }) }
  }
}

export default handler
