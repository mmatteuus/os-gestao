import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AccessibilityProvider } from "@/contexts/AccessibilityContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AppLayout } from "@/components/layout/AppLayout";

// Pages
import Dashboard from "./pages/Dashboard";
import Clientes from "./pages/Clientes";
import Produtos from "./pages/Produtos";
import Servicos from "./pages/Servicos";
import OrdensServico from "./pages/OrdensServico";
import Gastos from "./pages/Gastos";
import Prestadores from "./pages/Prestadores";
import Empresa from "./pages/Empresa";
import Relatorios from "./pages/Relatorios";
import NotFound from "./pages/NotFound";
import PainelPublico from "./pages/PainelPublico";
import Login from "./pages/Login";
import LandingPage from "./pages/LandingPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <AccessibilityProvider>
        <TooltipProvider>
          <AuthProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                {/* Public Routes */}
                <Route path="/landing" element={<LandingPage />} />
                <Route path="/publico" element={<PainelPublico />} />
                <Route path="/login" element={<Login />} />
                
                {/* Protected Routes */}
                <Route path="/" element={
                  <ProtectedRoute>
                    <AppLayout>
                      <Dashboard />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/clientes" element={
                  <ProtectedRoute permission="view_clients">
                    <AppLayout>
                      <Clientes />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/produtos" element={
                  <ProtectedRoute permission="view_products">
                    <AppLayout>
                      <Produtos />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/servicos" element={
                  <ProtectedRoute permission="view_services">
                    <AppLayout>
                      <Servicos />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/ordens-servico" element={
                  <ProtectedRoute permission="view_orders">
                    <AppLayout>
                      <OrdensServico />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/gastos" element={
                  <ProtectedRoute permission="view_all">
                    <AppLayout>
                      <Gastos />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/prestadores" element={
                  <ProtectedRoute permission="view_all">
                    <AppLayout>
                      <Prestadores />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/empresa" element={
                  <ProtectedRoute permission="view_all">
                    <AppLayout>
                      <Empresa />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/relatorios" element={
                  <ProtectedRoute permission="view_reports">
                    <AppLayout>
                      <Relatorios />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/master" element={
                  <ProtectedRoute permission="*">
                    <AppLayout>
                      <Dashboard />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </TooltipProvider>
      </AccessibilityProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
