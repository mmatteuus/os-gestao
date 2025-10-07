import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { AccessibilityControls } from '@/components/layout/AccessibilityControls'
import { Search, ArrowLeft, Calendar, User, FileText, Download } from 'lucide-react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { getCompany, loadImageData } from '@/lib/company'
import { downloadXlsx } from '@/lib/utils'
import { apiFetch } from '@/lib/api'

interface OrdemServico {
  id: number
  titulo: string
  descricao: string
  total: number
  created_at: string
  cliente?: { nome: string }
}

export default function PainelPublico() {
  const [searchTerm, setSearchTerm] = useState('')
  const [ordens, setOrdens] = useState<OrdemServico[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  const handleSearch = async () => {
    if (!searchTerm.trim()) return
    setLoading(true)
    try {
      const res = await apiFetch('search-orders?q=' + encodeURIComponent(searchTerm))
      if (res.ok) {
        const json = await res.json()
        const data = (json?.data || []) as OrdemServico[]
        setOrdens(data)
        setSearched(true)
        setLoading(false)
        return
      }
    } catch (err) {
      console.warn('search-orders function unavailable', err)
    }
    // Fallback mock
    const mock: OrdemServico[] = [
      { id: 1, titulo: 'Desenvolvimento de Sistema Web', descricao: 'CriaÃ§Ã£o de sistema', total: 2500, created_at: '2024-01-15T10:00:00Z', cliente: { nome: 'Empresa ABC Ltda' } },
    ]
    const filtered = isNaN(Number(searchTerm))
      ? mock.filter((m) => m.titulo.toLowerCase().includes(searchTerm.toLowerCase()) || m.descricao.toLowerCase().includes(searchTerm.toLowerCase()))
      : mock.filter((m) => String(m.id) === searchTerm)
    setTimeout(() => {
      setOrdens(filtered)
      setSearched(true)
      setLoading(false)
    }, 300)
  }

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const q = params.get('q')
      if (q) {
        setSearchTerm(q)
        setTimeout(() => { handleSearch() }, 0)
      }
    } catch (e) {
      if (import.meta.env.DEV) console.warn('Falha ao ler parÃ¢metro q', e)
    }
  }, [])

  const formatCurrency = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v)
  const formatDate = (s: string) => new Date(s).toLocaleDateString('pt-BR')

  // MÃ¡scara amigÃ¡vel quando o usuÃ¡rio digita apenas dÃ­gitos (telefone/CPF/CNPJ)
  function maskDigitsInput(raw: string) {
    const hasLetters = /[A-Za-z]/.test(raw)
    if (hasLetters) return raw
    const d = raw.replace(/\D/g, '')
    if (d.length === 0) return ''
    // Telefone (10 ou 11 dÃ­gitos)
    if (d.length === 11) return d.replace(/(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3')
    if (d.length === 10) return d.replace(/(\d{2})(\d{4})(\d{4}).*/, '($1) $2-$3')
    // CPF progressivo (atÃ© 11)
    if (d.length <= 11) {
      if (d.length <= 3) return d
      if (d.length <= 6) return d.replace(/(\d{3})(\d+)/, '$1.$2')
      if (d.length <= 9) return d.replace(/(\d{3})(\d{3})(\d+)/, '$1.$2.$3')
      return d.replace(/(\d{3})(\d{3})(\d{3})(\d{0,2}).*/, '$1.$2.$3-$4')
    }
    // CNPJ progressivo (atÃ© 14)
    if (d.length <= 14) {
      if (d.length <= 2) return d
      if (d.length <= 5) return d.replace(/(\d{2})(\d+)/, '$1.$2')
      if (d.length <= 8) return d.replace(/(\d{2})(\d{3})(\d+)/, '$1.$2.$3')
      if (d.length <= 12) return d.replace(/(\d{2})(\d{3})(\d{3})(\d+)/, '$1.$2.$3/$4')
      return d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{0,2}).*/, '$1.$2.$3/$4-$5')
    }
    return raw
  }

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
    doc.text(`${COMPANY.phone} â€¢ ${COMPANY.email}`, margin + (logo ? 40 : 0), margin + 12)
    doc.text(COMPANY.address, margin + (logo ? 40 : 0), margin + 24)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(14)
    doc.text('Resultados da busca de OS', margin, margin + 48)
    const rows = ordens.map(o => [ `#${o.id}`, o.cliente?.nome || '-', o.titulo, new Date(o.created_at).toLocaleDateString('pt-BR'), `R$ ${o.total.toFixed(2)}` ])
    autoTable(doc, {
      startY: margin + 60,
      head: [[ 'OS', 'Cliente', 'TÃ­tulo', 'Data', 'Total' ]],
      body: rows,
      styles: { font: 'helvetica', fontSize: 10 },
      headStyles: { fillColor: [30, 64, 175] },
      margin: { left: margin, right: margin }
    })
    doc.save('pesquisa_os.pdf')
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => (window.location.href = '/landing')} className="gap-2">
              <ArrowLeft className="w-4 h-4" /> Voltar
            </Button>
            <h1 className="text-xl font-semibold">Pesquisa PÃºblica de Ordens de ServiÃ§o</h1>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <AccessibilityControls />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <section className="py-8 px-6">
        <div className="container mx-auto max-w-3xl">
          <div className="flex gap-3">
            <Input
              placeholder="Pesquise por nome, telefone, CPF, CNPJ ou nÃºmero da OS"
              value={searchTerm}
              onChange={(e) => setSearchTerm(maskDigitsInput(e.target.value))}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            
            <Button onClick={handleSearch} disabled={loading}>
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <Search className="w-4 h-4" />
              )}
              Buscar
            </Button>
          </div>
        </div>
      </section>

      {searched && (
        <section className="py-8 px-6">
          <div className="container mx-auto max-w-4xl">
            {ordens.length === 0 ? (
              <Card className="text-center py-8">
                <CardContent>
                  <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Nenhuma OS encontrada</h3>
                  <p className="text-muted-foreground">Verifique o nÃºmero ou tÃ­tulo informado.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-semibold">
                    {ordens.length === 1 ? 'Ordem de ServiÃ§o' : `${ordens.length} Ordens de ServiÃ§o`}
                  </h3>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline">{ordens.length} resultado(s)</Badge>
                  <Button variant="outline" size="sm" onClick={exportPdf}>
                    <Download className="w-4 h-4 mr-2" /> Exportar PDF
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => {
                    const rows = ordens.map(o => ({
                      OS: o.id,
                      Cliente: o.cliente?.nome || '-',
                      Titulo: o.titulo,
                      Data: new Date(o.created_at).toLocaleDateString('pt-BR'),
                      Total: o.total,
                    }))
                    downloadXlsx('pesquisa_os.xlsx', rows)
                  }}>
                    <Download className="w-4 h-4 mr-2" /> Exportar Excel
                  </Button>
                </div>
                </div>
                <div className="grid gap-6">
                  {ordens.map((ordem) => (
                    <Card key={ordem.id} className="border-border hover:border-primary/50 transition-colors">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="flex items-center gap-2 mb-2">
                              <Badge variant="outline">OS #{ordem.id}</Badge>
                              {ordem.titulo}
                            </CardTitle>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              {ordem.cliente && (
                                <div className="flex items-center gap-1">
                                  <User className="w-4 h-4" /> {ordem.cliente.nome}
                                </div>
                              )}
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" /> {formatDate(ordem.created_at)}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-primary">{formatCurrency(ordem.total)}</div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-medium mb-2">DescriÃ§Ã£o</h4>
                            <p className="text-muted-foreground leading-relaxed">
                              {ordem.descricao || 'Sem descriÃ§Ã£o disponÃ­vel'}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  )
}

