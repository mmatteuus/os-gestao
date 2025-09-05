import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Edit, Trash2, Phone, Mail, MapPin } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function Colaboradores() {
  const [searchTerm, setSearchTerm] = useState("")
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState({ nome: "", cpf: "", telefone: "", email: "", endereco: "", especialidades: "" })
  
  const [Colaboradores, setColaboradores] = useState([
    {
      id: 1,
      nome: "Carlos Silva",
      cpf: "123.456.789-00",
      telefone: "(11) 99999-9999",
      email: "carlos@email.com",
      especialidades: ["EletrÃ´nica", "InformÃ¡tica"],
      ativo: true,
      endereco: "Rua A, 123"
    },
    {
      id: 2, 
      nome: "Ana Costa",
      cpf: "987.654.321-00", 
      telefone: "(11) 88888-8888",
      email: "ana@email.com",
      especialidades: ["Design GrÃ¡fico"],
      ativo: true,
      endereco: "Rua B, 456"
    }
  ])

  const filteredColaboradores = Colaboradores.filter(prestador =>
    prestador.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    prestador.especialidades.some(esp => esp.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  const openCreate = () => { setForm({ nome: "", cpf: "", telefone: "", email: "", endereco: "", especialidades: "" }); setEditingId(null); setIsCreateOpen(true) }
  const openEdit = (id: number) => {
    const p = Colaboradores.find(p => p.id === id)
    if (!p) return
    setForm({ nome: p.nome, cpf: p.cpf, telefone: p.telefone, email: p.email, endereco: p.endereco, especialidades: p.especialidades.join(', ') })
    setEditingId(id)
    setIsCreateOpen(true)
  }
  const save = () => {
    if (!form.nome.trim()) return toast({ title: 'Nome Ã© obrigatÃ³rio' })
    const esp = form.especialidades.split(',').map(s => s.trim()).filter(Boolean)
    if (editingId) {
      setColaboradores(prev => prev.map(p => p.id === editingId ? { ...p, nome: form.nome, cpf: form.cpf, telefone: form.telefone, email: form.email, endereco: form.endereco, especialidades: esp } : p))
      toast({ title: 'Colaborador atualizado' })
    } else {
      const id = Math.max(0, ...Colaboradores.map(p => p.id)) + 1
      setColaboradores(prev => [...prev, { id, nome: form.nome, cpf: form.cpf, telefone: form.telefone, email: form.email, endereco: form.endereco, especialidades: esp as string[], ativo: true }])
      toast({ title: 'Colaborador criado' })
    }
    setIsCreateOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Colaboradores</h1>
          <p className="text-muted-foreground">Gerencie seus Colaboradores de serviÃ§o</p>
        </div>
        <Button onClick={() => toast({ title: 'Novo Colaborador', description: 'Tela de cadastro em construÃ§Ã£o.' })}>
          <Plus className="w-4 h-4 mr-2" />Novo Colaborador
        </Button>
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
            <div className="text-2xl font-bold">{Colaboradores.length}</div>
            <p className="text-xs text-muted-foreground">Total de Colaboradores</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{Colaboradores.filter(p => p.ativo).length}</div>
            <p className="text-xs text-muted-foreground">Ativos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {[...new Set(Colaboradores.flatMap(p => p.especialidades))].length}
            </div>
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
                <TableHead className="text-right">AÃ§Ãµes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredColaboradores.map((prestador) => (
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
                      <Button variant="ghost" size="icon" onClick={() => toast({ title: 'Editar Colaborador', description: 'Funcionalidade em construÃ§Ã£o.' })}><Edit className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => toast({ title: 'Remover Colaborador', description: 'Funcionalidade em construÃ§Ã£o.' })}><Trash2 className="w-4 h-4" /></Button>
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
                  <Input value={form.cpf} onChange={(e) => setForm({ ...form, cpf: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm">Telefone</label>
                  <Input value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-sm">Email</label>
                  <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm">Endereço</label>
                  <Input value={form.endereco} onChange={(e) => setForm({ ...form, endereco: e.target.value })} />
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


