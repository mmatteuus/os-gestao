import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search, Edit, Trash2 } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { supabase } from "@/integrations/supabase/client"
import { toast } from "@/hooks/use-toast"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"

export default function Servicos() {
  const [searchTerm, setSearchTerm] = useState("")
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState({ nome: "", descricao: "", preco: "" })
  
  const [servicos, setServicos] = useState([
    { id: 1, nome: "Manutenção de Notebook", descricao: "Limpeza e formatação", preco: 120.00 },
    { id: 2, nome: "Instalação de Software", descricao: "Instalação e configuração", preco: 80.00 },
    { id: 3, nome: "Recuperação de Dados", descricao: "Recuperação de HD danificado", preco: 350.00 }
  ])

  // Carrega serviços do banco via Supabase (se configurado)
  useEffect(() => {
    const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
    if (!url || !key) return
    ;(async () => {
      try {
        const { data, error } = await supabase
          .from('services')
          .select('id,name,description,price,created_at')
          .order('created_at', { ascending: false })
          .limit(100)
        if (error) throw error
        if (data) {
          const mapped = data.map((s, idx) => ({
            id: idx + 1,
            nome: s.name,
            descricao: s.description ?? '',
            preco: s.price ?? 0,
          }))
          setServicos(mapped)
        }
      } catch (err) {
        console.warn('Falha ao carregar serviços do Supabase', err)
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
  const save = () => {
    const preco = parseFloat(form.preco || '0')
    if (!form.nome.trim()) return toast({ title: 'Nome obrigatório' })
    if (editingId) {
      setServicos(prev => prev.map(s => s.id === editingId ? { ...s, nome: form.nome, descricao: form.descricao, preco } : s))
      toast({ title: 'Serviço atualizado' })
      setIsEditOpen(false)
    } else {
      const id = Math.max(0, ...servicos.map(s => s.id)) + 1
      setServicos(prev => [...prev, { id, nome: form.nome, descricao: form.descricao, preco }])
      toast({ title: 'Serviço criado' })
      setIsCreateOpen(false)
    }
  }
  const removeItem = (id: number) => { setServicos(prev => prev.filter(s => s.id !== id)); toast({ title: 'Serviço removido' }) }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Serviços</h1>
          <p className="text-muted-foreground">Gerencie seus serviços oferecidos</p>
        </div>
        <Button><Plus className="w-4 h-4 mr-2" />Novo Serviço</Button>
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
                      <Button variant="ghost" size="icon"><Edit className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon"><Trash2 className="w-4 h-4" /></Button>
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
