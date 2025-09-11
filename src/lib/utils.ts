import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function toCsv(rows: Array<Record<string, any>>, headers?: string[]): string {
  if (!rows.length) return ''
  const cols = headers && headers.length ? headers : Object.keys(rows[0])
  const esc = (v: any) => {
    const s = v == null ? '' : String(v)
    const needQuotes = /[",\n;]/.test(s)
    const escaped = s.replace(/"/g, '""')
    return needQuotes ? `"${escaped}"` : escaped
  }
  const lines = [cols.join(',')]
  for (const r of rows) {
    lines.push(cols.map(c => esc((r as any)[c])).join(','))
  }
  return lines.join('\n')
}

export function downloadTextFile(filename: string, mime: string, content: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

// XLSX helpers (SheetJS)
export async function downloadXlsx(
  filename: string,
  rows: Array<Record<string, unknown>>,
  sheetName = 'Dados',
) {
  const [{ utils, write }] = await Promise.all([
    import('xlsx') as Promise<any>,
  ])
  const ws = utils.json_to_sheet(rows)
  const wb = utils.book_new()
  utils.book_append_sheet(wb, ws, sheetName)
  const wbout: ArrayBuffer = write(wb, { bookType: 'xlsx', type: 'array' })
  const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
