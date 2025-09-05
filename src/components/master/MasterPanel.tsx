import { useState } from 'react'
import { useAuth, UserRole } from '@/contexts/AuthContext'
import { useTheme } from 'next-themes'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Crown, Code, Settings, UserCheck, Database, Palette } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function MasterPanel() {
  const { user, switchRole } = useAuth()
  const { toast } = useToast()
  const { setTheme, theme } = useTheme()
  const navigate = useNavigate()
  const [codeCommand, setCodeCommand] = useState('')
  const [currentRole, setCurrentRole] = useState<UserRole>(user?.role || 'master')
  const [openTheme, setOpenTheme] = useState(false)

  const executeCommand = () => {
    // Mock command execution
    try {
  if (import.meta.env.DEV) console.log('Executing command:', codeCommand)
      toast({
        title: "Comando Executado",
        description: "O comando foi executado com sucesso.",
      })
      setCodeCommand('')
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao executar o comando.",
        variant: "destructive"
      })
    }
  }

  const handleRoleSwitch = (role: UserRole) => {
    switchRole(role)
    setCurrentRole(role)
    toast({
      title: "Perfil Alterado",
      description: `Agora você está operando como: ${role}`,
    })
  }

  if (user?.role !== 'master') {
    return null
  }

  return (
    <div className="space-y-6">
      <Card className="border-primary/50 bg-gradient-card">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Crown className="w-6 h-6 text-primary" />
            <div>
              <CardTitle>Painel Master</CardTitle>
              <CardDescription>
                Controle total do sistema - Use com cuidado
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Role Switcher */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCheck className="w-5 h-5" />
            Alternar Perfil
          </CardTitle>
          <CardDescription>
            Teste o sistema em diferentes níveis de acesso
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium">Perfil atual:</span>
            <Badge variant={currentRole === 'master' ? 'default' : 'secondary'}>
              {currentRole}
            </Badge>
          </div>
          
          <Select value={currentRole} onValueChange={handleRoleSwitch}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="master">Master</SelectItem>
              <SelectItem value="gerente">Gerente</SelectItem>
              <SelectItem value="colaborador">Colaborador</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Code Command Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="w-5 h-5" />
            Painel de Comandos
          </CardTitle>
          <CardDescription>
            Execute comandos diretos no sistema
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Digite seus comandos aqui... (JavaScript/SQL/API calls)"
            value={codeCommand}
            onChange={(e) => setCodeCommand(e.target.value)}
            rows={6}
            className="font-mono text-sm"
          />
          <Button onClick={executeCommand} disabled={!codeCommand.trim()}>
            Executar Comando
          </Button>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Database className="w-8 h-8 text-primary" />
              <div>
                <h3 className="font-medium">Banco de Dados</h3>
                <p className="text-sm text-muted-foreground">Gerenciar dados</p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="w-full mt-4" onClick={() => window.open('https://console.neon.tech/app/projects/hidden-bird-56497029', '_blank')}>
              Acessar
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Palette className="w-8 h-8 text-primary" />
              <div>
                <h3 className="font-medium">Temas</h3>
                <p className="text-sm text-muted-foreground">Personalizar cores</p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="w-full mt-4" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
              Alternar Tema
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Settings className="w-8 h-8 text-primary" />
              <div>
                <h3 className="font-medium">Configurações</h3>
                <p className="text-sm text-muted-foreground">Sistema geral</p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="w-full mt-4" onClick={() => navigate('/empresa')}>
              Acessar
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}



