import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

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

  // Carregar lista inicial (GET)
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/.netlify/functions/orders")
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
      } catch (e) {
        if (import.meta.env.DEV) console.warn("Falha ao carregar ordens", e)
      }
    })()
  }, [])

  const filtered = ordens.filter(
    (o) =>
      o.cliente.toLowerCase().includes(search.toLowerCase()) ||
      String(o.id).includes(search)
  )

  async function criarOS() {
    try {
      const headers: Record<string, string> = { "content-type": "application/json" }
      const res = await fetch("/.netlify/functions/orders", {
        method: "POST",
        headers,
        body: JSON.stringify({ description: novaDesc || null }),
      })
      let createdId: number | undefined
      if (res.ok) {
        const json = await res.json()
        createdId = Number(json?.data?.id)
      }
      const nextId = createdId ?? (Math.max(0, ...ordens.map((o) => o.id)) + 1)
      setOrdens((prev) => [
        ...prev,
        {
          id: nextId,
          cliente: "Novo Cliente",
          status: "Em Andamento",
          total: 0,
          data_abertura: new Date().toISOString(),
        },
      ])
      setNovaDesc("")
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
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar Nova OS</DialogTitle>
              <DialogDescription>Informe uma descrição (opcional) e crie a OS</DialogDescription>
            </DialogHeader>
            <Input
              placeholder="Descrição da OS (opcional)"
              value={novaDesc}
              onChange={(e) => setNovaDesc(e.target.value)}
            />
            <DialogFooter>
              <Button onClick={criarOS}>Criar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Ordens</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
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
