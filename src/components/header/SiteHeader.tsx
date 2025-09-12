import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { Menu, X } from 'lucide-react'

const links = [
  { href: '#inicio', label: 'Início' },
  { href: '#sobre', label: 'Sobre' },
  { href: '#servicos', label: 'Serviços' },
  { href: '#projetos', label: 'Projetos' },
  { href: '#contato', label: 'Contato' },
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-background/80 backdrop-blur border-b supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
        <a href="#inicio" className="flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-ring rounded">
          <div className="w-8 h-8 rounded bg-gradient-primary" aria-hidden />
          <span className="font-semibold">MtsFerreira</span>
        </a>

        <nav aria-label="Primária" className="hidden md:flex items-center gap-6">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm text-muted-foreground hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring rounded px-1 py-0.5">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Button asChild>
            <a href="#contato">Solicitar orçamento</a>
          </Button>
          <ThemeToggle />
        </div>

        <button aria-label="Abrir menu" className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded border hover:bg-accent" onClick={() => setOpen(true)}>
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Drawer mobile */}
      {open && (
        <div role="dialog" aria-modal="true" className="md:hidden fixed inset-0 z-50 bg-background/95">
          <div className="flex items-center justify-between h-16 px-4 border-b">
            <a href="#inicio" className="flex items-center gap-2" onClick={() => setOpen(false)}>
              <div className="w-8 h-8 rounded bg-gradient-primary" aria-hidden />
              <span className="font-semibold">MtsFerreira</span>
            </a>
            <button aria-label="Fechar menu" className="inline-flex items-center justify-center w-10 h-10 rounded border hover:bg-accent" onClick={() => setOpen(false)}>
              <X className="w-5 h-5" />
            </button>
          </div>
          <nav aria-label="Primária mobile" className="px-4 py-4 space-y-2">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block text-base px-2 py-2 rounded hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring">
                {l.label}
              </a>
            ))}
            <div className="pt-4 flex items-center gap-3">
              <Button asChild className="w-full">
                <a href="#contato" onClick={() => setOpen(false)}>Solicitar orçamento</a>
              </Button>
              <ThemeToggle />
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}

