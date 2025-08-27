import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Building2, Search, Download, MessageCircle, Code, Smartphone } from 'lucide-react'

export default function PainelPublico() {
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])

  const handleSearch = () => {
    // Mock search results - in real app would call API
    const mockResults = [
      {
        id: 1,
        numero: '#0001',
        cliente: 'João Silva',
        telefone: '(63) 9 9999-9999',
        cpf: '000.000.000-00',
        status: 'Finalizada',
        data_abertura: '2024-01-15',
        total: 1250.00,
        descricao: 'Reparo em notebook - tela danificada',
        resolucao: 'Substituição da tela LCD. Teste completo realizado.'
      }
    ]
    
    if (searchTerm.length >= 3) {
      setSearchResults(mockResults)
    } else {
      setSearchResults([])
    }
  }

  const downloadOS = (id: number) => {
    // Mock download - in real app would generate PDF
    console.log('Downloading OS:', id)
  }

  const contactWhatsApp = () => {
    window.open('https://wa.me/5563992476987?text=Olá, gostaria de mais informações sobre desenvolvimento de sistemas', '_blank')
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Sistema de Gestão</h1>
                <p className="text-sm text-muted-foreground">Consulta Pública de Ordens de Serviço</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button 
                onClick={() => window.location.href = '/login'} 
                variant="ghost" 
                size="sm"
                className="text-muted-foreground hover:text-foreground text-xs"
              >
                Acesso
              </Button>
              <Button onClick={contactWhatsApp} className="gap-2">
                <MessageCircle className="w-4 h-4" />
                Contato/Suporte
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Search Section */}
        <Card>
          <CardHeader>
            <CardTitle>Consulte sua Ordem de Serviço</CardTitle>
            <CardDescription>
              Digite seu nome, telefone, CPF ou CNPJ para encontrar suas ordens de serviço
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Nome, telefone, CPF ou CNPJ..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <Button onClick={handleSearch} className="gap-2">
                <Search className="w-4 h-4" />
                Buscar
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Resultados da Busca</h3>
            {searchResults.map((os) => (
              <Card key={os.id} className="shadow-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">OS {os.numero}</CardTitle>
                      <CardDescription>
                        Cliente: {os.cliente} | {os.telefone}
                      </CardDescription>
                    </div>
                    <Badge variant={os.status === 'Finalizada' ? 'secondary' : 'default'}>
                      {os.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium">Data de Abertura:</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(os.data_abertura).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Valor Total:</p>
                      <p className="text-sm text-muted-foreground">
                        R$ {os.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium mb-2">Descrição do Serviço:</p>
                    <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded">
                      {os.descricao}
                    </p>
                  </div>

                  {os.resolucao && (
                    <div>
                      <p className="text-sm font-medium mb-2">Resolução:</p>
                      <p className="text-sm text-muted-foreground bg-success/10 p-3 rounded">
                        {os.resolucao}
                      </p>
                    </div>
                  )}

                  <div className="flex justify-end">
                    <Button 
                      onClick={() => downloadOS(os.id)} 
                      variant="outline" 
                      className="gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Baixar OS (PDF)
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Promotional Section */}
        <Card className="bg-gradient-card border-primary/20">
          <CardContent className="p-8 text-center space-y-4">
            <div className="flex justify-center gap-4 mb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Code className="w-6 h-6 text-primary" />
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Smartphone className="w-6 h-6 text-primary" />
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Building2 className="w-6 h-6 text-primary" />
              </div>
            </div>
            
            <h3 className="text-2xl font-bold text-primary">
              Gostou do nosso Sistema de Gestão?
            </h3>
            
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Seu negócio também pode ter um sistema específico para suas necessidades! 
              Desenvolvemos sites, aplicações web, sistemas de gestão e muito mais.
            </p>
            
            <div className="space-y-2">
              <p className="text-sm font-medium">✨ Desenvolvimento personalizado</p>
              <p className="text-sm font-medium">🚀 Soluções modernas e eficientes</p>
              <p className="text-sm font-medium">📱 Sites responsivos e sistemas web</p>
            </div>
            
            <Button onClick={contactWhatsApp} size="lg" className="gap-2 mt-6">
              <MessageCircle className="w-5 h-5" />
              Entre em contato e vamos conversar!
            </Button>
            
            <p className="text-xs text-muted-foreground mt-4">
              WhatsApp: (63) 9 9247-6987 | Desenvolvedor: MtsFerreira
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}