export default async (request: Request, context: any) => {
  try {
    const url = new URL(request.url)
    // Map /api/<name> to /.netlify/functions/<name>
    const fn = url.pathname.replace(/^\/api\//, '')
    const target = new URL(url.origin + '/.netlify/functions/' + fn)
    target.search = url.search

    const headers = new Headers(request.headers)
    const apiKey = context?.env?.API_ROUTE_KEY || (globalThis as any).NETLIFY?.env?.API_ROUTE_KEY || process.env.API_ROUTE_KEY
    if (apiKey) headers.set('x-api-key', apiKey)

    const init: RequestInit = {
      method: request.method,
      headers,
      body: ['GET','HEAD'].includes(request.method) ? undefined : await request.clone().arrayBuffer(),
    }
    const resp = await fetch(target, init)
    return resp
  } catch (e) {
    return new Response(JSON.stringify({ error: 'proxy_error' }), { status: 500, headers: { 'content-type': 'application/json' } })
  }
}
