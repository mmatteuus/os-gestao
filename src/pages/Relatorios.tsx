import { useEffect, useMemo, useState } from 'react'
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
import { getCompany, loadImageData } from '@/lib/company'
import { COMPANY, loadImageData } from '@/lib/company'

type Relatorio = {
  titulo: string
  descricao: string
  icone: React.ComponentType<{ className?: string }>
  tipo: 'financeiro' | 'operacional' | 'vendas'
}

async function generatePdfFor(relatorio: Relatorio) {
  try {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' })
    const margin = 40
    const line = 18
    const COMPANY = getCompany()
    let y = margin

    // Company header
    const logoData = await loadImageData(COMPANY.logoUrl)
    if (logoData) doc.addImage(logoData, 'PNG', margin, y - 12, 32, 32)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.text(COMPANY.name, margin + (logoData ? 40 : 0), y)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.text(`${COMPANY.phone} • ${COMPANY.email}`, margin + (logoData ? 40 : 0), y + 12)
    doc.text(COMPANY.address, margin + (logoData ? 40 : 0), y + 24)
    y += line * 2

    // Cabeçalho
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(18)
    doc.text(relatorio.titulo, margin, y)

    y += line
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(11)
    doc.text(`Tipo: ${relatorio.tipo}`, margin, y)
    y += line
    doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, margin, y)
    y += line * 1.5

    // Descrição
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.text('Descrição', margin, y)
    y += line
    doc.setFont('helvetica', 'normal')
    const desc = doc.splitTextToSize(relatorio.descricao, 515)
    doc.text(desc, margin, y)
    y += line * (Array.isArray(desc) ? desc.length : 1) + line

    // Tabela de resumo (mock)
    autoTable(doc, {
      startY: y,
      head: [[ 'Indicador', 'Valor', 'Observações' ]],
      body: [
        ['Registros', '25', '—'],
        ['Período', 'Último mês', '—'],
        ['Status', 'Pronto', 'Gerado automaticamente']
      ],
      styles: { font: 'helvetica', fontSize: 10 },
      headStyles: { fillColor: [30, 64, 175] },
      theme: 'striped',
      margin: { left: margin, right: margin }
    })

    const filename = `${relatorio.titulo.replace(/\s+/g, '_')}.pdf`
    doc.save(filename)
  } catch (err) {
    console.error('PDF export error', err)
    toast({ title: 'Falha ao gerar PDF' })
  }
}

export default function Relatorios() {
  const [ativo, setAtivo] = useState<string | null>(null)
  const [orders, setOrders] = useState<Array<{ created_at: string; total_value: number }>>([])
  const [period, setPeriod] = useState<{ from?: string; to?: string }>({})
  const [tipo, setTipo] = useState<string | null>(null)

  useEffect(() => {
    (async () => {
      try {
        const r = await (await import('@/lib/api')).apiFetch('orders')
        if (r.ok) {
          const j = await r.json()
          const data = (j?.data || []).map((o: any) => ({ created_at: o.created_at, total_value: Number(o.total_value || 0) }))
          setOrders(data)
        }
      } catch {}
    })()
  }, [])

  const faturamentoMensal = useMemo(() => {
    const map = new Map<string, number>()
    orders.forEach(o => {
      const d = new Date(o.created_at)
      if (period.from && new Date(o.created_at) < new Date(period.from)) return
      if (period.to && new Date(o.created_at) > new Date(period.to)) return
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`
      map.set(key, (map.get(key) || 0) + (o.total_value || 0))
    })
    return Array.from(map.entries()).sort().map(([m,v]) => ({ mes: m, valor: v }))
  }, [orders, period])
  const relatorios: Relatorio[] = [
    { titulo: 'Faturamento Mensal', descricao: 'Relatório de faturamento por mês', icone: DollarSign, tipo: 'financeiro' },
    { titulo: 'Ordens de Serviço', descricao: 'Relatório detalhado das OS por período', icone: FileText, tipo: 'operacional' },
    { titulo: 'Lucro por Cliente', descricao: 'Análise de lucratividade por cliente', icone: TrendingUp, tipo: 'financeiro' },
    { titulo: 'Produtos Mais Vendidos', descricao: 'Ranking dos produtos mais vendidos', icone: BarChart3, tipo: 'vendas' },
  ]

  const getTipoBadge = (tipo: string) => {
    const variants = { financeiro: 'default', operacional: 'secondary', vendas: 'outline' } as const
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
                <Button aria-label="Exportar PDF" title="Exportar PDF" variant="outline" size="icon" onClick={() => generatePdfFor(relatorio)}>
                  <Download className="w-4 h-4" />
                </Button>
              </div>
              {ativo === relatorio.titulo && (
                <div className="mt-4">
                  {relatorio.titulo === 'Faturamento Mensal' ? (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <input type="date" className="border rounded px-2 py-1" value={period.from || ''} onChange={(e)=> setPeriod(p=>({ ...p, from: e.target.value }))} />
                        <span className="text-sm">até</span>
                        <input type="date" className="border rounded px-2 py-1" value={period.to || ''} onChange={(e)=> setPeriod(p=>({ ...p, to: e.target.value }))} />
                      </div>
                      <div className="w-full overflow-x-auto">
                        <svg width="600" height="220">
                          {faturamentoMensal.map((p,i) => {
                            const max = Math.max(1, ...faturamentoMensal.map(x=>x.valor))
                            const barH = Math.max(2, (p.valor / max) * 150)
                            const x = 40 + i * 50
                            const y = 200 - barH
                            return (
                              <g key={i}>
                                <rect x={x} y={y} width={30} height={barH} fill="#1d4ed8" />
                                <text x={x+15} y={210} fontSize="10" textAnchor="middle">{p.mes}</text>
                              </g>
                            )
                          })}
                        </svg>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Em breve, visualização interativa para {relatorio.titulo}.</p>
                  )}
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


