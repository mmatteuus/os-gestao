import services from '@/content/services.json'

export function ServicesSection() {
  return (
    <section id="servicos" className="py-12 md:py-16">
      <div className="container mx-auto px-6">
        <h2 className="text-2xl md:text-3xl font-semibold">Serviços</h2>
        <p className="text-muted-foreground mt-2">Do planejamento ao deploy, com foco em resultado.</p>
        <div className="grid md:grid-cols-3 gap-6 mt-6">
          {services.map((s) => (
            <article key={s.id} className="p-5 border rounded-lg hover:shadow-card focus-within:shadow-card transition-shadow">
              <div className="text-sm font-medium">{s.title}</div>
              <p className="text-sm text-muted-foreground mt-1">{s.description}</p>
              <ul className="mt-3 text-sm space-y-1">
                {s.deliverables.map((d) => (<li key={d}>• {d}</li>))}
              </ul>
              <a href={s.href} className="inline-block mt-3 text-sm underline underline-offset-4 focus:outline-none focus:ring-2 focus:ring-ring rounded">ver detalhes</a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

