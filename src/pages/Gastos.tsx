import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Edit, Trash2, TrendingDown } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function Gastos() {
  const [searchTerm, setSearchTerm] = useState("")
  
  const [gastos] = useState([
    { 
      id: 1, 
      descricao: "Compra de peças", 
      valor: 450.00, 
      data: "2024-01-15", 
      categoria: "Material",
      ordem_servico_id: 1
    },
    { 
      id: 2, 
      descricao: "Combustível", 
      valor: 150.00, 
      data: "2024-01-14", 
      categoria: "Transporte",
      ordem_servico_id: null
    },
    { 
      id: 3, 
      descricao: "Ferramenta nova", 
      valor: 280.00, 
      data: "2024-01-13", 
      categoria: "Equipamento",
      ordem_servico_id: null
    }
  ])

  const filteredGastos = gastos.filter(gasto =>
    gasto.descricao.toLowerCase().includes(searchTerm.toLowerCase()) ||
    gasto.categoria.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalGastos = gastos.reduce((acc, gasto) => acc + gasto.valor, 0)
  const gastosGerais = gastos.filter(g => !g.ordem_servico_id)
  const gastosOS = gastos.filter(g => g.ordem_servico_id)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gastos</h1>
          <p className="text-muted-foreground">Controle seus gastos e despesas</p>
        </div>
        <Button><Plus className="w-4 h-4 mr-2" />Novo Gasto</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Buscar gastos..."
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
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold">R$ {totalGastos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                <p className="text-xs text-muted-foreground">Total de Gastos</p>
              </div>
              <TrendingDown className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{gastosGerais.length}</div>
            <p className="text-xs text-muted-foreground">Gastos Gerais</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{gastosOS.length}</div>
            <p className="text-xs text-muted-foreground">Gastos por OS</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Gastos</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Descrição</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Vinculação</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredGastos.map((gasto) => (
                <TableRow key={gasto.id}>
                  <TableCell>
                    <div className="font-medium">{gasto.descricao}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{gasto.categoria}</Badge>
                  </TableCell>
                  <TableCell>R$ {gasto.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</TableCell>
                  <TableCell>{new Date(gasto.data).toLocaleDateString('pt-BR')}</TableCell>
                  <TableCell>
                    {gasto.ordem_servico_id ? (
                      <Badge variant="default">OS #{gasto.ordem_servico_id.toString().padStart(4, '0')}</Badge>
                    ) : (
                      <Badge variant="secondary">Geral</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon"><Edit className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon"><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}