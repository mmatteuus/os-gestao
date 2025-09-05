import { Handler } from "@netlify/functions"
import { checkAuth, requireRole } from "./_auth"
import { neon } from "@neondatabase/serverless"

const connectionString = process.env.DATABASE_URL

export const handler: Handler = async (event) => {
  try {
    if (!connectionString) return { statusCode: 500, body: JSON.stringify({ error: 'DATABASE_URL not configured' }) }
    const auth = await checkAuth(event)
    if (!auth.ok) return auth.res as any
    const user = (auth as any).user as { role?: string } | undefined
    const sql = neon(connectionString)
    const method = event.httpMethod.toUpperCase()

    if (method === 'GET') {
      const rows = await sql<{
        id: number | string
        description: string | null
        total_value: number | null
        created_at: string
        status: string | null
        status_service: string | null
        status_payment: string | null
        type: string | null
        notes: string | null
        defects: string | null
        resolution: string | null
        client_name: string | null
      }>`
        select o.id, o.description, o.total_value, o.created_at,
               o.status, o.status_service, o.status_payment, o.type,
               o.notes, o.defects, o.resolution,
               c.name as client_name
        from public.orders o
        left join public.clients c on c.id = o.client_id
        order by o.created_at desc
        limit 200
      `
      return { statusCode: 200, body: JSON.stringify({ data: rows }) }
    }

    if (method === 'POST') {
      if (!requireRole(user, ['master','gerente'])) return { statusCode: 403, body: JSON.stringify({ error: 'forbidden' }) }
      const body = event.body ? JSON.parse(event.body) : {}
      const { client_id = null, description = null, status = 'Em Andamento', status_service = 'Executando', status_payment = 'Pendente', type = 'servico', notes = null, defects = null, resolution = null } = body
      const rows = await sql<{
        id: number | string
        description: string | null
        total_value: number | null
        created_at: string
      }>`
        insert into public.orders (client_id, description, status, status_service, status_payment, type, notes, defects, resolution, total_value)
        values (${client_id}, ${description}, ${status}, ${status_service}, ${status_payment}, ${type}, ${notes}, ${defects}, ${resolution}, 0)
        returning id, description, total_value, created_at
      `
      return { statusCode: 201, body: JSON.stringify({ data: rows[0] }) }
    }

    if (method === 'PATCH' || method === 'PUT') {
      if (!requireRole(user, ['master','gerente'])) return { statusCode: 403, body: JSON.stringify({ error: 'forbidden' }) }
      const body = event.body ? JSON.parse(event.body) : {}
      const { id, description = null, status = null, status_service = null, status_payment = null, type = null, notes = null, defects = null, resolution = null, action = null } = body
      if (!id) return { statusCode: 400, body: JSON.stringify({ error: 'id required' }) }

      if (action === 'recalc') {
        const sum = await sql<{ total: number | null }>`
          select coalesce(sum(total_price), 0) as total from public.order_items where order_id = ${id}
        `
        const total = sum[0]?.total ?? 0
        await sql`update public.orders set total_value = ${total} where id = ${id}`
        return { statusCode: 200, body: JSON.stringify({ data: { id, total_value: total } }) }
      }

      const rows = await sql<{
        id: number | string
        description: string | null
        total_value: number | null
        created_at: string
      }>`
        update public.orders
        set description = coalesce(${description}, description),
            status = coalesce(${status}, status),
            status_service = coalesce(${status_service}, status_service),
            status_payment = coalesce(${status_payment}, status_payment),
            type = coalesce(${type}, type),
            notes = coalesce(${notes}, notes),
            defects = coalesce(${defects}, defects),
            resolution = coalesce(${resolution}, resolution)
        where id = ${id}
        returning id, description, total_value, created_at
      `
      return { statusCode: 200, body: JSON.stringify({ data: rows[0] }) }
    }

    if (method === 'DELETE') {
      if (!requireRole(user, ['master','gerente'])) return { statusCode: 403, body: JSON.stringify({ error: 'forbidden' }) }
      const body = event.body ? JSON.parse(event.body) : {}
      const { id } = body
      if (!id) return { statusCode: 400, body: JSON.stringify({ error: 'id required' }) }
      await sql`delete from public.orders where id = ${id}`
      return { statusCode: 204, body: '' }
    }

    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) }
  } catch (err) {
    console.error('orders function error', err)
    return { statusCode: 500, body: JSON.stringify({ error: 'Internal error' }) }
  }
}
