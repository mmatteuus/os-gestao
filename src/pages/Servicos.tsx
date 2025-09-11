import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search, Edit, Trash2 } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "@/hooks/use-toast"
import { downloadXlsx } from "@/lib/utils"
import { apiFetch } from "@/lib/api"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"

type Servico = {
  id: number
  serverId?: number | string
  nome: string
  descricao: string
  preco: number
}

export default function Servicos() {
  const [searchTerm, setSearchTerm] = useState("")
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState({ nome: "", descricao: "", preco: "" })
  const [produtos, setProdutos] = useState<Array<{ id: string | number; name: string; price?: number | null }>>([])
  const [comp, setComp] = useState<Array<{ id: string | number; product_id: string | number; name: string; quantity: number; unit_price: number | null }>>([])
  const [compSel, setCompSel] = useState<string>("")
  const [compQty, setCompQty] = useState<string>("1")
  const [compUnit, setCompUnit] = useState<string>("")
  
  const [servicos, setServicos] = useState<Servico[]>([
    { id: 1, nome: "Manutenção de Notebook", descricao: "Limpeza e formatação", preco: 120.00 },
    { id: 2, nome: "Instalação de Software", descricao: "Instalação e configuração", preco: 80.00 },
    { id: 3, nome: "Recuperação de Dados", descricao: "Recuperação de HD danificado", preco: 350.00 }
  ])

  // Carrega serviços via Netlify Function (Neon)
  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetch('services')
        if (!res.ok) return
        const json = await res.json()
        const data = (json?.data || []) as Array<{ id: string | number, name: string, description?: string | null, price?: number | null }>
        if (data.length) {
          const mapped: Servico[] = data.map((s, idx) => ({
            id: idx + 1,
            serverId: s.id,
            nome: s.name,
            descricao: s.description ?? '',
            preco: s.price ?? 0,
          }))
          setServicos(mapped)
        }
      } catch (err) {
        if (import.meta.env.DEV) console.warn('Falha ao carregar serviços (functions)', err)
      }
    })()
  }, [])

  const filteredServicos = servicos.filter((s) =>
    s.nome.toLowerCase().includes(searchTerm.toLowerCase())
  )
  const resetForm = () => setForm({ nome: "", descricao: "", preco: "" })
  const openCreate = () => { resetForm(); setEditingId(null); setIsCreateOpen(true) }
  const openEdit = (id: number) => {
    const s = servicos.find(s => s.id === id)
    if (!s) return
    setForm({ nome: s.nome, descricao: s.descricao, preco: String(s.preco) })
    setEditingId(id)
    setIsEditOpen(true)
    ;(async () => {
      try {
        const pr = await apiFetch('products')
        if (pr.ok) {
          const j: { data?: Array<{ id: string | number; name: string; price?: number | null }> } = await pr.json()
          setProdutos(j.data || [])
          if (!compSel && j.data && j.data.length) setCompSel(String(j.data[0].id))
        }
      } catch (e) { if (import.meta.env.DEV) console.warn('prod load', e) }
      try {
        const serverId = s.serverId
        if (serverId) {
          const cr = await apiFetch('service-composition?service_id=' + encodeURIComponent(String(serverId)))
          if (cr.ok) {
            const cj: { data?: Array<{ id: string | number; product_id: string | number; quantity: number; unit_price: number | null; name: string | null }> } = await cr.json()
            setComp((cj.data || []).map(i => ({ id: i.id, product_id: i.product_id, quantity: i.quantity, unit_price: i.unit_price, name: i.name || '-' })))
          } else setComp([])
        } else setComp([])
      } catch (e) { if (import.meta.env.DEV) console.warn('comp load', e) }
    })()
  }

  const save = async () => {
    const preco = parseFloat(form.preco || '0')
    if (!form.nome.trim()) return toast({ title: 'Nome obrigatório' })
    if (editingId) {
      const current = servicos.find(s => s.id === editingId)
      const serverId = current?.serverId
      try {
        if (serverId) {
          const headers: Record<string, string> = { 'content-type': 'application/json' }
          const res = await apiFetch('services', {
            method: 'PUT',
            headers,
            body: JSON.stringify({ id: serverId, name: form.nome, description: form.descricao, price: preco })
          })
          if (!res.ok) throw new Error('update failed')
        }
        setServicos(prev => prev.map(s => s.id === editingId ? { ...s, nome: form.nome, descricao: form.descricao, preco } : s))
        toast({ title: 'Serviço atualizado' })
        setIsEditOpen(false)
      } catch {
        toast({ title: 'Falha ao atualizar no banco' })
      }
    } else {
      try {
        const headers: Record<string, string> = { 'content-type': 'application/json' }
        const res = await apiFetch('services', {
          method: 'POST',
          headers,
          body: JSON.stringify({ name: form.nome, description: form.descricao, price: preco })
        })
        let serverId: string | number | undefined
        if (res.ok) {
          const json = await res.json()
          serverId = json?.data?.id
        }
        const id = Math.max(0, ...servicos.map(s => s.id)) + 1
        setServicos(prev => [...prev, { id, serverId, nome: form.nome, descricao: form.descricao, preco }])
        toast({ title: 'Serviço criado' })
        setIsCreateOpen(false)
      } catch {
        toast({ title: 'Falha ao criar no banco' })
      }
    }
  }
  const removeItem = async (id: number) => {
    const current = servicos.find(s => s.id === id)
    const serverId = current?.serverId
    try {
      if (serverId) {
        const headers: Record<string, string> = { 'content-type': 'application/json' }
        await apiFetch('services', {
          method: 'DELETE',
          headers,
          body: JSON.stringify({ id: serverId })
        })
      }
      setServicos(prev => prev.filter(s => s.id !== id))
      toast({ title: 'Serviço removido' })
    } catch {
      toast({ title: 'Falha ao remover no banco' })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Serviços</h1>
          <p className="text-muted-foreground">Gerencie seus serviços oferecidos</p>
        </div>
        <Button variant="outline" onClick={() => {
          const rows = filteredServicos.map(s => ({
            Nome: s.nome,
            Descricao: s.descricao,
            Preco: s.preco,
          }))
          downloadXlsx('servicos.xlsx', rows)
        }}>Exportar Excel</Button>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreate}><Plus className="w-4 h-4 mr-2" />Novo Serviço</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Novo Serviço</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Nome</Label>
                <Input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
              </div>
              <div>
                <Label>Descrição</Label>
                <Input value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} />
              </div>
              <div>
                <Label>Preço</Label>
                <Input type="number" step="0.01" value={form.preco} onChange={(e) => setForm({ ...form, preco: e.target.value })} />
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
              placeholder="Buscar serviços..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Lista de serviços</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Serviço</TableHead>
                <TableHead>Preço</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredServicos.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{s.nome}</div>
                      <div className="text-sm text-muted-foreground">{s.descricao}</div>
                    </div>
                  </TableCell>
                  <TableCell>R$ {s.preco.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Dialog open={isEditOpen && editingId === s.id} onOpenChange={(o) => { if(!o){ setIsEditOpen(false); setEditingId(null) } }}>
                        <Button aria-label="Editar Serviço" variant="ghost" size="icon" onClick={() => openEdit(s.id)}><Edit className="w-4 h-4" /></Button>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Editar Serviço</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-3">
                            <div>
                              <Label>Nome</Label>
                              <Input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
                            </div>
                            <div>
                              <Label>Descrição</Label>
                              <Input value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} />
                            </div>
                            <div>
                              <Label>Preço</Label>
                              <Input type="number" step="0.01" value={form.preco} onChange={(e) => setForm({ ...form, preco: e.target.value })} />
                            </div>
                          </div>
                          {editingId && (
                            <div className="mt-4 border rounded-md p-3">
                              <div className="font-medium mb-2">Produtos usados neste serviço</div>
                              <div className="flex gap-2 items-center mb-2">
                                <select className="flex-1 border rounded px-2 py-1" value={compSel} onChange={(e) => setCompSel(e.target.value)}>
                                  {produtos.map(p => <option key={String(p.id)} value={String(p.id)}>{p.name}</option>)}
                                </select>
                                <Input className="w-20" type="number" min={1} value={compQty} onChange={(e) => setCompQty(e.target.value)} />
                                <Input className="w-28" type="number" step="0.01" placeholder="Preço" value={compUnit} onChange={(e) => setCompUnit(e.target.value)} />
                                <Button variant="outline" onClick={async () => {
                                  const svc = servicos.find(x => x.id === editingId)
                                  if (!svc?.serverId || !compSel) return
                                  const headers: Record<string, string> = { 'content-type': 'application/json' }
                                  const payload = { service_id: svc.serverId, product_id: compSel, quantity: Number(compQty || '1'), unit_price: compUnit ? Number(compUnit) : null }
                                  try {
                                  const r = await apiFetch('service-composition', { method: 'POST', headers, body: JSON.stringify(payload) })
                                    if (r.ok) {
                                      const j = await r.json()
                                      const prod = produtos.find(p => String(p.id) === String(compSel))
                                      setComp(prev => [...prev, { id: j?.data?.id, product_id: compSel, name: prod?.name || '-', quantity: Number(compQty || '1'), unit_price: compUnit ? Number(compUnit) : null }])
                                      toast({ title: 'Produto adicionado ao serviço' })
                                    }
                                  } catch (e) { toast({ title: 'Falha ao adicionar produto' }) }
                                }}>Adicionar</Button>
                              </div>
                              {comp.length > 0 && (
                                <div className="overflow-x-auto">
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Produto</TableHead>
                                        <TableHead>Qtd</TableHead>
                                        <TableHead>Unitário</TableHead>
                                        <TableHead>Total</TableHead>
                                        <TableHead></TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {comp.map(item => (
                                        <TableRow key={String(item.id)}>
                                          <TableCell>{item.name}</TableCell>
                                          <TableCell>{item.quantity}</TableCell>
                                          <TableCell>{item.unit_price != null ? `R$ ${item.unit_price.toFixed(2)}` : '-'}</TableCell>
                                          <TableCell>{item.unit_price != null ? `R$ ${(item.unit_price * item.quantity).toFixed(2)}` : '-'}</TableCell>
                                          <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" onClick={async () => {
                                              try {
                                                const r = await apiFetch('service-composition', { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: item.id }) })
                                                if (r.ok) setComp(prev => prev.filter(x => x.id !== item.id))
                                              } catch {}
                                            }}>
                                              <Trash2 className="w-4 h-4" />
                                            </Button>
                                          </TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>
                                </div>
                              )}
                              <div className="mt-3 text-right text-sm">
                                <span className="text-muted-foreground">Total materiais: </span>
                                <strong>
                                  {(() => {
                                    const t = comp.reduce((acc, i) => acc + (i.unit_price ? i.unit_price * i.quantity : 0), 0)
                                    return `R$ ${t.toFixed(2)}`
                                  })()}
                                </strong>
                              </div>
                            </div>
                          )}
                          <DialogFooter>
                            <Button onClick={save}>Salvar</Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button aria-label="Remover serviço?" variant="ghost" size="icon"><Trash2 className="w-4 h-4" /></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remover serviço?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta ação removerá o serviço da lista e não poderá ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => removeItem(s.id)}>Remover</AlertDialogAction>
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
