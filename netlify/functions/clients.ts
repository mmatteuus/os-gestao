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
      const rows = await sql<{
        id: number | string
        name: string | null
        cpf_cnpj: string | null
        email: string | null
        phone: string | null
        address: string | null
        created_at: string
      }>`
        select id, name, cpf_cnpj, email, phone, address, created_at
        from public.clients
        order by created_at desc
        limit 200
      `
      return { statusCode: 200, body: JSON.stringify({ data: rows }) }
    }

    if (method === 'POST') {
      const body = event.body ? JSON.parse(event.body) : {}
      const { name, cpf_cnpj = null, email = null, phone = null, address = null } = body
      if (!name) return { statusCode: 400, body: JSON.stringify({ error: 'name required' }) }
      const rows = await sql<{
        id: number | string
        name: string | null
        cpf_cnpj: string | null
        email: string | null
        phone: string | null
        address: string | null
        created_at: string
      }>`
        insert into public.clients (name, cpf_cnpj, email, phone, address)
        values (${name}, ${cpf_cnpj}, ${email}, ${phone}, ${address})
        returning id, name, cpf_cnpj, email, phone, address, created_at
      `
      return { statusCode: 201, body: JSON.stringify({ data: rows[0] }) }
    }

    if (method === 'PUT' || method === 'PATCH') {
      const body = event.body ? JSON.parse(event.body) : {}
      const { id, name, cpf_cnpj = null, email = null, phone = null, address = null } = body
      if (!id) return { statusCode: 400, body: JSON.stringify({ error: 'id required' }) }
      const rows = await sql<{
        id: number | string
        name: string | null
        cpf_cnpj: string | null
        email: string | null
        phone: string | null
        address: string | null
        created_at: string
      }>`
        update public.clients
        set name = coalesce(${name}, name),
            cpf_cnpj = coalesce(${cpf_cnpj}, cpf_cnpj),
            email = coalesce(${email}, email),
            phone = coalesce(${phone}, phone),
            address = coalesce(${address}, address)
        where id = ${id}
        returning id, name, cpf_cnpj, email, phone, address, created_at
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
