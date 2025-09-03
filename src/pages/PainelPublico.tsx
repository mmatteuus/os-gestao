import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ThemeToggle } from "@/components/layout/ThemeToggle"
import { supabase } from "@/integrations/supabase/client"
import { Search, ArrowLeft, Calendar, User, FileText } from "lucide-react"

interface OrdemServico {
  id: number
  titulo: string
  descricao: string
  total: number
  created_at: string
  cliente?: {
    nome: string
  }
}

export default function PainelPublico() {
  const [searchTerm, setSearchTerm] = useState("")
  const [ordens, setOrdens] = useState<OrdemServico[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  const handleSearch = async () => {
    if (!searchTerm.trim()) return
    
    setLoading(true)
    
    // Simular busca com dados de exemplo por enquanto
    // Em produção, substituir pela consulta real ao Supabase
    const mockData = [
      {
        id: 1,
        titulo: "Desenvolvimento de Sistema Web",
        descricao: "Criação de sistema de gestão empresarial completo com dashboard, controle de usuários e relatórios personalizados.",
        total: 2500.00,
        created_at: "2024-01-15T10:00:00Z",
        cliente: { nome: "Empresa ABC Ltda" }
      },
      {
        id: 2,
        titulo: "Manutenção de Sistema Existente",
        descricao: "Correção de bugs, otimização de performance e implementação de novas funcionalidades.",
        total: 800.00,
        created_at: "2024-01-20T14:30:00Z",
        cliente: { nome: "Tech Solutions" }
      },
      {
        id: 3,
        titulo: "Suporte Técnico Presencial",
        descricao: "Atendimento presencial para configuração de servidores e treinamento da equipe.",
        total: 450.00,
        created_at: "2024-01-25T09:15:00Z",
        cliente: { nome: "Comércio XYZ" }
      }
    ]

    // Filtrar dados baseado na busca
    let filteredData = mockData
    
    if (!isNaN(Number(searchTerm))) {
      // Busca por ID
      filteredData = mockData.filter(item => item.id.toString() === searchTerm)
    } else {
      // Busca por título ou descrição
      filteredData = mockData.filter(item => 
        item.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.descricao.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    setTimeout(() => {
      setOrdens(filteredData)
      setSearched(true)
      setLoading(false)
    }, 1000) // Simular delay da API
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.location.href = '/landing'}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </Button>
            <h1 className="text-xl font-semibold">Pesquisa Pública de Ordens de Serviço</h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Search Section */}
      <section className="py-12 px-6">
        <div className="container mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold mb-4">Consulte sua Ordem de Serviço</h2>
          <p className="text-muted-foreground mb-8">
            Digite o número da OS ou palavras-chave do título para encontrar informações sobre seu serviço
          </p>
          
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Ex: 123 ou 'Manutenção sistema'"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={handleKeyPress}
                className="pl-10"
              />
            </div>
            <Button onClick={handleSearch} disabled={loading} className="gap-2">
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

      {/* Results Section */}
      {searched && (
        <section className="py-8 px-6">
          <div className="container mx-auto max-w-4xl">
            {ordens.length === 0 ? (
              <Card className="text-center py-8">
                <CardContent>
                  <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Nenhuma OS encontrada</h3>
                  <p className="text-muted-foreground">
                    Não encontramos ordens de serviço com os termos pesquisados.
                    Verifique se o número ou título estão corretos.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-semibold">
                    {ordens.length === 1 ? 'Ordem de Serviço' : `${ordens.length} Ordens de Serviço`}
                  </h3>
                  <Badge variant="outline">{ordens.length} resultado(s)</Badge>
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
                                  <User className="w-4 h-4" />
                                  {ordem.cliente.nome}
                                </div>
                              )}
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {formatDate(ordem.created_at)}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-primary">
                              {formatCurrency(ordem.total)}
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-medium mb-2">Descrição</h4>
                            <p className="text-muted-foreground leading-relaxed">
                              {ordem.descricao || 'Sem descrição disponível'}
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

      {/* Info Section */}
      {!searched && (
        <section className="py-16 px-6 bg-muted/30">
          <div className="container mx-auto max-w-3xl text-center">
            <h3 className="text-2xl font-bold mb-4">Como funciona a pesquisa?</h3>
            <div className="grid md:grid-cols-2 gap-6 text-left">
              <div className="space-y-3">
                <h4 className="font-semibold">Por número da OS</h4>
                <p className="text-muted-foreground text-sm">
                  Digite apenas o número da ordem de serviço (ex: 123) para encontrar informações específicas.
                </p>
              </div>
              <div className="space-y-3">
                <h4 className="font-semibold">Por título</h4>
                <p className="text-muted-foreground text-sm">
                  Digite palavras-chave do título do serviço para encontrar ordens relacionadas.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t py-8 px-6 bg-muted/30 mt-16">
        <div className="container mx-auto text-center">
          <p className="text-muted-foreground">
            Desenvolvido por <span className="font-medium text-foreground">MtsFerreira</span>
          </p>
        </div>
      </footer>
    </div>
  )
}