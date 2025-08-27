import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Eye, Edit, ExternalLink } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function OrdensServico() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("todos")
  
  const [ordens] = useState([
    { 
      id: 1, 
      cliente: "João Silva", 
      status: "Em Andamento", 
      data_abertura: "2024-01-15", 
      total: 1250.00,
      tipo: "mista",
      observacoes: "Notebook com problema na tela"
    },
    { 
      id: 2, 
      cliente: "Maria Santos", 
      status: "Finalizada", 
      data_abertura: "2024-01-10", 
      data_fechamento: "2024-01-14",
      total: 890.00,
      tipo: "servico",
      observacoes: "Manutenção preventiva"
    },
    { 
      id: 3, 
      cliente: "Pedro Lima", 
      status: "Em Andamento", 
      data_abertura: "2024-01-13", 
      total: 2100.00,
      tipo: "venda",
      observacoes: "Venda de notebook novo"
    }
  ])

  const filteredOrdens = ordens.filter(ordem => {
    const matchesSearch = ordem.cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ordem.id.toString().includes(searchTerm)
    const matchesStatus = statusFilter === "todos" || ordem.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: string) => {
    const variants = {
      "Em Andamento": "default",
      "Finalizada": "secondary", 
      "Cancelada": "destructive"
    } as const
    return <Badge variant={variants[status as keyof typeof variants] || "default"}>{status}</Badge>
  }

  const getTipoBadge = (tipo: string) => {
    const variants = {
      "servico": "outline",
      "venda": "secondary",
      "mista": "default"
    } as const
    const labels = {
      "servico": "Serviço",
      "venda": "Venda", 
      "mista": "Mista"
    } as const
    return <Badge variant={variants[tipo as keyof typeof variants]}>{labels[tipo as keyof typeof labels]}</Badge>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Ordens de Serviço</h1>
          <p className="text-muted-foreground">Gerencie suas ordens de serviço</p>
        </div>
        <Button><Plus className="w-4 h-4 mr-2" />Nova OS</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Buscar por cliente ou número da OS..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filtrar por status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os Status</SelectItem>
                <SelectItem value="Em Andamento">Em Andamento</SelectItem>
                <SelectItem value="Finalizada">Finalizada</SelectItem>
                <SelectItem value="Cancelada">Cancelada</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{ordens.length}</div>
            <p className="text-xs text-muted-foreground">Total de OS</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{ordens.filter(o => o.status === "Em Andamento").length}</div>
            <p className="text-xs text-muted-foreground">Em Andamento</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{ordens.filter(o => o.status === "Finalizada").length}</div>
            <p className="text-xs text-muted-foreground">Finalizadas</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              R$ {ordens.reduce((acc, o) => acc + o.total, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground">Valor Total</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Ordens de Serviço</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>OS</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Data Abertura</TableHead>
                <TableHead>Total</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrdens.map((ordem) => (
                <TableRow key={ordem.id}>
                  <TableCell>
                    <div className="font-medium">#{ordem.id.toString().padStart(4, '0')}</div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{ordem.cliente}</div>
                      <div className="text-sm text-muted-foreground truncate max-w-32">
                        {ordem.observacoes}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{getTipoBadge(ordem.tipo)}</TableCell>
                  <TableCell>{getStatusBadge(ordem.status)}</TableCell>
                  <TableCell>{new Date(ordem.data_abertura).toLocaleDateString('pt-BR')}</TableCell>
                  <TableCell>R$ {ordem.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon"><Eye className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon"><Edit className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon"><ExternalLink className="w-4 h-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}