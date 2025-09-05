import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search, Edit, Trash2 } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "@/hooks/use-toast"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"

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
  
  const [servicos, setServicos] = useState<Servico[]>([
    { id: 1, nome: "Manutenção de Notebook", descricao: "Limpeza e formatação", preco: 120.00 },
    { id: 2, nome: "Instalação de Software", descricao: "Instalação e configuração", preco: 80.00 },
    { id: 3, nome: "Recuperação de Dados", descricao: "Recuperação de HD danificado", preco: 350.00 }
  ])

  // Carrega serviços via Netlify Function (Neon)
  useEffect(() => {
    (async () => {
      try {
        const headers: Record<string, string> = {}
        const key = import.meta.env.VITE_API_ROUTE_KEY as string | undefined
        if (key) headers['X-API-Key'] = key
        const res = await fetch('/.netlify/functions/services', { headers })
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
        // Silencia em dev se a function não estiver rodando
        if (import.meta.env.DEV) console.warn('Falha ao carregar serviços (functions)', err)
      }
    })()
  }, [])

  const filteredServicos = servicos.filter(servico =>
    servico.nome.toLowerCase().includes(searchTerm.toLowerCase())
  )
  const resetForm = () => setForm({ nome: "", descricao: "", preco: "" })
  const openCreate = () => { resetForm(); setEditingId(null); setIsCreateOpen(true) }
  const openEdit = (id: number) => {
    const s = servicos.find(s => s.id === id)
    if (!s) return
    setForm({ nome: s.nome, descricao: s.descricao, preco: String(s.preco) })
    setEditingId(id)
    setIsEditOpen(true)
  }

  const save = async () => {
    const preco = parseFloat(form.preco || '0')
    if (!form.nome.trim()) return toast({ title: 'Nome obrigatório' })
    if (editingId) {
      const current = servicos.find(s => s.id === editingId)
      const serverId = (current as any)?.serverId
      try {
        if (serverId) {
          const headers: Record<string, string> = { 'content-type': 'application/json' }
          const key = import.meta.env.VITE_API_ROUTE_KEY as string | undefined
          if (key) headers['X-API-Key'] = key
          const res = await fetch('/.netlify/functions/services', {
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
        const key = import.meta.env.VITE_API_ROUTE_KEY as string | undefined
        if (key) headers['X-API-Key'] = key
        const res = await fetch('/.netlify/functions/services', {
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
    const serverId = (current as any)?.serverId
    try {
      if (serverId) {
        const headers: Record<string, string> = { 'content-type': 'application/json' }
        const key = import.meta.env.VITE_API_ROUTE_KEY as string | undefined
        if (key) headers['X-API-Key'] = key
        await fetch('/.netlify/functions/services', {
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
          <CardTitle>Lista de Serviços</CardTitle>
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
              {filteredServicos.map((servico) => (
                <TableRow key={servico.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{servico.nome}</div>
                      <div className="text-sm text-muted-foreground">{servico.descricao}</div>
                    </div>
                  </TableCell>
                  <TableCell>R$ {servico.preco.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Dialog open={isEditOpen && editingId === servico.id} onOpenChange={(o) => { if(!o){ setIsEditOpen(false); setEditingId(null) } }}>
                        <Button aria-label="Editar Serviço" variant="ghost" size="icon" onClick={() => openEdit(servico.id)}><Edit className="w-4 h-4" /></Button>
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
                          <DialogFooter>
                            <Button onClick={save}>Salvar</Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button aria-label="Remover Serviço" variant="ghost" size="icon"><Trash2 className="w-4 h-4" /></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remover serviço?</AlertDialogTitle>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => removeItem(servico.id)}>Remover</AlertDialogAction>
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
