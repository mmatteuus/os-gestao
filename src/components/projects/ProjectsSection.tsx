import { useMemo, useState } from 'react'
import projects from '@/content/projects.json'

export function ProjectsSection() {
  const [tag, setTag] = useState<string>('all')
  const tags = useMemo(() => ['all', ...Array.from(new Set(projects.flatMap(p => p.tags)))], [])
  const filtered = tag === 'all' ? projects : projects.filter(p => p.tags.includes(tag))
  return (
    <section id="projetos" className="py-12 md:py-16">
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h2 className="text-2xl md:text-3xl font-semibold">Projetos</h2>
            <p className="text-muted-foreground">Alguns casos recentes.</p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            {tags.map(t => (
              <button key={t} onClick={() => setTag(t)} className={`px-3 py-1 rounded border ${tag===t? 'bg-primary text-primary-foreground':'hover:bg-accent'}`}>{t}</button>
            ))}
          </div>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {filtered.map((p) => (
            <article key={p.id} className="border rounded-lg overflow-hidden hover:border-primary/60 transition-colors">
              <img src={p.cover} alt={`Capa do projeto ${p.title}`} loading="lazy" className="w-full h-40 object-cover" />
              <div className="p-4">
                <div className="font-medium">{p.title}</div>
                <div className="text-xs text-muted-foreground mt-1">{p.summary}</div>
                <div className="mt-3 flex gap-2 flex-wrap">
                  {p.tags.map((t: string) => (<span key={t} className="text-[11px] px-2 py-0.5 rounded border">{t}</span>))}
                </div>
                <a href={p.liveUrl} className="inline-block mt-3 text-sm underline underline-offset-4">ver case</a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

