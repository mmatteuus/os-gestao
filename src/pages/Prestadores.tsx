import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Edit, Trash2, Phone, Mail, MapPin, Download } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { useAuth } from '@/contexts/AuthContext'

type Colaborador = {
  id: number
  nome: string
  cpf: string
  telefone: string
  email: string
  endereco: string
  especialidades: string[]
  ativo: boolean
}

export default function Prestadores() {
  const { user } = useAuth()
  const [searchTerm, setSearchTerm] = useState("")
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState({ nome: "", cpf: "", telefone: "", email: "", endereco: "", especialidades: "" })

  const [colaboradores, setColaboradores] = useState<Colaborador[]>([
    { id: 1, nome: 'Carlos Silva', cpf: '123.456.789-00', telefone: '(11) 99999-9999', email: 'carlos@email.com', endereco: 'Rua A, 123', especialidades: ['Eletrônica', 'Informática'], ativo: true },
    { id: 2, nome: 'Ana Costa', cpf: '987.654.321-00', telefone: '(11) 88888-8888', email: 'ana@email.com', endereco: 'Rua B, 456', especialidades: ['Design Gráfico'], ativo: true },
  ])

  const filtered = colaboradores.filter(prestador =>
    prestador.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    prestador.especialidades.some(esp => esp.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  const openCreate = () => { setForm({ nome: "", cpf: "", telefone: "", email: "", endereco: "", especialidades: "" }); setEditingId(null); setIsCreateOpen(true) }
  const openEdit = (id: number) => {
    const p = colaboradores.find(p => p.id === id)
    if (!p) return
    setForm({ nome: p.nome, cpf: p.cpf, telefone: p.telefone, email: p.email, endereco: p.endereco, especialidades: p.especialidades.join(', ') })
    setEditingId(id)
    setIsCreateOpen(true)
  }
  const save = () => {
    if (!form.nome.trim()) return toast({ title: 'Nome é obrigatório' })
    if (form.cpf.replace(/\D/g,'').length !== 11) return toast({ title: 'CPF inválido' })
    if (!/^\d{10,11}$/.test(form.telefone.replace(/\D/g,''))) return toast({ title: 'Telefone inválido' })
    const esp = form.especialidades.split(',').map(s => s.trim()).filter(Boolean)
    if (editingId) {
      setColaboradores(prev => prev.map(p => p.id === editingId ? { ...p, nome: form.nome, cpf: form.cpf, telefone: form.telefone, email: form.email, endereco: form.endereco, especialidades: esp } : p))
      toast({ title: 'Colaborador atualizado' })
    } else {
      const id = Math.max(0, ...colaboradores.map(p => p.id)) + 1
      setColaboradores(prev => [...prev, { id, nome: form.nome, cpf: form.cpf, telefone: form.telefone, email: form.email, endereco: form.endereco, especialidades: esp, ativo: true }])
      toast({ title: 'Colaborador criado' })
    }
    setIsCreateOpen(false)
  }

  const exportPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' })
    const margin = 40
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.text('Colaboradores', margin, margin)
    const rows = filtered.map(c => [c.nome, c.cpf, c.telefone, c.email, c.endereco, c.especialidades.join(', ')])
    autoTable(doc, { startY: margin + 16, head: [[ 'Nome', 'CPF', 'Telefone', 'Email', 'Endereço', 'Especialidades' ]], body: rows, styles: { font: 'helvetica', fontSize: 10 }, headStyles: { fillColor: [30,64,175] }, margin: { left: margin, right: margin } })
    doc.save('colaboradores.pdf')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Colaboradores</h1>
          <p className="text-muted-foreground">Gerencie seus Colaboradores de serviço</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportPdf}><Download className="w-4 h-4 mr-2" />Exportar PDF</Button>
          <Button onClick={() => { openCreate() }}>
            <Plus className="w-4 h-4 mr-2" />Novo Colaborador
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Buscar Colaboradores..."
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
            <div className="text-2xl font-bold">{colaboradores.length}</div>
            <p className="text-xs text-muted-foreground">Total de Colaboradores</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{colaboradores.filter(p => p.ativo).length}</div>
            <p className="text-xs text-muted-foreground">Ativos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{[...new Set(colaboradores.flatMap(p => p.especialidades))].length}</div>
            <p className="text-xs text-muted-foreground">Especialidades</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Colaboradores</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Prestador</TableHead>
                  <TableHead>Contato</TableHead>
                  <TableHead>Especialidades</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((prestador) => (
                  <TableRow key={prestador.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{prestador.nome}</div>
                        <div className="text-sm text-muted-foreground">{prestador.cpf}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center text-sm">
                          <Phone className="w-3 h-3 mr-1" />
                          {prestador.telefone}
                        </div>
                        <div className="flex items-center text-sm">
                          <Mail className="w-3 h-3 mr-1" />
                          {prestador.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1 flex-wrap">
                        {prestador.especialidades.map((esp, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {esp}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={prestador.ativo ? "default" : "secondary"}>
                        {prestador.ativo ? "Ativo" : "Inativo"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(prestador.id)}><Edit className="w-4 h-4" /></Button>
                        {(user?.role === 'master' || user?.role === 'gerente') && (
                          <Button variant="outline" size="sm" onClick={() => setColaboradores(prev => prev.map(p => p.id === prestador.id ? { ...p, ativo: !p.ativo } : p))}>
                            {prestador.ativo ? 'Desativar' : 'Ativar'}
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => setColaboradores(prev => prev.filter(p => p.id !== prestador.id))}><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {isCreateOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setIsCreateOpen(false)}>
          <div className="bg-card border rounded-lg p-6 w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold mb-4">{editingId ? 'Editar Colaborador' : 'Novo Colaborador'}</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm">Nome</label>
                <Input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-sm">CPF</label>
                  <Input type="tel" inputMode="numeric" value={form.cpf} onChange={(e) => setForm({ ...form, cpf: e.target.value.replace(/\D/g,'').slice(0,11) })} />
                </div>
                <div>
                  <label className="text-sm">Telefone</label>
                  <Input type="tel" inputMode="numeric" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value.replace(/\D/g,'').slice(0,11) })} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-sm">Email</label>
                  <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm">Endereço</label>
                  <Input value={form.endereco} onChange={(e) => setForm({ ...form, endereco: e.target.value })} onBlur={async (e) => {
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
              </div>
              <div>
                <label className="text-sm">Especialidades (separe por vírgula)</label>
                <Input value={form.especialidades} onChange={(e) => setForm({ ...form, especialidades: e.target.value })} />
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancelar</Button>
              <Button onClick={save}>Salvar</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
