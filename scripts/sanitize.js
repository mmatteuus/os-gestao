import { neon } from '@neondatabase/serverless'

const url = process.env.DATABASE_URL
if (!url) {
  console.error('[sanitize] Missing DATABASE_URL')
  process.exit(1)
}
const sql = neon(url)

function needsFix(s) {
  return typeof s === 'string' && /[Ã�]/.test(s)
}

function fixStr(s) {
  try {
    const a = Buffer.from(s, 'latin1').toString('utf8')
    return a
  } catch { return s }
}

async function columnsExist(table, cols) {
  const [schema, name] = table.includes('.') ? table.split('.') : ['public', table]
  const q = `select column_name from information_schema.columns where table_schema = $1 and table_name = $2`
  const rows = await sql(q, [schema, name])
  const set = new Set(rows.map(r => r.column_name))
  return cols.filter(c => set.has(c))
}

async function sanitizeTable(table, idCol, cols) {
  const present = await columnsExist(table, cols)
  if (!present.length) { console.log(`[sanitize] ${table}: no target columns present`); return }
  const sel = `select ${idCol}, ${present.join(', ')} from ${table}`
  const rows = await sql(sel)
  let updates = 0
  for (const r of rows) {
    const id = r[idCol]
    const sets = []
    const values = []
    for (const c of present) {
      const v = r[c]
      if (needsFix(v)) {
        const nv = fixStr(v)
        if (nv !== v) {
          sets.push(`${c} = $${sets.length + 1}`)
          values.push(nv)
        }
      }
    }
    if (sets.length) {
      const q = `update ${table} set ${sets.join(', ')} where ${idCol} = $${sets.length + 1}`
      await sql(q, [...values, id])
      updates++
    }
  }
  console.log(`[sanitize] ${table}: ${updates} rows updated`)
}

async function main() {
  await sanitizeTable('public.clients', 'id', ['name','address'])
  await sanitizeTable('public.products', 'id', ['name','description'])
  await sanitizeTable('public.services', 'id', ['name','description'])
  await sanitizeTable('public.orders', 'id', ['description','notes','defects','resolution'])
  await sanitizeTable('public.expenses', 'id', ['description','category'])
}

main().then(()=>{ console.log('[sanitize] done') }).catch((e)=>{ console.error('[sanitize] error', e); process.exit(1) })
