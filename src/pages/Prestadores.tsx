import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Edit, Trash2, Phone, Mail, MapPin } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function Prestadores() {
  const [searchTerm, setSearchTerm] = useState("")
  
  const [prestadores] = useState([
    {
      id: 1,
      nome: "Carlos Silva",
      cpf: "123.456.789-00",
      telefone: "(11) 99999-9999",
      email: "carlos@email.com",
      especialidades: ["Eletrônica", "Informática"],
      ativo: true,
      endereco: "Rua A, 123"
    },
    {
      id: 2, 
      nome: "Ana Costa",
      cpf: "987.654.321-00", 
      telefone: "(11) 88888-8888",
      email: "ana@email.com",
      especialidades: ["Design Gráfico"],
      ativo: true,
      endereco: "Rua B, 456"
    }
  ])

  const filteredPrestadores = prestadores.filter(prestador =>
    prestador.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    prestador.especialidades.some(esp => esp.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Prestadores</h1>
          <p className="text-muted-foreground">Gerencie seus prestadores de serviço</p>
        </div>
        <Button onClick={() => toast({ title: 'Novo Prestador', description: 'Tela de cadastro em construção.' })}>
          <Plus className="w-4 h-4 mr-2" />Novo Prestador
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Buscar prestadores..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{prestadores.length}</div>
            <p className="text-xs text-muted-foreground">Total de Prestadores</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{prestadores.filter(p => p.ativo).length}</div>
            <p className="text-xs text-muted-foreground">Ativos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {[...new Set(prestadores.flatMap(p => p.especialidades))].length}
            </div>
            <p className="text-xs text-muted-foreground">Especialidades</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Prestadores</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Prestador</TableHead>
                <TableHead>Contato</TableHead>
                <TableHead>Especialidades</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPrestadores.map((prestador) => (
                <TableRow key={prestador.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{prestador.nome}</div>
                      <div className="text-sm text-muted-foreground">{prestador.cpf}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center text-sm">
                        <Phone className="w-3 h-3 mr-1" />
                        {prestador.telefone}
                      </div>
                      <div className="flex items-center text-sm">
                        <Mail className="w-3 h-3 mr-1" />
                        {prestador.email}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1 flex-wrap">
                      {prestador.especialidades.map((esp, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {esp}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={prestador.ativo ? "default" : "secondary"}>
                      {prestador.ativo ? "Ativo" : "Inativo"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => toast({ title: 'Editar Prestador', description: 'Funcionalidade em construção.' })}><Edit className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => toast({ title: 'Remover Prestador', description: 'Funcionalidade em construção.' })}><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
