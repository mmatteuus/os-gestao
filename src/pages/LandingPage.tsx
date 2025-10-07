import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ThemeToggle } from "@/components/layout/ThemeToggle"
import { AccessibilityControls } from "@/components/layout/AccessibilityControls"
import { 
  Code, 
  Smartphone, 
  Monitor, 
  Wrench, 
  Search,
  CheckCircle,
  ArrowRight,
  Github,
  Linkedin,
  Mail,
  Phone,
  MapPin
} from "lucide-react"

interface LandingConfig {
  id: string
  section: string
  config: Record<string, unknown>
}

export default function LandingPage() {
  const [configs, setConfigs] = useState<Record<string, unknown>>({})
  const [loading, setLoading] = useState(true)
  const [scriptText, setScriptText] = useState<string>("")

  useEffect(() => {
    loadConfigs()
    // carrega o script solicitado para exibição e download
    fetch('/extract-main-page.mjs').then(r => r.text()).then(setScriptText).catch(() => setScriptText(""))
  }, [])

  const loadConfigs = async () => {
    try {
      // Por enquanto, usar configurações padrão já que a tabela ainda será criada
      const defaultConfigs = {
        hero: {
          title: "Engenheiro de Software",
          subtitle: "Técnico em desenvolvimento de sistemas com suporte presencial e online, manutenção e soluções sob demanda",
          about: "Especialista em desenvolvimento de sistemas e soluções tecnológicas. Com experiência sólida em programação, oferece suporte técnico presencial e remoto, manutenção de sistemas e desenvolvimento de aplicações personalizadas para atender demandas específicas de cada cliente."
        }
      }
      setConfigs(defaultConfigs)
    } catch (error) {
      console.error('Erro ao carregar configurações:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  const hero = configs.hero || {}
  const services = configs.services || {}
  const projects = configs.projects || {}
  const contact = configs.contact || {}
  const footer = configs.footer || {}

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 w-full bg-background/80 backdrop-blur-sm border-b z-50">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Code className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold">MtsFerreira</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-6">
            <a href="#sobre" className="hover:text-primary transition-colors">Sobre</a>
            <a href="#servicos" className="hover:text-primary transition-colors">Serviços</a>
            <a href="#projetos" className="hover:text-primary transition-colors">Projetos</a>
            <a href="#contato" className="hover:text-primary transition-colors">Contato</a>
          </nav>

          <div className="flex items-center gap-3 flex-wrap justify-end">
            <Button
              variant="outline"
              size="sm" 
              onClick={() => window.open('/publico', '_blank')}
              className="gap-2"
            >
              <Search className="w-4 h-4" />
              Pesquisa Pública
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.open('/login', '_blank')}
              className="gap-2"
            >
              <Monitor className="w-4 h-4" />
              Gestão
            </Button>
            <AccessibilityControls />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Hero Section (substituída pelo script solicitado) */}
      <section className="pt-24 pb-16 px-6">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent">Ferramenta: extract-main-page.mjs</h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Script Node para consolidar a página principal de um repositório e seus imports locais em um único arquivo .tsx.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="gap-2" onClick={() => window.open('/extract-main-page.mjs', '_blank')}>
              <ArrowRight className="w-5 h-5" />
              Baixar Script
            </Button>
            <Button variant="outline" size="lg" className="gap-2" onClick={() => navigator.clipboard.writeText(scriptText)} disabled={!scriptText}>
              <Code className="w-5 h-5" />
              Copiar Código
            </Button>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="sobre" className="py-16 px-6 bg-muted/30">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-bold mb-8">Sobre</h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            {hero.about || "Especialista em desenvolvimento de sistemas e soluções tecnológicas. Com experiência sólida em programação, oferece suporte técnico presencial e remoto, manutenção de sistemas e desenvolvimento de aplicações personalizadas para atender demandas específicas de cada cliente."}
          </p>
        </div>
      </section>

      {/* Services Section */}
      <section id="servicos" className="py-16 px-6">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Serviços</h2>
            <p className="text-lg text-muted-foreground">Soluções completas para suas necessidades tecnológicas</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-border hover:border-primary/50 transition-colors">
              <CardContent className="p-6 text-center">
                <Smartphone className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Aplicações</h3>
                <p className="text-muted-foreground">Desenvolvimento de aplicações web e mobile personalizadas</p>
              </CardContent>
            </Card>
            
            <Card className="border-border hover:border-primary/50 transition-colors">
              <CardContent className="p-6 text-center">
                <Monitor className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Suporte Presencial</h3>
                <p className="text-muted-foreground">Atendimento técnico direto no local do cliente</p>
              </CardContent>
            </Card>
            
            <Card className="border-border hover:border-primary/50 transition-colors">
              <CardContent className="p-6 text-center">
                <Code className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Suporte Online</h3>
                <p className="text-muted-foreground">Resolução remota de problemas e consultoria técnica</p>
              </CardContent>
            </Card>
            
            <Card className="border-border hover:border-primary/50 transition-colors">
              <CardContent className="p-6 text-center">
                <Wrench className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Manutenção</h3>
                <p className="text-muted-foreground">Manutenção preventiva e corretiva de sistemas</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Código do script */}
      <section className="py-6 px-6 bg-muted/30">
        <div className="container mx-auto">
          <Card className="border-border">
            <CardContent className="p-0">
              <pre className="text-left text-sm overflow-auto p-4 max-h-[60vh]"><code>{scriptText || '// carregando...'}</code></pre>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contato" className="py-16 px-6">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Contato</h2>
            <p className="text-lg text-muted-foreground">Entre em contato para discutir seu projeto</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <Mail className="w-6 h-6 text-primary mt-1" />
                <div>
                  <h3 className="font-semibold mb-1">Email</h3>
                  <p className="text-muted-foreground">contato@mtsferreira.com</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <Phone className="w-6 h-6 text-primary mt-1" />
                <div>
                  <h3 className="font-semibold mb-1">Telefone</h3>
                  <p className="text-muted-foreground">(11) 99999-9999</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <MapPin className="w-6 h-6 text-primary mt-1" />
                <div>
                  <h3 className="font-semibold mb-1">Localização</h3>
                  <p className="text-muted-foreground">São Paulo, SP - Brasil</p>
                </div>
              </div>
              
              <div className="flex gap-4 pt-4">
                <Button variant="outline" size="icon" onClick={() => window.open('https://github.com/', '_blank')}>
                  <Github className="w-5 h-5" />
                </Button>
                <Button variant="outline" size="icon" onClick={() => window.open('https://linkedin.com/', '_blank')}>
                  <Linkedin className="w-5 h-5" />
                </Button>
              </div>
            </div>
            
            <Card className="border-border">
              <CardContent className="p-6">
                <form className="space-y-4">
                  <div>
                    <Input placeholder="Seu nome" />
                  </div>
                  <div>
                    <Input type="email" placeholder="Seu email" />
                  </div>
                  <div>
                    <Input placeholder="Assunto" />
                  </div>
                  <div>
                    <Textarea placeholder="Sua mensagem" rows={4} />
                  </div>
                  <Button type="submit" className="w-full">
                    Enviar Mensagem
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-6 bg-muted/30">
        <div className="container mx-auto text-center">
          <p className="text-muted-foreground">
            Desenvolvido por <span className="font-medium text-foreground">MtsFerreira</span>
          </p>
        </div>
      </footer>
    </div>
  )
}
