import testimonials from '@/content/testimonials.json'

export function TestimonialsSection() {
  return (
    <section aria-label="Depoimentos" className="py-12 md:py-16">
      <div className="container mx-auto px-6">
        <h2 className="text-2xl md:text-3xl font-semibold">O que falam</h2>
        <div className="mt-6 grid md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <blockquote key={t.name} className="p-5 border rounded-lg bg-card">
              <p className="text-sm">“{t.quote}”</p>
              <footer className="mt-3 flex items-center gap-3">
                <img src={t.avatar} alt={`Foto de ${t.name}`} loading="lazy" className="w-10 h-10 rounded-full object-cover" />
                <div className="text-sm">
                  <div className="font-medium">{t.name}</div>
                  <div className="text-muted-foreground text-xs">{t.role}</div>
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  )
}

