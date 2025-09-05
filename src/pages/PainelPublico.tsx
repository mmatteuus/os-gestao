import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ThemeToggle } from "@/components/layout/ThemeToggle"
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
  // Supabase removido: a pesquisa usa Neon via Netlify Functions

  const handleSearch = async () => {
    if (!searchTerm.trim()) return

    setLoading(true)

    // 1) Tenta via Netlify Function (Neon)
    try {
      const endpoint = '/.netlify/functions/search-orders?q=' + encodeURIComponent(searchTerm)
      const headers: Record<string, string> = {}
      const key = import.meta.env.VITE_API_ROUTE_KEY as string | undefined
      if (key) headers['X-API-Key'] = key
      const res = await fetch(endpoint, { headers })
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
    // Fallback: mock local se a Function estiver indispon�vel (sem Supabase)
    const mockData = [
      {
        id: 1,
        titulo: "Desenvolvimento de Sistema Web",
        descricao: "Cria��o de sistema de gest�o empresarial",
        total: 2500.0,
        created_at: '2024-01-15T10:00:00Z',
        cliente: { nome: 'Empresa ABC Ltda' },
      },
    ]
    let filteredData = mockData
    if (!isNaN(Number(searchTerm))) {
      filteredData = mockData.filter((it) => it.id.toString() === searchTerm)
    } else {
      filteredData = mockData.filter((it) => it.titulo.toLowerCase().includes(searchTerm.toLowerCase()) || it.descricao.toLowerCase().includes(searchTerm.toLowerCase()))
    }
    setTimeout(() => {
      setOrdens(filteredData)
      setSearched(true)
      setLoading(false)
    }, 300)
    return
    }

    // Buscar no banco (tabela orders + clients) se configurado
    if (SUPABASE_URL && SUPABASE_KEY) {
      try {
        const numericId = Number(searchTerm)
        const isNumeric = !isNaN(numericId)
        const term = `%${searchTerm}%`
        // Use a flexible supabase client typing to allow querying tables not present
        // in the generated Database type without using `any`.
  // Use uma tipagem permissiva para evitar conflitos com o schema gerado
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const flexible = supabase as unknown as SupabaseClient<any, any, any>
        const base = flexible
          .from('orders')
          .select('id,description,total_value,created_at,clients(name)')
          .order('created_at', { ascending: false })
          .limit(25)
        const { data, error } = isNumeric
          ? await base.eq('id', numericId)
          : await base.ilike('description', term)
        if (!error && data) {
          const mapped = (data as unknown as unknown[]).map((d) => {
            const row = d as Record<string, unknown>
            const client = row['clients'] as Record<string, unknown> | undefined
            return {
              id: Number(row['id'] ?? 0),
              titulo: String((row['description'] ?? row['titulo'] ?? `OS #${row['id'] ?? ''}`) as string),
              descricao: String((row['description'] ?? row['descricao'] ?? '') as string),
              total: Number((row['total_value'] ?? row['total'] ?? 0) as number),
              created_at: String(row['created_at'] ?? ''),
              cliente: client ? { nome: String(client['name'] ?? client['nome'] ?? '') } : undefined,
            }
          })
          setOrdens(mapped)
          setSearched(true)
          setLoading(false)
          return
        }
  if (error) console.warn('Supabase search error', error)
      } catch (err) {
        console.warn('Supabase query exception', err)
      }
    }

    // Se o Supabase não retornou dados, cai para o mock abaixo

    // Se o Supabase estiver configurado, tentar buscar no banco
    if (SUPABASE_URL && SUPABASE_KEY) {
      try {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const flexible = supabase as unknown as SupabaseClient<any, any, any>
        const { data, error } = await flexible
          .from('ordens_servico')
          .select('id,titulo,descricao,total,created_at,cliente(nome)')
          .or(`titulo.ilike.%${searchTerm}%,descricao.ilike.%${searchTerm}%`)

        if (!error && data) {
          // O cliente Supabase é tipado a partir do schema gerado; se a tabela
          // usada aqui não existir nesse schema, convertemos para `unknown` e
          // mapeamos dinamicamente para manter flexibilidade em runtime.
          const mapped = (data as unknown as unknown[]).map((d) => {
            const row = d as Record<string, unknown>
            return {
              id: Number(row['id'] ?? 0),
              titulo: String(row['titulo'] ?? ''),
              descricao: String(row['descricao'] ?? ''),
              total: Number(row['total'] ?? 0),
              created_at: String(row['created_at'] ?? ''),
              cliente: row['cliente'] ? { nome: String((row['cliente'] as Record<string, unknown>)['nome'] ?? '') } : undefined,
            }
          })
          setOrdens(mapped)
          setSearched(true)
          setLoading(false)
          return
        }
  // se houver error, fallback para mock
  if (error) console.warn('Supabase search error', error)
      } catch (err) {
  console.warn('Supabase query exception', err)
      }
    }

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
    }, 500) // Simular delay da API
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const q = params.get('q')
      if (q) {
        setSearchTerm(q)
        setTimeout(() => {
          handleSearch()
        }, 0)
      }
    } catch (err) {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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
                onKeyDown={handleKeyDown}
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

