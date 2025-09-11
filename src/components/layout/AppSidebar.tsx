import { useState } from "react"
import { 
  Users, 
  Package, 
  Wrench, 
  FileText, 
  DollarSign, 
  UserCheck, 
  Building2, 
  BarChart3,
  Home,
  Crown
} from "lucide-react"
import { NavLink, useLocation } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

const navigationItems = [
  { title: "Dashboard", url: "/", icon: Home, permission: null },
  { title: "Clientes", url: "/clientes", icon: Users, permission: "view_clients" },
  { title: "Produtos", url: "/produtos", icon: Package, permission: "view_products" },
  { title: "Serviços", url: "/servicos", icon: Wrench, permission: "view_services" },
  { title: "Ordens de Serviço", url: "/ordens-servico", icon: FileText, permission: "view_orders" },
  { title: "Gastos", url: "/gastos", icon: DollarSign, permission: "view_all" },
  { title: "Colaboradores", url: "/prestadores", icon: UserCheck, permission: "view_all" },
  { title: "Empresa", url: "/empresa", icon: Building2, permission: "*" },
  { title: "Relatórios", url: "/relatorios", icon: BarChart3, permission: "view_reports" },
]

export function AppSidebar() {
  const { state } = useSidebar()
  const location = useLocation()
  const currentPath = location.pathname
  const collapsed = state === "collapsed"
  const { user, hasPermission, switchRole } = useAuth()

  const isActive = (path: string) => currentPath === path
  
  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive 
      ? "bg-primary text-primary-foreground font-medium shadow-sm" 
      : "text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"

  const getVisibleItems = () => {
    return navigationItems.filter(item => {
      if (!item.permission) return true
      if (item.permission === "*") return user?.role === 'master'
      return hasPermission(item.permission)
    })
  }

  return (
    <Sidebar
      className={`bg-sidebar border-sidebar-border transition-all duration-300 ${collapsed ? "w-16" : "w-64"}`}
    >
      <SidebarContent className="p-4">
        <div className="mb-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
              <Building2 className="w-4 h-4 text-white" />
            </div>
            {!collapsed && (
              <div>
                <h2 className="font-semibold text-sm text-foreground">Sistema de Gestão</h2>
                <p className="text-xs text-slate-900">Empresarial</p>
              </div>
            )}
          </div>
        </div>

        <SidebarGroup>
          <SidebarGroupLabel className={`text-slate-900 ${collapsed ? "sr-only" : ""}`}>
            Navegação
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {getVisibleItems().map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild size="lg">
                    <NavLink 
                      to={item.url} 
                      end 
                      className={getNavCls}
                      title={collapsed ? item.title : undefined}
                    >
                      <item.icon className="w-5 h-5 flex-shrink-0" />
                      {!collapsed && <span className="ml-3">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              
              {user?.role === 'master' && (
                <SidebarMenuItem>
                  <SidebarMenuButton asChild size="lg">
                    <NavLink 
                      to="/master" 
                      className={getNavCls}
                      title={collapsed ? "Painel Master" : undefined}
                    >
                      <Crown className="w-5 h-5 flex-shrink-0" />
                      {!collapsed && <span className="ml-3 font-medium">Painel Master</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {user?.role === 'master' && (
          <SidebarGroup>
            <SidebarGroupLabel className={`text-slate-900 ${collapsed ? "sr-only" : ""}`}>
              Perfil
            </SidebarGroupLabel>
            <SidebarGroupContent>
              {collapsed ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon" className="w-full" aria-label="Trocar perfil">
                      <Users className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="min-w-[160px]">
                    <DropdownMenuItem onClick={() => switchRole('master' as any)}>Master</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => switchRole('gerente' as any)}>Gerente</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => switchRole('colaborador' as any)}>Colaborador</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="space-y-2">
                  <div className="text-xs text-muted-foreground">Alternar Perfil</div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <Select defaultValue={user.role} onValueChange={(v) => switchRole(v as any)}>
                      <SelectTrigger className="h-8 w-full">
                        <SelectValue placeholder="Perfil" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="master">Master</SelectItem>
                        <SelectItem value="gerente">Gerente</SelectItem>
                        <SelectItem value="colaborador">Colaborador</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
    </Sidebar>
  )
}
