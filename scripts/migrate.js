import { readFileSync } from 'node:fs'
import { neon } from '@neondatabase/serverless'

const url = process.env.DATABASE_URL
if (!url) {
  console.error('[migrate] Missing DATABASE_URL')
  process.exit(1)
}

const sql = neon(url)

const file = 'db/neon-schema.sql'
const text = readFileSync(file, 'utf8')

// Split statements safely (keep blocks between $$ intact)
const statements = []
let buf = ''
let inDollar = false
for (const line of text.split(/\r?\n/)) {
  const hasDollar = line.includes('$$')
  if (hasDollar) inDollar = !inDollar
  buf += line + '\n'
  if (!inDollar && /;\s*$/.test(line)) {
    statements.push(buf)
    buf = ''
  }
}
if (buf.trim()) statements.push(buf)

async function run() {
  try {
    for (const stmt of statements) {
      const s = stmt.trim()
      if (!s) continue
      // console.log('[migrate] exec:', s.slice(0, 60), '...')
      // eslint-disable-next-line no-await-in-loop
      await sql(s)
    }
    console.log('[migrate] done')
  } catch (err) {
    console.error('[migrate] error', err)
    process.exit(1)
  }
}

run()

