import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Plus, Search, Eye, Edit, ExternalLink, FileText, CheckCircle, Trash2, Save } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Table as UiTable, TableBody as UiTableBody, TableCell as UiTableCell, TableHead as UiTableHead, TableHeader as UiTableHeader, TableRow as UiTableRow } from "@/components/ui/table"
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
  const [itens, setItens] = useState<Array<{ id: number|string, descricao: string, quantidade: number, unitario: number, total: number }>>([])
  const [editMap, setEditMap] = useState<Record<string, { quantidade: number, unitario: number }>>({})
  
  const [ordens, setOrdens] = useState<OrdemServico[]>([])\n\n  useEffect(() => {\n    (async () => {\n      try {\n        const headers: Record<string, string> = {}\n        const key = import.meta.env.VITE_API_ROUTE_KEY as string | undefined\n        if (key) headers['X-API-Key'] = key\n        const res = await fetch('/.netlify/functions/orders', {\n                    method: 'POST',\n                    headers,\n                    body: JSON.stringify({ description: desc })\n                  })\n        if (!res.ok) return\n        const json = await res.json()\n        const rows = (json?.data || []) as Array<{ id: number | string; description: string | null; total_value: number | null; created_at: string; status: string | null; status_service: string | null; status_payment: string | null; type: string | null; notes: string | null; defects: string | null; resolution: string | null; client_name: string | null }>;\n        const mapped: OrdemServico[] = rows.map(r => ({ id: Number(r.id), cliente: r.client_name ?? '-', status: r.status ?? 'Em Andamento', statusServico: r.status_service ?? 'Executando', statusPagamento: r.status_payment ?? 'Pendente', data_abertura: r.created_at, total: r.total_value ?? 0, tipo: r.type ?? 'servico', observacoes: r.notes ?? '', defeitos: r.defects ?? '', resolucao: r.resolution ?? '' }))\n        setOrdens(mapped)\n      } catch (e) { if (import.meta.env.DEV) console.warn('Falha ao carregar OS', e) }\n    })()\n  }, [])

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

  const updateStatusServico = async (id: number, novoStatus: string) => {
    setOrdens(prev => prev.map(o => o.id === id ? { ...o, statusServico: novoStatus } : o))
    if (selectedOS?.id === id) setSelectedOS({ ...selectedOS, statusServico: novoStatus })
    try {
      await fetch('/.netlify/functions/orders', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id, status_service: novoStatus })
      })
    } catch (err) {
      if (import.meta.env.DEV) console.warn('Falha ao atualizar status do serviço', err)
    }
  }

  const viewOSDetails = (os: OrdemServico) => {
    setSelectedOS(os)
    setIsDialogOpen(true)
  }

  useEffect(() => {
    (async () => {
      if (!selectedOS?.id) return
      try {
        const headers: Record<string, string> = {}
        const key = import.meta.env.VITE_API_ROUTE_KEY as string | undefined
        if (key) headers['X-API-Key'] = key
        const res = await fetch('/.netlify/functions/order-items?order_id=' + selectedOS.id, { headers })
        if (!res.ok) return
        const json = await res.json()
        const rows = (json?.data || []) as Array<{ id: number|string, product_name?: string|null, service_name?: string|null, quantity: number, unit_price: number, total_price: number }>
        const mapped = rows.map(r => ({
          id: r.id,
          descricao: r.product_name || r.service_name || 'Item',
          quantidade: r.quantity,
          unitario: r.unit_price,
          total: r.total_price,
        }))
        setItens(mapped)
        const em: Record<string, { quantidade: number, unitario: number }> = {}
        mapped.forEach(m => { em[String(m.id)] = { quantidade: m.quantidade, unitario: m.unitario } })
        setEditMap(em)
      } catch {}
    })()
  }, [selectedOS?.id])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Ordens de Serviço</h1>
          <p className="text-muted-foreground">Gerencie suas ordens de serviço</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" />Nova OS</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar Nova OS</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <Label>Descrição</Label>
              <Input placeholder="Descrição da OS" id="os-desc" />
            </div>
            <DialogFooter>
              <Button onClick={async () => {
                const desc = (document.getElementById('os-desc') as HTMLInputElement)?.value || ''
                try {
                  const headers: Record<string, string> = { 'content-type': 'application/json' }
                  const key = import.meta.env.VITE_API_ROUTE_KEY as string | undefined
                  if (key) headers['X-API-Key'] = key
                  const res = await fetch('/.netlify/functions/orders', {\n                    method: 'POST',\n                    headers,\n                    body: JSON.stringify({ description: desc })\n                  })
                  })
                  let createdId: number | undefined
                  if (res.ok) {
                    const json = await res.json()
                    createdId = Number(json?.data?.id)
                  }
                  const id = Math.max(0, ...ordens.map(o => o.id)) + 1
                  setOrdens(prev => [...prev, { id, cliente: 'Novo Cliente', status: 'Em Andamento', statusServico: 'Executando', statusPagamento: 'Pendente', data_abertura: new Date().toISOString(), total: 0, tipo: 'servico', observacoes: '', defeitos: '', resolucao: '' }])
                } catch (e) {
                  if (import.meta.env.DEV) console.warn('Falha ao criar OS', e)
                }
              }}>Criar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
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
                        <Button variant="ghost" size="icon" onClick={() => console.info('Edição de OS em construção')}>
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
                      <Button variant="ghost" size="icon" onClick={() => window.open(`/publico?q=${ordem.id}`, '_blank')}>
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

              {/* Itens da OS */}
              <Card>
                <CardHeader className="pb-3 flex items-center justify-between">
                  <CardTitle className="text-lg">Itens da OS</CardTitle>
                    <Button variant="outline" size="sm" onClick={async () => {
                      if (!selectedOS?.id) return
                      try {
                        const headers: Record<string, string> = { 'content-type': 'application/json' }
                        const key = import.meta.env.VITE_API_ROUTE_KEY as string | undefined
                        if (key) headers['X-API-Key'] = key
                        const res = await fetch('/.netlify/functions/orders', {\n                    method: 'POST',\n                    headers,\n                    body: JSON.stringify({ description: desc })\n                  }) })
                        if (res.ok) {
                          const json = await res.json()
                          const total = json?.data?.total_value ?? selectedOS.total
                          setSelectedOS({ ...selectedOS, total })
                        }
                      } catch {}
                    }}>Recalcular Total</Button>
                </CardHeader>
                <CardContent>
                  {itens.length === 0 ? (
                    <div className="text-sm text-muted-foreground">Nenhum item lançado</div>
                  ) : (
                    <div className="overflow-x-auto">
                      <UiTable>
                        <UiTableHeader>
                          <UiTableRow>
                            <UiTableHead>Descrição</UiTableHead>
                            <UiTableHead>Qtd</UiTableHead>
                            <UiTableHead>Unitário</UiTableHead>
                            <UiTableHead>Total</UiTableHead>
                            <UiTableHead className="text-right">Ações</UiTableHead>
                          </UiTableRow>
                        </UiTableHeader>
                        <UiTableBody>
                          {itens.map((it) => (
                            <UiTableRow key={it.id}>
                              <UiTableCell>{it.descricao}</UiTableCell>
                              <UiTableCell className="w-24">
                                <Input
                                  type="number"
                                  value={editMap[String(it.id)]?.quantidade ?? it.quantidade}
                                  onChange={(e) => setEditMap(prev => ({ ...prev, [String(it.id)]: { quantidade: Number(e.target.value || 0), unitario: prev[String(it.id)]?.unitario ?? it.unitario } }))}
                                />
                              </UiTableCell>
                              <UiTableCell className="w-32">
                                <Input
                                  type="number"
                                  step="0.01"
                                  value={editMap[String(it.id)]?.unitario ?? it.unitario}
                                  onChange={(e) => setEditMap(prev => ({ ...prev, [String(it.id)]: { quantidade: prev[String(it.id)]?.quantidade ?? it.quantidade, unitario: Number(e.target.value || 0) } }))}
                                />
                              </UiTableCell>
                              <UiTableCell>R$ {it.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</UiTableCell>
                              <UiTableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  <Button variant="outline" size="sm" onClick={async () => {
                                    try {
                                      const payload = editMap[String(it.id)] || { quantidade: it.quantidade, unitario: it.unitario }
                                      const headers: Record<string, string> = { 'content-type': 'application/json' }
                                      const key = import.meta.env.VITE_API_ROUTE_KEY as string | undefined
                                      if (key) headers['X-API-Key'] = key
                                      await fetch('/.netlify/functions/order-items', {
                                        method: 'PATCH',
                                        headers,
                                        body: JSON.stringify({ id: it.id, quantity: payload.quantidade, unit_price: payload.unitario })
                                      })
                                      // refresh list
                                      const hdr: Record<string, string> = {}
                                      if (key) hdr['X-API-Key'] = key
                                      const res = await fetch('/.netlify/functions/order-items?order_id=' + selectedOS?.id, { headers: hdr })
                                      if (res.ok) {
                                        const json = await res.json()
                                        const rows = (json?.data || []) as Array<{ id: number|string, product_name?: string|null, service_name?: string|null, quantity: number, unit_price: number, total_price: number }>
                                        const mapped = rows.map(r => ({ id: r.id, descricao: r.product_name || r.service_name || 'Item', quantidade: r.quantity, unitario: r.unit_price, total: r.total_price }))
                                        setItens(mapped)
                                      }
                                    } catch {}
                                  }}>
                                    <Save className="w-4 h-4 mr-1" /> Salvar
                                  </Button>
                                  <Button variant="ghost" size="icon" onClick={async () => {
                                    try {
                                      const headers: Record<string, string> = { 'content-type': 'application/json' }
                                      const key = import.meta.env.VITE_API_ROUTE_KEY as string | undefined
                                      if (key) headers['X-API-Key'] = key
                                      await fetch('/.netlify/functions/order-items', { method: 'DELETE', headers, body: JSON.stringify({ id: it.id }) })
                                      setItens(prev => prev.filter(x => x.id !== it.id))
                                    } catch {}
                                  }}>
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </UiTableCell>
                            </UiTableRow>
                          ))}
                        </UiTableBody>
                      </UiTable>
                    </div>
                  )}
                </CardContent>
              </Card>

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
                        onChange={(e) => setSelectedOS(prev => prev ? { ...prev, resolucao: e.target.value } : prev)}
                        rows={3}
                      />
                    </div>
                    
                    <Button className="w-full" onClick={async () => { if (!selectedOS) return\r\n                      try {\r\n                        const headers: Record<string, string> = { 'content-type': 'application/json' }\r\n                        const key = import.meta.env.VITE_API_ROUTE_KEY as string | undefined\r\n                        if (key) headers['X-API-Key'] = key\r\n                        const payload = {\r\n                          id: selectedOS.id,\r\n                          notes: selectedOS.observacoes || null,\r\n                          defects: selectedOS.defeitos || null,\r\n                          resolution: selectedOS.resolucao || null,\r\n                        }\r\n                        const res = await fetch('/.netlify/functions/orders', { method: 'PATCH', headers, body: JSON.stringify(payload) })\r\n                        if (res.ok) {\r\n                          setOrdens(prev => prev.map(o => o.id === selectedOS.id ? { ...o, observacoes: selectedOS.observacoes, defeitos: selectedOS.defeitos, resolucao: selectedOS.resolucao } : o))\r\n                        }\r\n                      } catch {} }}>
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




