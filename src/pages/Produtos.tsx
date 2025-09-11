import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Edit, Trash2, Package } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { toast } from "@/hooks/use-toast"
import { useEffect } from "react"
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { getCompany, loadImageData } from '@/lib/company'
import { downloadXlsx } from '@/lib/utils'
import { apiFetch } from '@/lib/api'

interface ServerProduct {
  id: string | number
  name: string
  description?: string | null
  price?: number | null
}

interface Produto {
  id: number
  serverId?: string | number
  nome: string
  descricao: string
  preco_venda: number
  custo: number
}

export default function Produtos() {
  const [searchTerm, setSearchTerm] = useState("")
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState({ nome: "", descricao: "", preco_venda: "", custo: "" })
  
  const [produtos, setProdutos] = useState([
    { id: 1, nome: "Notebook Dell", descricao: "Notebook i7 16GB RAM", preco_venda: 3500.00, custo: 2800.00 },
    { id: 2, nome: "Mouse Logitech", descricao: "Mouse wireless", preco_venda: 150.00, custo: 80.00 },
    { id: 3, nome: "Teclado Mecânico", descricao: "Teclado gamer RGB", preco_venda: 450.00, custo: 280.00 }
  ])

  // Carrega produtos do banco via Netlify Function (Neon) se disponível
  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetch('products')
        if (!res.ok) throw new Error('fail')
        const json = await res.json()
        const data = (json?.data || []) as ServerProduct[]
        const mapped = data.map((p, idx) => ({
          id: idx + 1,
          serverId: p.id,
          nome: p.name,
          descricao: p.description ?? '',
          preco_venda: p.price ?? 0,
          custo: 0,
        })) as Produto[]
        setProdutos(mapped)
      } catch (err) {
        console.warn('Falha ao carregar produtos (functions)', err)
      }
    })()
  }, [])

  const filteredProdutos = produtos.filter(produto =>
    produto.nome.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const resetForm = () => setForm({ nome: "", descricao: "", preco_venda: "", custo: "" })

  const openCreate = () => { resetForm(); setEditingId(null); setIsCreateOpen(true) }
  const openEdit = (id: number) => {
    const p = produtos.find(p => p.id === id)
    if (!p) return
    setForm({ nome: p.nome, descricao: p.descricao, preco_venda: String(p.preco_venda), custo: String(p.custo) })
    setEditingId(id)
    setIsEditOpen(true)
  }
  const saveProduct = async () => {
    const preco = parseFloat(form.preco_venda || '0')
    const custo = parseFloat(form.custo || '0')
    if (!form.nome.trim()) return toast({ title: 'Nome obrigatório' })
    if (editingId) {
      const current = produtos.find(p => p.id === editingId)
      const serverId = (current as Produto | undefined)?.serverId
      try {
        if (serverId) {
        const headers: Record<string, string> = { 'content-type': 'application/json' }
        
        const res = await apiFetch('products', {
          method: 'PUT',
          headers,
          body: JSON.stringify({ id: serverId, name: form.nome, description: form.descricao, price: preco })
        })
          if (!res.ok) throw new Error('update failed')
        }
        setProdutos(prev => prev.map(p => p.id === editingId ? { ...p, nome: form.nome, descricao: form.descricao, preco_venda: preco, custo } : p))
        toast({ title: 'Produto atualizado' })
        setIsEditOpen(false)
      } catch (err) {
        toast({ title: 'Falha ao atualizar no banco' })
      }
    } else {
      try {
        const headers: Record<string, string> = { 'content-type': 'application/json' }
        
        const res = await apiFetch('products', {
          method: 'POST',
          headers,
          body: JSON.stringify({ name: form.nome, description: form.descricao, price: preco, stock: 0 })
        })
        let serverId: string | number | undefined
        if (res.ok) {
          const json = await res.json()
          serverId = json?.data?.id
        }
        const id = Math.max(0, ...produtos.map(p => p.id)) + 1
        setProdutos(prev => [...prev, { id, serverId, nome: form.nome, descricao: form.descricao, preco_venda: preco, custo }])
        toast({ title: 'Produto criado' })
        setIsCreateOpen(false)
      } catch (err) {
        toast({ title: 'Falha ao criar no banco' })
      }
    }
  }

  const exportPdf = async () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' })
    const margin = 40
    const COMPANY = getCompany()
    const logo = await loadImageData(COMPANY.logoUrl)
    if (logo) doc.addImage(logo, 'PNG', margin, margin - 12, 32, 32)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.text(COMPANY.name, margin + (logo ? 40 : 0), margin)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text(`${COMPANY.phone} • ${COMPANY.email}`, margin + (logo ? 40 : 0), margin + 12)
    doc.text(COMPANY.address, margin + (logo ? 40 : 0), margin + 24)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(14)
    doc.text('Produtos', margin, margin + 48)
    const rows = filteredProdutos.map(p => [p.nome, p.descricao, `R$ ${p.preco_venda.toFixed(2)}`, `R$ ${p.custo.toFixed(2)}`])
    autoTable(doc, {
      startY: margin + 60,
      head: [[ 'Nome', 'Descrição', 'Preço', 'Custo' ]],
      body: rows,
      styles: { font: 'helvetica', fontSize: 10 },
      headStyles: { fillColor: [30, 64, 175] },
      margin: { left: margin, right: margin }
    })
    doc.save('produtos.pdf')
  }

  const removeProduct = async (id: number) => {
  const current = produtos.find(p => p.id === id)
  const serverId = (current as Produto | undefined)?.serverId
    try {
      if (serverId) {
        const headers: Record<string, string> = { 'content-type': 'application/json' }
        
        await apiFetch('products', {
          method: 'DELETE',
          headers,
          body: JSON.stringify({ id: serverId })
        })
      }
      setProdutos(prev => prev.filter(p => p.id !== id))
      toast({ title: 'Produto removido' })
    } catch (err) {
      toast({ title: 'Falha ao remover no banco' })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Produtos</h1>
          <p className="text-muted-foreground">Gerencie seu catálogo de produtos</p>
        </div>
        <div className="flex gap-2">
        <Button variant="outline" onClick={exportPdf}>Exportar PDF</Button>
        <Button variant="outline" onClick={() => {
          const rows = filteredProdutos.map(p => ({
            Nome: p.nome,
            Descricao: p.descricao,
            PrecoVenda: p.preco_venda,
            Custo: p.custo,
          }))
          downloadXlsx('produtos.xlsx', rows)
        }}>Exportar Excel</Button>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreate}><Plus className="w-4 h-4 mr-2" />Novo Produto</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Novo Produto</DialogTitle>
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label>Preço de venda</Label>
                  <Input type="number" step="0.01" value={form.preco_venda} onChange={(e) => setForm({ ...form, preco_venda: e.target.value })} />
                </div>
                <div>
                  <Label>Custo</Label>
                  <Input type="number" step="0.01" value={form.custo} onChange={(e) => setForm({ ...form, custo: e.target.value })} />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={saveProduct}>Salvar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Buscar produtos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Produtos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produto</TableHead>
                <TableHead>Preço de Venda</TableHead>
                <TableHead>Custo</TableHead>
                <TableHead>Margem</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProdutos.map((produto) => {
                const margem = ((produto.preco_venda - produto.custo) / produto.preco_venda * 100).toFixed(1)
                return (
                  <TableRow key={produto.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{produto.nome}</div>
                        <div className="text-sm text-muted-foreground">{produto.descricao}</div>
                      </div>
                    </TableCell>
                    <TableCell>R$ {produto.preco_venda.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</TableCell>
                    <TableCell>R$ {produto.custo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</TableCell>
                    <TableCell>
                      <Badge variant={parseFloat(margem) > 20 ? "default" : "secondary"}>
                        {margem}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Dialog open={isEditOpen && editingId === produto.id} onOpenChange={(o) => { if(!o){ setIsEditOpen(false); setEditingId(null) } }}>
                          <Button aria-label="Editar Produto" variant="ghost" size="icon" onClick={() => openEdit(produto.id)}><Edit className="w-4 h-4" /></Button>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Editar Produto</DialogTitle>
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
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <Label>Preço de venda</Label>
                                  <Input type="number" step="0.01" value={form.preco_venda} onChange={(e) => setForm({ ...form, preco_venda: e.target.value })} />
                                </div>
                                <div>
                                  <Label>Custo</Label>
                                  <Input type="number" step="0.01" value={form.custo} onChange={(e) => setForm({ ...form, custo: e.target.value })} />
                                </div>
                              </div>
                            </div>
                            <DialogFooter>
                              <Button onClick={saveProduct}>Salvar</Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                          <Button aria-label="Remover Produto" variant="ghost" size="icon"><Trash2 className="w-4 h-4" /></Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remover produto?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta ação removerá o produto da lista e não poderá ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => removeProduct(produto.id)}>Remover</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
