-- Neon schema for gestão de OS

create table if not exists public.clients (
  id bigserial primary key,
  name text not null,
  cpf_cnpj text,
  email text,
  phone text,
  address text,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id bigserial primary key,
  name text not null,
  description text,
  price numeric(12,2) not null default 0,
  stock integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.services (
  id bigserial primary key,
  name text not null,
  description text,
  price numeric(12,2) default 0,
  duration integer,
  created_at timestamptz not null default now()
);

-- Composition of products used by a service
create table if not exists public.service_products (
  id bigserial primary key,
  service_id bigint references public.services(id) on delete cascade,
  product_id bigint references public.products(id) on delete cascade,
  quantity integer not null default 1,
  unit_price numeric(12,2),
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id bigserial primary key,
  client_id bigint references public.clients(id) on delete set null,
  description text,
  status text default 'Em Andamento',
  status_service text default 'Executando',
  status_payment text default 'Pendente',
  type text default 'servico',
  notes text,
  defects text,
  resolution text,
  total_value numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id bigserial primary key,
  order_id bigint references public.orders(id) on delete cascade,
  product_id bigint references public.products(id),
  service_id bigint references public.services(id),
  quantity integer not null default 1,
  unit_price numeric(12,2) not null default 0,
  total_price numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

-- Attachments for OS (images/documents)
create table if not exists public.order_attachments (
  id bigserial primary key,
  order_id bigint references public.orders(id) on delete cascade,
  content_type text not null,
  data_base64 text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.expenses (
  id bigserial primary key,
  description text not null,
  category text not null,
  expense_date date default now(),
  value numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

-- Change requests (collaborator requests for order changes/deletions)
create table if not exists public.order_change_requests (
  id bigserial primary key,
  order_id bigint references public.orders(id) on delete cascade,
  requester_name text,
  requester_role text,
  req_type text not null, -- 'alteracao' | 'exclusao'
  reason text,
  status text not null default 'pendente', -- 'pendente' | 'aprovada' | 'rejeitada'
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_orders_client on public.orders(client_id);
create index if not exists idx_order_items_order on public.order_items(order_id);

-- Recalc function similar to Supabase types
create or replace function public.recalc_order_total(p_order_id bigint)
returns void as $$
declare v_total numeric(12,2);
begin
  select coalesce(sum(total_price),0) into v_total from public.order_items where order_id = p_order_id;
  update public.orders set total_value = v_total where id = p_order_id;
end; $$ language plpgsql;
