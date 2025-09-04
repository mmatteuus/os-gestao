import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Plus, Search, Eye, Edit, ExternalLink, FileText, CheckCircle } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useAuth } from "@/contexts/AuthContext"

interface OrdemServico {
  id: number
  cliente: string
  status: string
  statusServico: string
  statusPagamento: string
  data_abertura: string
  data_fechamento?: string
  total: number
  tipo: string
  observacoes: string
  defeitos: string
  resolucao: string
}

export default function OrdensServico() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("todos")
  const [selectedOS, setSelectedOS] = useState<OrdemServico | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const { hasPermission } = useAuth()
  
  const [ordens, setOrdens] = useState<OrdemServico[]>([
    { 
      id: 1, 
      cliente: "João Silva", 
      status: "Em Andamento", 
      statusServico: "Executando",
      statusPagamento: "Pendente",
      data_abertura: "2024-01-15", 
      total: 1250.00,
      tipo: "mista",
      observacoes: "Notebook com problema na tela",
      defeitos: "Tela com listras verticais, não liga direito",
      resolucao: "Substituído cabo flat da tela e testado funcionamento"
    },
    { 
      id: 2, 
      cliente: "Maria Santos", 
      status: "Finalizada", 
      statusServico: "Concluído",
      statusPagamento: "Pago",
      data_abertura: "2024-01-10", 
      data_fechamento: "2024-01-14",
      total: 890.00,
      tipo: "servico",
      observacoes: "Manutenção preventiva",
      defeitos: "Lentidão geral do sistema, muito aquecimento",
      resolucao: "Limpeza completa, troca pasta térmica, otimização do sistema"
    },
    { 
      id: 3, 
      cliente: "Pedro Lima", 
      status: "Em Andamento", 
      statusServico: "Aguardando Peça",
      statusPagamento: "Pendente",
      data_abertura: "2024-01-13", 
      total: 2100.00,
      tipo: "venda",
      observacoes: "Venda de notebook novo",
      defeitos: "Sem defeitos - produto novo",
      resolucao: "Aguardando chegada do produto"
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

  const getStatusServicoBadge = (status: string) => {
    const variants = {
      "Executando": "default",
      "Concluído": "secondary",
      "Aguardando Peça": "outline",
      "Pausado": "destructive"
    } as const
    return <Badge variant={variants[status as keyof typeof variants] || "outline"}>{status}</Badge>
  }

  const getStatusPagamentoBadge = (status: string) => {
    const variants = {
      "Pago": "secondary",
      "Pendente": "outline", 
      "Atrasado": "destructive"
    } as const
    return <Badge variant={variants[status as keyof typeof variants] || "outline"}>{status}</Badge>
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

  const updateStatusServico = (id: number, novoStatus: string) => {
    setOrdens(prev => prev.map(o => o.id === id ? { ...o, statusServico: novoStatus } : o))
    if (selectedOS?.id === id) setSelectedOS({ ...selectedOS, statusServico: novoStatus })
  }

  const viewOSDetails = (os: OrdemServico) => {
    setSelectedOS(os)
    setIsDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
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
          <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>OS</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Status Geral</TableHead>
                <TableHead>Status Serviço</TableHead>
                <TableHead>Status Pagamento</TableHead>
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
                      {ordem.defeitos && (
                        <div className="text-xs text-destructive/70 mt-1">
                          Defeito: {ordem.defeitos.substring(0, 30)}...
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{getTipoBadge(ordem.tipo)}</TableCell>
                  <TableCell>{getStatusBadge(ordem.status)}</TableCell>
                  <TableCell>{getStatusServicoBadge(ordem.statusServico)}</TableCell>
                  <TableCell>{getStatusPagamentoBadge(ordem.statusPagamento)}</TableCell>
                  <TableCell>{new Date(ordem.data_abertura).toLocaleDateString('pt-BR')}</TableCell>
                  <TableCell>R$ {ordem.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => viewOSDetails(ordem)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      {hasPermission('edit_orders') && (
                        <Button variant="ghost" size="icon">
                          <Edit className="w-4 h-4" />
                        </Button>
                      )}
                      {hasPermission('update_order_status') && (
                        <Select 
                          value={ordem.statusServico} 
                          onValueChange={(value) => updateStatusServico(ordem.id, value)}
                        >
                          <SelectTrigger className="w-auto h-8 text-xs">
                            <CheckCircle className="w-3 h-3 mr-1" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Executando">Executando</SelectItem>
                            <SelectItem value="Concluído">Concluído</SelectItem>
                            <SelectItem value="Aguardando Peça">Aguardando Peça</SelectItem>
                            <SelectItem value="Pausado">Pausado</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                      <Button variant="ghost" size="icon">
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
        </CardContent>
      </Card>

      {/* OS Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detalhes da OS #{selectedOS?.id?.toString().padStart(4, '0')}</DialogTitle>
            <DialogDescription>
              Informações completas da ordem de serviço
            </DialogDescription>
          </DialogHeader>
          
          {selectedOS && (
            <div className="space-y-6">
              {/* Cliente e Status */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">Informações do Cliente</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p><span className="font-medium">Nome:</span> {selectedOS.cliente}</p>
                      <p><span className="font-medium">Data Abertura:</span> {new Date(selectedOS.data_abertura).toLocaleDateString('pt-BR')}</p>
                      {selectedOS.data_fechamento && (
                        <p><span className="font-medium">Data Fechamento:</span> {new Date(selectedOS.data_fechamento).toLocaleDateString('pt-BR')}</p>
                      )}
                      <p><span className="font-medium">Valor Total:</span> R$ {selectedOS.total?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">Status Atual</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">Geral:</span>
                        {getStatusBadge(selectedOS.status)}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">Serviço:</span>
                        {getStatusServicoBadge(selectedOS.statusServico)}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">Pagamento:</span>
                        {getStatusPagamentoBadge(selectedOS.statusPagamento)}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">Tipo:</span>
                        {getTipoBadge(selectedOS.tipo)}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Defeitos e Resolução */}
              <div className="space-y-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      Descrição dos Defeitos
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-destructive/10 p-4 rounded-md">
                      <p className="text-sm">{selectedOS.defeitos || 'Não informado'}</p>
                    </div>
                  </CardContent>
                </Card>

                {selectedOS.resolucao && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-success" />
                        Resolução Aplicada
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-success/10 p-4 rounded-md">
                        <p className="text-sm">{selectedOS.resolucao}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">Observações Gerais</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-muted/50 p-4 rounded-md">
                      <p className="text-sm">{selectedOS.observacoes || 'Nenhuma observação'}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Actions for Colaborador */}
              {hasPermission('update_order_status') && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">Ações do Colaborador</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="status-servico">Atualizar Status do Serviço</Label>
                        <Select value={selectedOS.statusServico} onValueChange={(value) => updateStatusServico(selectedOS.id, value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Executando">Executando</SelectItem>
                            <SelectItem value="Concluído">Concluído</SelectItem>
                            <SelectItem value="Aguardando Peça">Aguardando Peça</SelectItem>
                            <SelectItem value="Pausado">Pausado</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="resolucao">Atualizar Resolução</Label>
                      <Textarea 
                        id="resolucao"
                        placeholder="Descreva o que foi feito para resolver o problema..."
                        value={selectedOS.resolucao || ''}
                        rows={3}
                      />
                    </div>
                    
                    <Button className="w-full">
                      Salvar Alterações
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
