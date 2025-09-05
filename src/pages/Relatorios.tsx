import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  FileText, 
  Download,
  Calendar,
  Filter
} from "lucide-react"
import { toast } from "@/hooks/use-toast"
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export default function Relatorios() {
  const [ativo, setAtivo] = useState<string | null>(null)
  const relatorios = [
    {
      titulo: "Faturamento Mensal",
      descricao: "Relatório de faturamento por mês",
      icone: DollarSign,
      tipo: "financeiro"
    },
    {
      titulo: "Ordens de Serviço",
      descricao: "Relatório detalhado das OS por período",
      icone: FileText,
      tipo: "operacional"
    },
    {
      titulo: "Lucro por Cliente",
      descricao: "Análise de lucratividade por cliente",
      icone: TrendingUp,
      tipo: "financeiro"
    },
    {
      titulo: "Produtos Mais Vendidos",
      descricao: "Ranking dos produtos mais vendidos",
      icone: BarChart3,
      tipo: "vendas"
    }
  ]

  const getTipoBadge = (tipo: string) => {
    const variants = {
      "financeiro": "default",
      "operacional": "secondary",
      "vendas": "outline"
    } as const
    return <Badge variant={variants[tipo as keyof typeof variants]}>{tipo}</Badge>
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Relatórios</h1>
          <p className="text-muted-foreground">Análises e relatórios do seu negócio</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => toast({ title: 'Filtros', description: 'Funcionalidade em construção.' })}>
            <Filter className="w-4 h-4 mr-2" />
            Filtros
          </Button>
          <Button variant="outline" onClick={() => toast({ title: 'Período', description: 'Seleção de período em breve.' })}>
            <Calendar className="w-4 h-4 mr-2" />
            Período
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">R$ 45.620</div>
            <p className="text-xs text-muted-foreground">Faturamento Mês</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">23</div>
            <p className="text-xs text-muted-foreground">OS Finalizadas</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">41%</div>
            <p className="text-xs text-muted-foreground">Margem Média</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">156</div>
            <p className="text-xs text-muted-foreground">Clientes Ativos</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {relatorios.map((relatorio, index) => (
          <Card key={index} className="hover:shadow-elevated transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <relatorio.icone className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{relatorio.titulo}</CardTitle>
                    <p className="text-sm text-muted-foreground">{relatorio.descricao}</p>
                  </div>
                </div>
                {getTipoBadge(relatorio.tipo)}
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Button className="flex-1" onClick={() => setAtivo(relatorio.titulo)}>
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Visualizar
                </Button>
                <Button
                  aria-label="Exportar PDF"
                  title="Exportar PDF"
                  variant="outline"
                  size="icon"
                  onClick={() => { generatePdfFor(relatorio); return; 
                    try {
                      const doc = new jsPDF({ unit: 'pt', format: 'a4' })
                      const margin = 40
                      const lineHeight = 18
                      let y = margin
                      // Header
                      doc.setFont('helvetica', 'bold')
                      doc.setFontSize(18)
                      doc.text(relatorio.titulo, margin, y)
                      y += lineHeight
                      doc.setFont('helvetica', 'normal')
                      doc.setFontSize(11)
                      doc.text(`Tipo: ${relatorio.tipo}`, margin, y)
                      y += lineHeight
                      doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, margin, y)
                      y += lineHeight * 1.5
                      // Descrição
                      doc.setFont('helvetica', 'bold')
                      doc.setFontSize(12)
                      doc.text('Descrição', margin, y)
                      y += lineHeight
                      doc.setFont('helvetica', 'normal')
                      const desc = doc.splitTextToSize(relatorio.descricao, 515)
                      doc.text(desc, margin, y)
                      y += lineHeight * (Array.isArray(desc) ? desc.length : 1) + lineHeight
                      // Resumo (mock)
                      doc.setFont('helvetica', 'bold')
                      doc.text('Resumo', margin, y)
                      y += lineHeight
                      doc.setFont('helvetica', 'normal')
                      const resumo = [
                        `Indicador 1: OK`,
                        `Indicador 2: OK`,
                        `Indicador 3: OK`,
                      ]
                      resumo.forEach((t) => { doc.text(t, margin, y); y += lineHeight })
                      // Save
                      const filename = `${relatorio.titulo.replace(/\s+/g, '_')}.pdf`
                      doc.save(filename)
                    } catch (err) {
                      console.error('PDF export error', err)
                      toast({ title: 'Falha ao gerar PDF' })
                    }
                  }}
                >
                  <Download className="w-4 h-4" />
                </Button>
              </div>
              {ativo === relatorio.titulo && (
                <div className="mt-4 text-sm text-muted-foreground">
                  <p>Prévia do relatório: {relatorio.titulo}</p>
                  <ul className="list-disc list-inside">
                    <li>Período: último mês</li>
                    <li>Registros: 25</li>
                    <li>Status: pronto para exportação</li>
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Relatórios Personalizados</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <BarChart3 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Crie relatórios personalizados</h3>
            <p className="text-muted-foreground mb-4">
              Configure filtros específicos e gere relatórios sob medida para suas necessidades
            </p>
            <Button>
              <FileText className="w-4 h-4 mr-2" />
              Criar Relatório
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

