import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "./AppSidebar"
import { ThemeToggle } from "./ThemeToggle"
import { AccessibilityControls } from "./AccessibilityControls"
import { Bell, Search, LogOut, Crown, Globe, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/contexts/AuthContext"
import { MasterPanel } from "@/components/master/MasterPanel"
import { Badge } from "@/components/ui/badge"
import { useLocation, useNavigate } from "react-router-dom"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

interface AppLayoutProps {
  children: React.ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  const { user, logout, switchRole } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const currentPath = location.pathname
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <header className="min-h-16 border-b bg-card/50 backdrop-blur-sm flex flex-wrap items-center justify-between gap-2 px-4 py-2">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-accent rounded-md p-2" />
              
              <div className="relative w-full max-w-xs md:max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input 
                  placeholder="Buscar..."
                  className="pl-10 w-full"
                />
              </div>
            </div>
            
            <div className="flex items-center gap-3 flex-wrap justify-end">
              {user?.role === 'master' ? (
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="gap-1">
                    <Crown className="w-3 h-3" />
                    Master
                  </Badge>
                  {/* Desktop role switcher */}
                  <div className="hidden md:flex items-center gap-2">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <Select defaultValue={user.role} onValueChange={(v) => switchRole(v as any)}>
                      <SelectTrigger className="h-8 w-[140px]">
                        <SelectValue placeholder="Perfil" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="master">Master</SelectItem>
                        <SelectItem value="gerente">Gerente</SelectItem>
                        <SelectItem value="colaborador">Colaborador</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {/* Mobile role switcher */}
                  <div className="md:hidden">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="icon" aria-label="Trocar perfil">
                          <Users className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="min-w-[160px]">
                        <DropdownMenuItem onClick={() => switchRole('master' as any)}>Master</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => switchRole('gerente' as any)}>Gerente</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => switchRole('colaborador' as any)}>Colaborador</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ) : null}
              
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-4 h-4" />
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-destructive rounded-full"></span>
              </Button>
              <Button variant="default" size="sm" onClick={() => navigate('/ordens-servico?new=1')}>
                + Nova OS
              </Button>
              
              <AccessibilityControls />
              <ThemeToggle />
              
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
                  <span className="text-xs font-medium text-white">
                    {user?.name?.substring(0, 2).toUpperCase() || 'MF'}
                  </span>
                </div>
                <div className="hidden md:block text-sm">
                  <div className="font-medium">{user?.name}</div>
                  <div className="text-xs text-muted-foreground">{user?.role}</div>
                </div>
              </div>
              
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => window.open('/publico', '_blank')}
                className="gap-2"
              >
                <Globe className="w-4 h-4" />
                <span className="hidden sm:inline">Pesquisa Pública</span>
              </Button>
              
              <Button variant="ghost" size="icon" onClick={logout}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 p-6 overflow-auto">
            {user?.role === 'master' && currentPath === '/master' ? (
              <MasterPanel />
            ) : (
              children
            )}
          </main>

          {/* Footer */}
          <footer className="border-t py-4 px-6">
            <div className="text-center text-sm text-muted-foreground">
              Desenvolvido por <span className="font-medium text-foreground">MtsFerreira</span>
            </div>
          </footer>
        </div>
      </div>
    </SidebarProvider>
  )
}
