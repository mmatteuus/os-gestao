import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Phone, 
  Mail,
  MapPin
} from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { toast } from "@/hooks/use-toast"
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { getCompany, loadImageData } from '@/lib/company'
import { downloadXlsx } from '@/lib/utils'
import { apiFetch } from '@/lib/api'

type Cliente = {
  id: number
  serverId?: number | string
  nome: string
  cpf_cnpj: string
  endereco: string
  telefone: string
  email: string
  ordensAtivas: number
}

export default function Clientes() {
  const [searchTerm, setSearchTerm] = useState("")
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState({ nome: "", cpf_cnpj: "", endereco: "", telefone: "", email: "" })

  const [clientes, setClientes] = useState<Cliente[]>([
    {
      id: 1,
      nome: "João Silva",
      cpf_cnpj: "123.456.789-00",
      endereco: "Rua das Flores, 123 - Centro",
      telefone: "(11) 99999-9999",
      email: "joao@email.com",
      ordensAtivas: 2
    }
  ])

  // Carrega clientes via Netlify Function (Neon)
  useEffect(() => {
    (async () => {
      try {
        
        const res = await apiFetch('clients')
        if (!res.ok) return
        const json = await res.json()
        const data = (json?.data || []) as Array<{ id: string | number, name?: string | null, cpf_cnpj?: string | null, email?: string | null, phone?: string | null, address?: string | null }>
        if (data.length) {
          const mapped: Cliente[] = data.map((c, idx) => ({
            id: idx + 1,
            serverId: c.id,
            nome: c.name ?? '-',
            cpf_cnpj: c.cpf_cnpj ?? '-',
            endereco: c.address ?? '-',
            telefone: c.phone ?? '-',
            email: c.email ?? '-',
            ordensAtivas: 0,
          }))
          setClientes(mapped)
        }
      } catch (e) { if (import.meta.env.DEV) console.warn('Falha ao carregar clientes', e) }
    })()
  }, [])

  const filteredClientes = clientes.filter(cliente =>
    cliente.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cliente.cpf_cnpj.includes(searchTerm) ||
    cliente.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatDocument = (doc: string) => {
    return doc.length === 14 ? "CNPJ" : "CPF"
  }

  const openCreate = () => { setForm({ nome: "", cpf_cnpj: "", endereco: "", telefone: "", email: "" }); setEditingId(null); setIsCreateOpen(true) }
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
    doc.text('Clientes', margin, margin + 48)
    const rows = filteredClientes.map(c => [c.nome, c.cpf_cnpj, c.email, c.telefone, c.endereco])
    autoTable(doc, {
      startY: margin + 60,
      head: [[ 'Nome', 'CPF/CNPJ', 'Email', 'Telefone', 'Endereço' ]],
      body: rows,
      styles: { font: 'helvetica', fontSize: 10 },
      headStyles: { fillColor: [30, 64, 175] },
      margin: { left: margin, right: margin }
    })
    doc.save('clientes.pdf')
  }
  const openEdit = (id: number) => {
    const c = clientes.find(c => c.id === id)
    if (!c) return
    setForm({ nome: c.nome, cpf_cnpj: c.cpf_cnpj, endereco: c.endereco, telefone: c.telefone, email: c.email })
    setEditingId(id)
    setIsEditOpen(true)
  }

  const save = async () => {
    if (!form.nome.trim()) return toast({ title: 'Nome é obrigatório' })
    const payload = { name: form.nome, cpf_cnpj: form.cpf_cnpj || null, email: form.email || null, phone: form.telefone || null, address: form.endereco || null }
    if (editingId) {
      const current = clientes.find(c => c.id === editingId)
      const serverId = current?.serverId
      try {
        if (serverId) {
        const headers: Record<string, string> = { 'content-type': 'application/json' }
        const res = await apiFetch('clients', { method: 'PUT', headers, body: JSON.stringify({ id: serverId, ...payload }) })
          if (!res.ok) throw new Error('update failed')
        }
        setClientes(prev => prev.map(c => c.id === editingId ? { ...c, nome: form.nome, endereco: form.endereco, telefone: form.telefone, email: form.email } : c))
        toast({ title: 'Cliente atualizado' })
        setIsEditOpen(false)
      } catch { toast({ title: 'Falha ao atualizar no banco' }) }
    } else {
      try {
        const headers: Record<string, string> = { 'content-type': 'application/json' }
        const res = await apiFetch('clients', { method: 'POST', headers, body: JSON.stringify(payload) })
        let serverId: string | number | undefined
        if (res.ok) { const json = await res.json(); serverId = json?.data?.id }
        const id = Math.max(0, ...clientes.map(c => c.id)) + 1
        setClientes(prev => [...prev, { id, serverId, nome: form.nome, cpf_cnpj: form.cpf_cnpj || '-', endereco: form.endereco, telefone: form.telefone, email: form.email, ordensAtivas: 0 }])
        toast({ title: 'Cliente criado' })
        setIsCreateOpen(false)
      } catch { toast({ title: 'Falha ao criar no banco' }) }
    }
  }

  const removeItem = async (id: number) => {
    const current = clientes.find(c => c.id === id)
    const serverId = current?.serverId
    try {
      if (serverId) {
        const headers: Record<string, string> = { 'content-type': 'application/json' }
        await apiFetch('clients', { method: 'DELETE', headers, body: JSON.stringify({ id: serverId }) })
      }
      setClientes(prev => prev.filter(c => c.id !== id))
      toast({ title: 'Cliente removido' })
    } catch { toast({ title: 'Falha ao remover no banco' }) }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Clientes</h1>
          <p className="text-muted-foreground">Gerencie seus clientes</p>
        </div>
        
        <div className="flex gap-2">
        <Button variant="outline" onClick={exportPdf}>Exportar PDF</Button>
        <Button variant="outline" onClick={() => {
          const rows = filteredClientes.map(c => ({
            Nome: c.nome,
            Email: c.email,
            Telefone: c.telefone,
            Endereco: c.endereco,
            OrdensAtivas: c.ordensAtivas,
          }))
          downloadXlsx('clientes.xlsx', rows)
        }}>Exportar Excel</Button>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreate}>
              <Plus className="w-4 h-4 mr-2" />
              Novo Cliente
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Novo Cliente</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Nome</Label>
                <Input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <Label>CPF</Label>
                  <Input type="tel" inputMode="numeric" value={form.cpf_cnpj} onChange={(e) => setForm({ ...form, cpf_cnpj: e.target.value.replace(/\D/g,'').slice(0,11) })} />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div>
                  <Label>Telefone</Label>
                  <Input type="tel" inputMode="numeric" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value.replace(/\D/g,'').slice(0,11) })} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label>CEP</Label>
                  <Input placeholder="Somente números" inputMode="numeric" onBlur={async (e) => {
                    const cep = e.target.value.replace(/\D/g,'')
                    if (cep.length === 8) {
                      try {
                        const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`)
                        const j = await r.json()
                        if (!j.erro) {
                          const end = `${j.logradouro || ''}, ${j.bairro || ''} - ${j.localidade || ''}/${j.uf || ''}`.replace(/^[,\s]+|[,\s]+$/g,'')
                          setForm(prev => ({ ...prev, endereco: end }))
                        }
                      } catch {}
                    }
                  }} />
                </div>
                <div>
                  <Label>Endereço</Label>
                  <Input value={form.endereco} onChange={(e) => setForm({ ...form, endereco: e.target.value })} />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={save}>Salvar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Buscar por nome, documento ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{clientes.length}</div>
            <p className="text-xs text-muted-foreground">Total de Clientes</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{clientes.filter(c => c.ordensAtivas > 0).length}</div>
            <p className="text-xs text-muted-foreground">Com Ordens Ativas</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{clientes.reduce((acc, c) => acc + c.ordensAtivas, 0)}</div>
            <p className="text-xs text-muted-foreground">Ordens em Andamento</p>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Clientes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Documento</TableHead>
                <TableHead>Contato</TableHead>
                <TableHead>Endereço</TableHead>
                <TableHead>Ordens</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClientes.map((cliente) => (
                <TableRow key={cliente.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{cliente.nome}</div>
                      <div className="text-sm text-muted-foreground">
                        {formatDocument(cliente.cpf_cnpj)}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <code className="text-sm">{cliente.cpf_cnpj}</code>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center text-sm">
                        <Phone className="w-3 h-3 mr-1" />
                        {cliente.telefone}
                      </div>
                      <div className="flex items-center text-sm">
                        <Mail className="w-3 h-3 mr-1" />
                        {cliente.email}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <MapPin className="w-3 h-3 mr-1" />
                      {cliente.endereco}
                    </div>
                  </TableCell>
                  <TableCell>
                    {cliente.ordensAtivas > 0 ? (
                      <Badge variant="default">
                        {cliente.ordensAtivas} ativa{cliente.ordensAtivas > 1 ? 's' : ''}
                      </Badge>
                    ) : (
                      <Badge variant="secondary">Nenhuma</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Dialog open={isEditOpen && editingId === cliente.id} onOpenChange={(o)=>{ if(!o){ setIsEditOpen(false); setEditingId(null)} }}>
                        <Button aria-label="Editar Cliente" variant="ghost" size="icon" onClick={() => openEdit(cliente.id)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Editar Cliente</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-3">
                            <div>
                              <Label>Nome</Label>
                              <Input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <Label>Email</Label>
                                <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                              </div>
                              <div>
                                <Label>Telefone</Label>
                                <Input value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} />
                              </div>
                            </div>
                            <div>
                              <Label>Endereço</Label>
                              <Input value={form.endereco} onChange={(e) => setForm({ ...form, endereco: e.target.value })} />
                            </div>
                          </div>
                          <DialogFooter>
                            <Button onClick={save}>Salvar</Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button aria-label="Remover Cliente" variant="ghost" size="icon">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remover cliente?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta ação removerá o cliente da lista e não poderá ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => removeItem(cliente.id)}>Remover</AlertDialogAction>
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
          
          {filteredClientes.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Nenhum cliente encontrado</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
