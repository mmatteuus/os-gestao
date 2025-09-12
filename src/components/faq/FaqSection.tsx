import faq from '@/content/faq.json'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'

export function FaqSection() {
  return (
    <section aria-label="FAQ" className="py-12 md:py-16">
      <div className="container mx-auto px-6">
        <h2 className="text-2xl md:3xl font-semibold">Perguntas frequentes</h2>
        <Accordion type="single" collapsible className="mt-4">
          {faq.map((f, i) => (
            <AccordionItem value={`faq-${i}`} key={i}>
              <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
              <AccordionContent>{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <div className="mt-6">
          <Button asChild variant="outline"><a href="#contato">Não achou? Fale com a gente</a></Button>
        </div>
      </div>
    </section>
  )
}

