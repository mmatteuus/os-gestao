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
  { title: "Dashboard", url: "/", icon: Home },
  { title: "Clientes", url: "/clientes", icon: Users },
  { title: "Produtos", url: "/produtos", icon: Package },
  { title: "Serviços", url: "/servicos", icon: Wrench },
  { title: "Ordens de Serviço", url: "/ordens-servico", icon: FileText },
  { title: "Gastos", url: "/gastos", icon: DollarSign },
  { title: "Prestadores", url: "/prestadores", icon: UserCheck },
  { title: "Empresa", url: "/empresa", icon: Building2 },
  { title: "Relatórios", url: "/relatorios", icon: BarChart3 },
]

export function AppSidebar() {
  const { state } = useSidebar()
  const location = useLocation()
  const currentPath = location.pathname
  const collapsed = state === "collapsed"
  const { user } = useAuth()

  const isActive = (path: string) => currentPath === path
  
  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive 
      ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium shadow-sm" 
      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"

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
                <h2 className="font-semibold text-sm text-sidebar-foreground">Sistema de Gestão</h2>
                <p className="text-xs text-sidebar-foreground/70">Empresarial</p>
              </div>
            )}
          </div>
        </div>

        <SidebarGroup>
          <SidebarGroupLabel className={`text-sidebar-foreground/70 ${collapsed ? "sr-only" : ""}`}>
            Navegação
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {navigationItems.map((item) => (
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
                      <Crown className="w-5 h-5 flex-shrink-0 text-primary" />
                      {!collapsed && <span className="ml-3 text-primary font-medium">Painel Master</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}