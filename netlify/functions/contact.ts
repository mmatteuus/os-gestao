import type { Handler } from "@netlify/functions"

// Simples endpoint de contato. Em produção, acrescente rate limit e integração de e-mail/CRM.
export const handler: Handler = async (event) => {
  try {
    if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method not allowed' }
    const body = event.body ? JSON.parse(event.body) : {}
    const { name, email, phone, company, message, honeypot } = body as Record<string, string>
    if (honeypot) return { statusCode: 200, body: JSON.stringify({ ok: true }) }
    if (!name || !email || !message) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Missing fields' }) }
    }
    // Aqui poderíamos enviar para um e-mail/CRM. Por ora, apenas loga.
    console.log('[lead]', { name, email, phone, company, len: message?.length ?? 0 })
    return { statusCode: 200, body: JSON.stringify({ ok: true }) }
  } catch (err) {
    console.error('contact error', err)
    return { statusCode: 500, body: JSON.stringify({ error: 'Internal error' }) }
  }
}

