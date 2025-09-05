import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { COMPANY, loadImageData } from '@/lib/company'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

type OrdemServico = {
  id: number
  cliente: string
  status: string
  total: number
  data_abertura: string
}

export default function OrdensServico() {
  const [search, setSearch] = useState("")
  const [novaDesc, setNovaDesc] = useState("")
  const [novaOpen, setNovaOpen] = useState(false)
  const [ordens, setOrdens] = useState<OrdemServico[]>([])
  const [produtos, setProdutos] = useState<Array<{ id: string | number; name: string; price?: number | null }>>([])
  const [servicos, setServicos] = useState<Array<{ id: string | number; name: string; price?: number | null }>>([])
  const [clientes, setClientes] = useState<Array<{ id: string | number; name: string }>>([])
  const [itens, setItens] = useState<Array<{ kind: 'produto' | 'servico'; id: string | number; nome: string; quantidade: number; unitario: number }>>([])
  const [clienteSel, setClienteSel] = useState<string>("")

  // Carregar ordens
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/orders")
        if (!res.ok) return
        const json = await res.json()
        const rows = (json?.data || []) as Array<{
          id: number | string
          description: string | null
          total_value: number | null
          created_at: string
          status: string | null
          client_name: string | null
        }>
        const mapped: OrdemServico[] = rows.map((r) => ({
          id: Number(r.id),
          cliente: r.client_name ?? "-",
          status: r.status ?? "Em Andamento",
          total: r.total_value ?? 0,
          data_abertura: r.created_at,
        }))
        setOrdens(mapped)
      } catch (e) { if (import.meta.env.DEV) console.warn("Falha ao carregar ordens", e) }
    })()
  }, [])

  // Abrir modal se vier ?new=1
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search)
      if (q.get('new') === '1') setNovaOpen(true)
    } catch (e) { if (import.meta.env.DEV) console.warn('param parse', e) }
  }, [])

  // Carregar listas para composição de OS
  useEffect(() => {
    (async () => {
      try {
        const [rp, rs, rc] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/services'),
          fetch('/api/clients'),
        ])
        if (rp.ok) {
          const j: { data?: Array<{ id: string | number; name: string; price?: number | null }> } = await rp.json();
          setProdutos((j?.data || []).map((p) => ({ id: p.id, name: p.name, price: p.price ?? 0 })))
        }
        if (rs.ok) {
          const j: { data?: Array<{ id: string | number; name: string; price?: number | null }> } = await rs.json();
          setServicos((j?.data || []).map((s) => ({ id: s.id, name: s.name, price: s.price ?? 0 })))
        }
        if (rc.ok) {
          const j: { data?: Array<{ id: string | number; name?: string | null }> } = await rc.json();
          const list = (j?.data || []).map((c) => ({ id: c.id, name: c.name || '-' }))
          setClientes(list)
          if (!clienteSel && list.length) setClienteSel(String(list[0].id))
        }
      } catch (e) { if (import.meta.env.DEV) console.warn('Falha ao carregar listas', e) }
    })()
  }, [])

  const filtered = ordens.filter(
    (o) =>
      o.cliente.toLowerCase().includes(search.toLowerCase()) ||
      String(o.id).includes(search)
  )

  async function exportPdf() {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' })
    const margin = 40
    const logo = await loadImageData(COMPANY.logoUrl)
    if (logo) doc.addImage(logo, 'PNG', margin, margin - 12, 32, 32)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.text(COMPANY.name, margin + (logo ? 40 : 0), margin)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.text(`${COMPANY.phone} • ${COMPANY.email}`, margin + (logo ? 40 : 0), margin + 12)
    doc.text(COMPANY.address, margin + (logo ? 40 : 0), margin + 24)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(14)
    doc.text('Ordens de Serviço (detalhado)', margin, margin + 48)
    let y = margin + 60
    for (const o of filtered) {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(12)
      doc.text(`#${String(o.id).padStart(4, '0')} • ${o.cliente} • ${o.status} • R$ ${o.total.toFixed(2)}`.slice(0, 120), margin, y)
      y += 10
      try {
        const r = await fetch(`/api/order-items?order_id=${encodeURIComponent(String(o.id))}`)
        const j: { data?: Array<{ product_id: string|number|null; service_id: string|number|null; product_name: string|null; service_name: string|null; quantity: number; unit_price: number; total_price: number }> } = await r.json()
        const items = (j.data || []).map(it => ({
          tipo: it.product_id ? 'Produto' : 'Serviço',
          nome: it.product_name || it.service_name || '-',
          quantidade: it.quantity,
          unitario: it.unit_price,
          total: it.total_price,
        }))
        const rows = items.map(i => [i.tipo, i.nome, String(i.quantidade), `R$ ${i.unitario.toFixed(2)}`, `R$ ${i.total.toFixed(2)}`])
        autoTable(doc, {
          startY: y,
          head: [[ 'Tipo', 'Item', 'Qtd', 'Unitário', 'Total' ]],
          body: rows,
          styles: { font: 'helvetica', fontSize: 10 },
          headStyles: { fillColor: [30, 64, 175] },
          margin: { left: margin, right: margin }
        })
        // @ts-ignore
        y = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 16 : y + 120
      } catch {
        y += 16
      }
      if (y > 760) { doc.addPage(); y = margin }
    }
    doc.save('ordens_detalhado.pdf')
  }

  const exportPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' })
    const margin = 40
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.text('Ordens de Serviço', margin, margin)
    const rows = filtered.map(o => [
      `#${String(o.id).padStart(4, '0')}`,
      o.cliente,
      o.status,
      `R$ ${o.total.toFixed(2)}`
    ])
    autoTable(doc, {
      startY: margin + 16,
      head: [[ 'OS', 'Cliente', 'Status', 'Total' ]],
      body: rows,
      styles: { font: 'helvetica', fontSize: 10 },
      headStyles: { fillColor: [30, 64, 175] },
      margin: { left: margin, right: margin }
    })
    doc.save('ordens_servico.pdf')
  }

  async function criarOS() {
    try {
      const headers: Record<string, string> = { "content-type": "application/json" }
      const res = await fetch("/api/orders", {
        method: "POST",
        headers,
        body: JSON.stringify({ client_id: clienteSel ? Number(clienteSel) : null, description: novaDesc || null }),
      })
      let createdId: number | undefined
      if (res.ok) {
        const json = await res.json()
        createdId = Number(json?.data?.id)
      }
      const orderId = createdId ?? (Math.max(0, ...ordens.map((o) => o.id)) + 1)
      for (const it of itens) {
        const payload: {
          order_id: number
          product_id: string | number | null
          service_id: string | number | null
          quantity: number
          unit_price: number
        } = {
          order_id: orderId,
          product_id: it.kind === 'produto' ? it.id : null,
          service_id: it.kind === 'servico' ? it.id : null,
          quantity: it.quantidade,
          unit_price: it.unitario,
        }
        await fetch('/api/order-items', { method: 'POST', headers, body: JSON.stringify(payload) })
      }
      await fetch('/api/orders', { method: 'PATCH', headers, body: JSON.stringify({ id: orderId, action: 'recalc' }) })

      const totalLocal = itens.reduce((acc, i) => acc + i.quantidade * i.unitario, 0)
      setOrdens((prev) => [
        ...prev,
        {
          id: orderId,
          cliente: "Novo Cliente",
          status: "Em Andamento",
          total: totalLocal,
          data_abertura: new Date().toISOString(),
        },
      ])
      setNovaDesc("")
      setItens([])
      setNovaOpen(false)
    } catch (e) {
      if (import.meta.env.DEV) console.warn("Falha ao criar OS", e)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Ordens de Serviço</h1>
          <p className="text-muted-foreground">Gerencie suas ordens de serviço</p>
        </div>

        <Dialog open={novaOpen} onOpenChange={setNovaOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setNovaOpen(true)}>Nova OS</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl w-[95vw] max-h-[80vh] overflow-auto">
            <DialogHeader>
              <DialogTitle>Criar Nova OS</DialogTitle>
              <DialogDescription>Informe uma descrição (opcional) e componha a OS</DialogDescription>
            </DialogHeader>
            <div className="space-y-3">`n              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">`n                <div>`n                  <label className="text-sm">Cliente</label>`n                  <select className="w-full border rounded px-2 py-2" value={clienteSel} onChange={(e) => setClienteSel(e.target.value)}>`n                    {clientes.map(c => <option key={String(c.id)} value={String(c.id)}>{c.name}</option>)}`n                  </select>`n                </div>`n                <div>`n                  <label className="text-sm">Descri��o</label>`n                  <Input value={novaDesc} onChange={(e) => setNovaDesc(e.target.value)} placeholder="Descreva rapidamente a OS" />`n                </div>`n              </div>
              <Input placeholder="Descrição da OS (opcional)" value={novaDesc} onChange={(e) => setNovaDesc(e.target.value)} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="border rounded-md p-3">
                  <div className="font-medium mb-2">Adicionar Serviço</div>
                  <div className="flex gap-2 items-center">
                    <select id="sel-servico" className="flex-1 border rounded px-2 py-1">{servicos.map(s => <option key={String(s.id)} value={String(s.id)}>{s.name}</option>)}</select>
                    <Input id="qtd-servico" type="number" min={1} defaultValue={1} className="w-20" />
                    <Input id="preco-servico" type="number" step="0.01" placeholder="Preço" className="w-28" />
                    <Button variant="outline" onClick={() => {
                      const sel = document.getElementById('sel-servico') as HTMLSelectElement
                      if (!sel || !sel.value) return
                      const svc = servicos.find(s => String(s.id) === sel.value)
                      const qty = Number((document.getElementById('qtd-servico') as HTMLInputElement)?.value || '1')
                      const priceInput = (document.getElementById('preco-servico') as HTMLInputElement)?.value
                      const unit = priceInput ? Number(priceInput) : (svc?.price ?? 0)
                      if (!svc) return
                      setItens(prev => [...prev, { kind: 'servico', id: svc.id, nome: svc.name, quantidade: qty, unitario: unit }])
                    }}>Adicionar</Button>
                  </div>
                </div>
                <div className="border rounded-md p-3">
                  <div className="font-medium mb-2">Adicionar Produto</div>
                  <div className="flex gap-2 items-center">
                    <select id="sel-produto" className="flex-1 border rounded px-2 py-1">{produtos.map(p => <option key={String(p.id)} value={String(p.id)}>{p.name}</option>)}</select>
                    <Input id="qtd-produto" type="number" min={1} defaultValue={1} className="w-20" />
                    <Input id="preco-produto" type="number" step="0.01" placeholder="Preço" className="w-28" />
                    <Button variant="outline" onClick={() => {
                      const sel = document.getElementById('sel-produto') as HTMLSelectElement
                      if (!sel || !sel.value) return
                      const prod = produtos.find(p => String(p.id) === sel.value)
                      const qty = Number((document.getElementById('qtd-produto') as HTMLInputElement)?.value || '1')
                      const priceInput = (document.getElementById('preco-produto') as HTMLInputElement)?.value
                      const unit = priceInput ? Number(priceInput) : (prod?.price ?? 0)
                      if (!prod) return
                      setItens(prev => [...prev, { kind: 'produto', id: prod.id, nome: prod.name, quantidade: qty, unitario: unit }])
                    }}>Adicionar</Button>
                  </div>
                </div>
              </div>
              {itens.length > 0 && (
                <div className="border rounded-md">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Item</TableHead>
                        <TableHead>Qtd</TableHead>
                        <TableHead>Unitário</TableHead>
                        <TableHead>Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {itens.map((i, idx) => (
                        <TableRow key={idx}>
                          <TableCell>{i.kind}</TableCell>
                          <TableCell>{i.nome}</TableCell>
                          <TableCell>{i.quantidade}</TableCell>
                          <TableCell>R$ {i.unitario.toFixed(2)}</TableCell>
                          <TableCell>R$ {(i.quantidade * i.unitario).toFixed(2)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
              <div className="text-right text-sm text-muted-foreground">Total: R$ {itens.reduce((acc, i) => acc + i.quantidade * i.unitario, 0).toFixed(2)}</div>
            </div>
            <DialogFooter>
              <Button onClick={criarOS}>Criar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="overflow-hidden">
        <CardHeader>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <CardTitle>Lista de Ordens</CardTitle>
            <Button variant="outline" size="sm" onClick={exportPdf}>Exportar PDF (detalhado)</Button>
          </div>
        </CardHeader>
        <CardContent className="max-h-[65vh] overflow-auto">
          <div className="flex gap-4 mb-4 sticky top-0 bg-card/60 backdrop-blur z-10 py-2">
            <Input
              placeholder="Buscar por cliente ou número da OS..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>OS</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell>#{String(o.id).padStart(4, "0")}</TableCell>
                    <TableCell>{o.cliente}</TableCell>
                    <TableCell>{o.status}</TableCell>
                    <TableCell>R$ {o.total.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

