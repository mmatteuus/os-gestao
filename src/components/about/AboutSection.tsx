export function AboutSection() {
  return (
    <section id="sobre" className="py-12 md:py-16">
      <div className="container mx-auto px-6 grid md:grid-cols-2 gap-8 items-start">
        <div>
          <h2 className="text-2xl md:text-3xl font-semibold">Quem somos</h2>
          <p className="mt-3 text-muted-foreground">
            Unimos engenharia de software e design para entregar produtos digitais que performam e geram resultado.
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>• Arquitetura escalável e manutenção simples</li>
            <li>• Páginas com foco em conversão e SEO</li>
            <li>• Telemetria e melhoria contínua</li>
          </ul>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 border rounded-md text-center">
            <div className="text-2xl font-semibold">+50</div>
            <div className="text-xs text-muted-foreground">projetos</div>
          </div>
          <div className="p-4 border rounded-md text-center">
            <div className="text-2xl font-semibold">NPS 86</div>
            <div className="text-xs text-muted-foreground">satisfação</div>
          </div>
          <div className="p-4 border rounded-md text-center">
            <div className="text-2xl font-semibold">4.9/5</div>
            <div className="text-xs text-muted-foreground">avaliações</div>
          </div>
        </div>
      </div>
    </section>
  )
}

