import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(() => ({
  server: {
    host: true, // Expose on LAN (0.0.0.0)
    port: 5174,
    strictPort: true,
    open: false,
    // Permite acesso por domínios de túnel (Cloudflare, LocalTunnel, etc.)
    // Em Vite 5+, 'allowedHosts' aceita array de hosts ou 'true' para permitir todos.
    allowedHosts: true,
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
