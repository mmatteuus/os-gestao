import { Button } from '@/components/ui/button'

export function Hero() {
  return (
    <section id="inicio" className="pt-24 md:pt-28 lg:pt-32 pb-12 md:pb-16">
      <div className="container mx-auto px-6 grid md:grid-cols-2 gap-8 items-center">
        <div>
          <h1 className="text-3xl md:text-5xl font-semibold tracking-tight">Sites rápidos que convertem em vendas.</h1>
          <p className="mt-4 text-lg text-muted-foreground">Arquitetura moderna, SEO sólido e UX que reduz atrito.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <a href="#contato">Solicitar orçamento</a>
            </Button>
            <Button asChild variant="outline">
              <a href="#projetos">Ver projetos</a>
            </Button>
          </div>
        </div>
        <div className="relative">
          <img 
            src="/hero-illustration.png"
            alt="Ilustração de um painel com métricas e website performático"
            loading="lazy"
            className="w-full h-auto rounded-lg border shadow-card"
          />
        </div>
      </div>
    </section>
  )
}

