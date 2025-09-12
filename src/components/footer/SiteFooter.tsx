export function SiteFooter() {
  return (
    <footer className="border-t py-10 mt-12">
      <div className="container mx-auto px-6 grid md:grid-cols-4 gap-8 text-sm">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-primary rounded" aria-hidden />
            <span className="font-medium">MtsFerreira</span>
          </div>
          <p className="text-muted-foreground mt-2">Soluções digitais com foco em performance e conversão.</p>
        </div>
        <nav aria-label="Rodapé" className="space-y-2">
          <div className="font-medium">Navegação</div>
          <a href="#inicio" className="block hover:underline">Início</a>
          <a href="#sobre" className="block hover:underline">Sobre</a>
          <a href="#servicos" className="block hover:underline">Serviços</a>
          <a href="#projetos" className="block hover:underline">Projetos</a>
          <a href="#contato" className="block hover:underline">Contato</a>
        </nav>
        <div>
          <div className="font-medium">Contato</div>
          <div className="text-muted-foreground">São Paulo ‑ SP</div>
          <a href="mailto:contato@mtsferreira.com" className="hover:underline">contato@mtsferreira.com</a>
        </div>
        <div>
          <div className="font-medium">Legal</div>
          <a href="#" className="block hover:underline">Política de Privacidade</a>
          <a href="#" className="block hover:underline">Termos de Uso</a>
        </div>
      </div>
      <div className="container mx-auto px-6 mt-6 text-xs text-muted-foreground">© {new Date().getFullYear()} MtsFerreira. Todos os direitos reservados.</div>
    </footer>
  )
}

