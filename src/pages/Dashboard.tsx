import { StatsCard } from "@/components/dashboard/StatsCard"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Users, 
  FileText, 
  DollarSign, 
  TrendingUp, 
  Clock, 
  CheckCircle,
  Plus,
  ArrowRight
} from "lucide-react"
import { useNavigate } from "react-router-dom"
import { toast } from "@/hooks/use-toast"

export default function Dashboard() {
  const navigate = useNavigate()
  // Mock data - substituir por dados reais da API
  const stats = {
    totalClientes: 156,
    ordensAbertas: 23,
    faturamentoMes: 45620.50,
    lucroMes: 18750.30
  }

  const recentOrders = [
    { id: 1, cliente: "João Silva", status: "Em Andamento", valor: 1250.00, data: "2024-01-15" },
    { id: 2, cliente: "Maria Santos", status: "Finalizada", valor: 890.00, data: "2024-01-14" },
    { id: 3, cliente: "Pedro Lima", status: "Em Andamento", valor: 2100.00, data: "2024-01-13" },
    { id: 4, cliente: "Ana Costa", status: "Cancelada", valor: 750.00, data: "2024-01-12" },
  ]

  const getStatusBadge = (status: string) => {
    const variants = {
      "Em Andamento": "default",
      "Finalizada": "secondary",
      "Cancelada": "destructive"
    } as const

    return <Badge variant={variants[status as keyof typeof variants] || "default"}>{status}</Badge>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Visão geral do seu negócio</p>
        </div>
        
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => navigate('/relatorios')}>
            <FileText className="w-4 h-4 mr-2" />
            Relatórios
          </Button>
          <Button onClick={() => navigate('/ordens-servico')}>
            <Plus className="w-4 h-4 mr-2" />
            Nova OS
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total de Clientes"
          value={stats.totalClientes}
          icon={Users}
          change="+12% desde o mês passado"
          changeType="positive"
        />
        <StatsCard
          title="Ordens Abertas"
          value={stats.ordensAbertas}
          icon={Clock}
          change="5 vencendo hoje"
          changeType="neutral"
        />
        <StatsCard
          title="Faturamento do Mês"
          value={`R$ ${stats.faturamentoMes.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon={DollarSign}
          change="+18% desde o mês passado"
          changeType="positive"
        />
        <StatsCard
          title="Lucro do Mês"
          value={`R$ ${stats.lucroMes.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon={TrendingUp}
          change="+22% desde o mês passado"
          changeType="positive"
        />
      </div>

      {/* Recent Orders */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Ordens de Serviço Recentes
              <Button variant="ghost" size="sm" onClick={() => navigate('/ordens-servico')}>
                Ver todas <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors">
                  <div className="flex-1">
                    <div className="font-medium">{order.cliente}</div>
                    <div className="text-sm text-muted-foreground">OS #{order.id.toString().padStart(4, '0')}</div>
                  </div>
                  <div className="text-right mr-4">
                    <div className="font-medium">R$ {order.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                    <div className="text-sm text-muted-foreground">{new Date(order.data).toLocaleDateString('pt-BR')}</div>
                  </div>
                  {getStatusBadge(order.status)}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              <Button variant="outline" className="justify-start h-12" onClick={() => navigate('/clientes')}>
                <Users className="w-4 h-4 mr-3" />
                Cadastrar Cliente
              </Button>
              <Button variant="outline" className="justify-start h-12">
                <FileText className="w-4 h-4 mr-3" />
                Nova Ordem de Serviço
              </Button>
              <Button variant="outline" className="justify-start h-12">
                <DollarSign className="w-4 h-4 mr-3" />
                Lançar Gasto
              </Button>
              <Button variant="outline" className="justify-start h-12">
                <CheckCircle className="w-4 h-4 mr-3" />
                Finalizar OS
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
