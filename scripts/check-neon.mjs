import { neon } from '@neondatabase/serverless'

async function main() {
  const url = process.env.DATABASE_URL
  if (!url) {
    console.error('[check-neon] Missing DATABASE_URL')
    process.exit(1)
  }
  const sql = neon(url)
  const rows = await sql`select 1 as ok`;
  console.log('[check-neon] ok =', rows?.[0]?.ok)
}

main().catch((e) => {
  console.error('[check-neon] error:', e?.message || e)
  process.exit(1)
})

