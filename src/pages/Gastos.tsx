import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Edit, Trash2, TrendingDown } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { toast } from "@/hooks/use-toast"

type Gasto = {
  id: number
  serverId?: number | string
  descricao: string
  valor: number
  data: string
  categoria: string
  ordem_servico_id: number | null
}

export default function Gastos() {
  const [searchTerm, setSearchTerm] = useState("")
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState({ descricao: "", valor: "", data: "", categoria: "", ordem_servico_id: "" })
  
  const [gastos, setGastos] = useState<Gasto[]>([
    { id: 1, descricao: "Compra de peças", valor: 450.00, data: "2024-01-15", categoria: "Material", ordem_servico_id: 1 }
  ])

  // Carrega gastos via Netlify Function (Neon)
  useEffect(() => {
    (async () => {
      try {
        const headers: Record<string, string> = {}
        const key = import.meta.env.VITE_API_ROUTE_KEY as string | undefined
        if (key) headers['X-API-Key'] = key
        const res = await fetch('/.netlify/functions/expenses', { headers })
        if (!res.ok) return
        const json = await res.json()
        const data = (json?.data || []) as Array<{ id: string | number, description: string, category: string, expense_date?: string | null, value?: number | null }>
        if (data.length) {
          const mapped: Gasto[] = data.map((e, idx) => ({
            id: idx + 1,
            serverId: e.id,
            descricao: e.description,
            valor: e.value ?? 0,
            data: e.expense_date ?? new Date().toISOString(),
            categoria: e.category,
            ordem_servico_id: null,
          }))
          setGastos(mapped)
        }
      } catch {}
    })()
  }, [])

  const filteredGastos = gastos.filter(gasto =>
    gasto.descricao.toLowerCase().includes(searchTerm.toLowerCase()) ||
    gasto.categoria.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalGastos = gastos.reduce((acc, gasto) => acc + gasto.valor, 0)
  const gastosGerais = gastos.filter(g => !g.ordem_servico_id)
  const gastosOS = gastos.filter(g => g.ordem_servico_id)

  const openCreate = () => { setForm({ descricao: "", valor: "", data: "", categoria: "", ordem_servico_id: "" }); setEditingId(null); setIsCreateOpen(true) }
  const openEdit = (id: number) => {
    const g = gastos.find(g => g.id === id)
    if (!g) return
    setForm({ descricao: g.descricao, valor: String(g.valor), data: g.data.substring(0,10), categoria: g.categoria, ordem_servico_id: g.ordem_servico_id ? String(g.ordem_servico_id) : "" })
    setEditingId(id)
    setIsEditOpen(true)
  }

  const save = async () => {
    if (!form.descricao.trim() || !form.categoria.trim()) return toast({ title: 'Descrição e categoria são obrigatórias' })
    const payload = { description: form.descricao, category: form.categoria, expense_date: form.data || null, value: parseFloat(form.valor || '0') }
    if (editingId) {
      const current = gastos.find(g => g.id === editingId)
      const serverId = (current as any)?.serverId
      try {
        if (serverId) {
          const headers: Record<string, string> = { 'content-type': 'application/json' }
          const key = import.meta.env.VITE_API_ROUTE_KEY as string | undefined
          if (key) headers['X-API-Key'] = key
          const res = await fetch('/.netlify/functions/expenses', { method: 'PUT', headers, body: JSON.stringify({ id: serverId, ...payload }) })
          if (!res.ok) throw new Error('update failed')
        }
        setGastos(prev => prev.map(g => g.id === editingId ? { ...g, descricao: form.descricao, categoria: form.categoria, valor: payload.value, data: payload.expense_date ?? g.data } : g))
        toast({ title: 'Gasto atualizado' })
        setIsEditOpen(false)
      } catch { toast({ title: 'Falha ao atualizar no banco' }) }
    } else {
      try {
        const headers: Record<string, string> = { 'content-type': 'application/json' }
        const key = import.meta.env.VITE_API_ROUTE_KEY as string | undefined
        if (key) headers['X-API-Key'] = key
        const res = await fetch('/.netlify/functions/expenses', { method: 'POST', headers, body: JSON.stringify(payload) })
        let serverId: string | number | undefined
        if (res.ok) { const json = await res.json(); serverId = json?.data?.id }
        const id = Math.max(0, ...gastos.map(g => g.id)) + 1
        setGastos(prev => [...prev, { id, serverId, descricao: form.descricao, categoria: form.categoria, valor: payload.value, data: payload.expense_date ?? new Date().toISOString(), ordem_servico_id: null }])
        toast({ title: 'Gasto criado' })
        setIsCreateOpen(false)
      } catch { toast({ title: 'Falha ao criar no banco' }) }
    }
  }

  const removeItem = async (id: number) => {
    const current = gastos.find(g => g.id === id)
    const serverId = (current as any)?.serverId
    try {
      if (serverId) {
        const headers: Record<string, string> = { 'content-type': 'application/json' }
        const key = import.meta.env.VITE_API_ROUTE_KEY as string | undefined
        if (key) headers['X-API-Key'] = key
        await fetch('/.netlify/functions/expenses', { method: 'DELETE', headers, body: JSON.stringify({ id: serverId }) })
      }
      setGastos(prev => prev.filter(g => g.id !== id))
      toast({ title: 'Gasto removido' })
    } catch { toast({ title: 'Falha ao remover no banco' }) }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gastos</h1>
          <p className="text-muted-foreground">Controle seus gastos e despesas</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreate}><Plus className="w-4 h-4 mr-2" />Novo Gasto</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Novo Gasto</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Descrição</Label>
                <Input value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label>Categoria</Label>
                  <Input value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} />
                </div>
                <div>
                  <Label>Valor</Label>
                  <Input type="number" step="0.01" value={form.valor} onChange={(e) => setForm({ ...form, valor: e.target.value })} />
                </div>
              </div>
              <div>
                <Label>Data</Label>
                <Input type="date" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={save}>Salvar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Buscar gastos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold">R$ {totalGastos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                <p className="text-xs text-muted-foreground">Total de Gastos</p>
              </div>
              <TrendingDown className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{gastosGerais.length}</div>
            <p className="text-xs text-muted-foreground">Gastos Gerais</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{gastosOS.length}</div>
            <p className="text-xs text-muted-foreground">Gastos por OS</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Gastos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Descrição</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Vinculação</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredGastos.map((gasto) => (
                <TableRow key={gasto.id}>
                  <TableCell>
                    <div className="font-medium">{gasto.descricao}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{gasto.categoria}</Badge>
                  </TableCell>
                  <TableCell>R$ {gasto.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</TableCell>
                  <TableCell>{new Date(gasto.data).toLocaleDateString('pt-BR')}</TableCell>
                  <TableCell>
                    {gasto.ordem_servico_id ? (
                      <Badge variant="default">OS #{gasto.ordem_servico_id.toString().padStart(4, '0')}</Badge>
                    ) : (
                      <Badge variant="secondary">Geral</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Dialog open={isEditOpen && editingId === gasto.id} onOpenChange={(o)=>{ if(!o){ setIsEditOpen(false); setEditingId(null) } }}>
                        <Button aria-label="Editar Gasto" variant="ghost" size="icon" onClick={() => openEdit(gasto.id)}><Edit className="w-4 h-4" /></Button>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Editar Gasto</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-3">
                            <div>
                              <Label>Descrição</Label>
                              <Input value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <Label>Categoria</Label>
                                <Input value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} />
                              </div>
                              <div>
                                <Label>Valor</Label>
                                <Input type="number" step="0.01" value={form.valor} onChange={(e) => setForm({ ...form, valor: e.target.value })} />
                              </div>
                            </div>
                            <div>
                              <Label>Data</Label>
                              <Input type="date" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} />
                            </div>
                          </div>
                          <DialogFooter>
                            <Button onClick={save}>Salvar</Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button aria-label="Remover Gasto" variant="ghost" size="icon"><Trash2 className="w-4 h-4" /></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remover gasto?</AlertDialogTitle>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => removeItem(gasto.id)}>Remover</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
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
