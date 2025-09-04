// Supabase client: lê as variáveis de ambiente Vite (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY).
// Em desenvolvimento, configure um arquivo `.env.local` com essas chaves.
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string) || '';
const SUPABASE_PUBLISHABLE_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string) || '';

if (import.meta.env.DEV && (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY)) {
  // Aviso em desenvolvimento para lembrar de configurar as variáveis de ambiente.
  // NÃO exponha chaves sensíveis no código-fonte.
  // Se você tiver acidentalmente comitado uma Service Role Key, rotacione no painel do Supabase.
  // Para desenvolvimento local, crie um `.env.local` com:
  // VITE_SUPABASE_URL=https://your-project.supabase.co
  // VITE_SUPABASE_ANON_KEY=your-anon-key
  // Consulte README ou o painel Supabase para rotacionar se necessário.
  console.warn('[supabase] VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY not set. Configure env vars.');
}

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    // Em ambiente SSR não há `localStorage` — apenas usar quando window disponível
    storage: typeof window !== 'undefined' ? localStorage : undefined,
    persistSession: true,
    autoRefreshToken: true,
  }
});

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
