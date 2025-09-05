import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Building2, Upload, Save } from "lucide-react"
import { toast } from "@/hooks/use-toast"

export default function Empresa() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Empresa</h1>
          <p className="text-muted-foreground">Configure os dados da sua empresa</p>
        </div>
        <Button onClick={() => toast({ title: 'Configurações salvas', description: 'Dados armazenados (mock) para demonstração.' })}>
          <Save className="w-4 h-4 mr-2" />Salvar Alterações
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Dados da Empresa</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome da Empresa</Label>
                <Input id="nome" placeholder="Digite o nome da empresa" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cnpj">CNPJ</Label>
                <Input id="cnpj" placeholder="00.000.000/0000-00" />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="telefone">Telefone</Label>
                <Input id="telefone" placeholder="(00) 0000-0000" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" type="email" placeholder="contato@empresa.com" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="endereco">Endereço Completo</Label>
              <Textarea id="endereco" placeholder="Rua, número, bairro, cidade, CEP" rows={3} />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="site">Website</Label>
                <Input id="site" placeholder="https://www.empresa.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="inscricao">Inscrição Estadual</Label>
                <Input id="inscricao" placeholder="000.000.000.000" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Logo da Empresa</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                <Building2 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground mb-4">
                  Nenhuma logo carregada
                </p>
                <Button variant="outline" size="sm">
                  <Upload className="w-4 h-4 mr-2" />
                  Carregar Logo
                </Button>
              </div>
              <div className="text-xs text-muted-foreground">
                Formatos aceitos: PNG, JPG, GIF, SVG
                <br />
                Tamanho máximo: 2MB
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Configurações Avançadas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="regime">Regime Tributário</Label>
              <Input id="regime" placeholder="Simples Nacional, Lucro Presumido..." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contador">Contador Responsável</Label>
              <Input id="contador" placeholder="Nome do contador" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="observacoes">Observações</Label>
            <Textarea 
              id="observacoes" 
              placeholder="Informações adicionais sobre a empresa..." 
              rows={4} 
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


