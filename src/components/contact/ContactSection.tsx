import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { z } from 'zod'
import { apiFetch } from '@/lib/api'

const schema = z.object({
  name: z.string().min(2, 'Informe seu nome'),
  email: z.string().email('E‑mail inválido'),
  phone: z.string().optional(),
  company: z.string().optional(),
  message: z.string().min(10, 'Conte mais sobre sua necessidade')
})

export function ContactSection() {
  const [values, setValues] = useState({ name: '', email: '', phone: '', company: '', message: '', honey: '' })
  const [status, setStatus] = useState<'idle'|'sending'|'success'|'error'>('idle')
  const [error, setError] = useState('')

  async function submit() {
    setError('')
    const parsed = schema.safeParse(values)
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Verifique os campos')
      return
    }
    setStatus('sending')
    try {
      const res = await apiFetch('contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({
        name: values.name,
        email: values.email,
        phone: values.phone || undefined,
        company: values.company || undefined,
        message: values.message,
        honeypot: values.honey || ''
      }) })
      if (res.ok) {
        setStatus('success')
        setValues({ name: '', email: '', phone: '', company: '', message: '', honey: '' })
      } else throw new Error()
    } catch {
      setStatus('error')
    }
  }

  return (
    <section id="contato" className="py-12 md:py-16">
      <div className="container mx-auto px-6 grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-2xl md:text-3xl font-semibold">Fale com a gente</h2>
          <p className="text-muted-foreground mt-2">Conte sobre seu projeto. Retornamos em até 1 dia útil.</p>
          <div className="mt-4 text-sm space-y-1">
            <div>Email: <a href="mailto:contato@mtsferreira.com" className="underline">contato@mtsferreira.com</a></div>
            <div>WhatsApp: <a href="https://wa.me/5511999999999" className="underline" target="_blank" rel="noreferrer">(11) 99999‑9999</a></div>
            <div>São Paulo ‑ SP</div>
          </div>
        </div>
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); submit() }} aria-live="polite">
          <div className="sr-only">
            <label htmlFor="company2">Não preencha</label>
            <input id="company2" value={values.honey} onChange={(e) => setValues({ ...values, honey: e.target.value })} className="border" />
          </div>
          {error && <div className="text-destructive text-sm">{error}</div>}
          {status==='success' && <div className="text-success text-sm">Mensagem enviada! Vamos falar em breve. <a className="underline" href="https://wa.me/5511999999999" target="_blank" rel="noreferrer">Abrir WhatsApp</a></div>}
          <div>
            <label className="text-sm" htmlFor="name">Nome</label>
            <Input id="name" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} required />
          </div>
          <div>
            <label className="text-sm" htmlFor="email">E‑mail</label>
            <Input id="email" type="email" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-sm" htmlFor="phone">Telefone (opcional)</label>
              <Input id="phone" value={values.phone} onChange={(e) => setValues({ ...values, phone: e.target.value })} />
            </div>
            <div>
              <label className="text-sm" htmlFor="company">Empresa (opcional)</label>
              <Input id="company" value={values.company} onChange={(e) => setValues({ ...values, company: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="text-sm" htmlFor="message">Mensagem</label>
            <Textarea id="message" rows={4} value={values.message} onChange={(e) => setValues({ ...values, message: e.target.value })} required />
          </div>
          <div className="flex items-center gap-3">
            <Button type="submit" disabled={status==='sending'}>
              {status==='sending' ? 'Enviando...' : 'Enviar mensagem'}
            </Button>
            <Button type="button" variant="outline" asChild>
              <a href={`mailto:contato@mtsferreira.com?subject=Orçamento&body=${encodeURIComponent(values.message || '')}`}>Enviar por e‑mail</a>
            </Button>
          </div>
        </form>
      </div>
    </section>
  )
}

