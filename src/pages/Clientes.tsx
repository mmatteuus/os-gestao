import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Phone, 
  Mail,
  MapPin
} from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { supabase } from "@/integrations/supabase/client"

export default function Clientes() {
  const [searchTerm, setSearchTerm] = useState("")

  // Mock data inicial; será substituída por dados do banco se disponível
  const [clientes, setClientes] = useState([
    {
      id: 1,
      nome: "João Silva",
      cpf_cnpj: "123.456.789-00",
      endereco: "Rua das Flores, 123 - Centro",
      telefone: "(11) 99999-9999",
      email: "joao@email.com",
      ordensAtivas: 2
    },
    {
      id: 2,
      nome: "Maria Santos Ltda",
      cpf_cnpj: "12.345.678/0001-90",
      endereco: "Av. Principal, 456 - Comercial",
      telefone: "(11) 88888-8888",
      email: "contato@mariasantos.com.br",
      ordensAtivas: 0
    },
    {
      id: 3,
      nome: "Pedro Lima",
      cpf_cnpj: "987.654.321-00",
      endereco: "Rua da Paz, 789 - Jardim",
      telefone: "(11) 77777-7777",
      email: "pedro.lima@email.com",
      ordensAtivas: 1
    }
  ])

  // Carrega clientes do banco via Supabase (se configurado)
  useEffect(() => {
    const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
    if (!url || !key) return
    ;(async () => {
      try {
        const { data, error } = await supabase
          .from('clients')
          .select('id,name,email,phone,address,created_at')
          .order('created_at', { ascending: false })
          .limit(100)
        if (error) throw error
        if (data) {
          const mapped = data.map((c, idx) => ({
            id: idx + 1,
            nome: c.name ?? '-',
            cpf_cnpj: '-',
            endereco: c.address ?? '-',
            telefone: c.phone ?? '-',
            email: c.email ?? '-',
            ordensAtivas: 0,
          }))
          setClientes(mapped)
        }
      } catch (err) {
        console.warn('Falha ao carregar clientes do Supabase', err)
      }
    })()
  }, [])

  // Tenta também via Netlify Function (Neon)
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/.netlify/functions/clients')
        if (!res.ok) return
        const json = await res.json()
        const data = (json?.data || []) as Array<{ id: string | number, name?: string | null, email?: string | null, phone?: string | null, address?: string | null }>
        if (data.length) {
          const mapped = data.map((c, idx) => ({
            id: idx + 1,
            nome: c.name ?? '-',
            cpf_cnpj: '-',
            endereco: c.address ?? '-',
            telefone: c.phone ?? '-',
            email: c.email ?? '-',
            ordensAtivas: 0,
          }))
          setClientes(mapped)
        }
      } catch (err) {
        // ignore silently
      }
    })()
  }, [])

  const filteredClientes = clientes.filter(cliente =>
    cliente.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cliente.cpf_cnpj.includes(searchTerm) ||
    cliente.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatDocument = (doc: string) => {
    return doc.length === 14 ? "CNPJ" : "CPF"
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Clientes</h1>
          <p className="text-muted-foreground">Gerencie seus clientes</p>
        </div>
        
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Novo Cliente
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Buscar por nome, documento ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{clientes.length}</div>
            <p className="text-xs text-muted-foreground">Total de Clientes</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{clientes.filter(c => c.ordensAtivas > 0).length}</div>
            <p className="text-xs text-muted-foreground">Com Ordens Ativas</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{clientes.reduce((acc, c) => acc + c.ordensAtivas, 0)}</div>
            <p className="text-xs text-muted-foreground">Ordens em Andamento</p>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Clientes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Documento</TableHead>
                <TableHead>Contato</TableHead>
                <TableHead>Endereço</TableHead>
                <TableHead>Ordens</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClientes.map((cliente) => (
                <TableRow key={cliente.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{cliente.nome}</div>
                      <div className="text-sm text-muted-foreground">
                        {formatDocument(cliente.cpf_cnpj)}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <code className="text-sm">{cliente.cpf_cnpj}</code>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center text-sm">
                        <Phone className="w-3 h-3 mr-1" />
                        {cliente.telefone}
                      </div>
                      <div className="flex items-center text-sm">
                        <Mail className="w-3 h-3 mr-1" />
                        {cliente.email}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <MapPin className="w-3 h-3 mr-1" />
                      {cliente.endereco}
                    </div>
                  </TableCell>
                  <TableCell>
                    {cliente.ordensAtivas > 0 ? (
                      <Badge variant="default">
                        {cliente.ordensAtivas} ativa{cliente.ordensAtivas > 1 ? 's' : ''}
                      </Badge>
                    ) : (
                      <Badge variant="secondary">Nenhuma</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
          
          {filteredClientes.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Nenhum cliente encontrado</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
