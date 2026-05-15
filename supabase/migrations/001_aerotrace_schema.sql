create extension if not exists "pgcrypto";

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  type text not null check (type in ('buyer','seller','mro','broker','operator')),
  website text,
  description text,
  address text,
  city text,
  state text,
  country text,
  postal_code text,
  phone text,
  email text,
  verification_status text not null default 'pending',
  seller_type text,
  years_in_business integer,
  rating_average numeric(3,2) default 0,
  rating_count integer default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null check (role in ('buyer','seller','admin')),
  phone text,
  company_id uuid references public.companies(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.seller_verifications (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  status text not null default 'pending',
  submitted_at timestamptz default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles(id),
  notes text
);

create table public.aircraft_makes (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text unique not null
);

create table public.aircraft_models (
  id uuid primary key default gen_random_uuid(),
  make_id uuid not null references public.aircraft_makes(id) on delete cascade,
  name text not null,
  slug text not null,
  variant text,
  category text,
  unique(make_id, slug)
);

create table public.part_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  parent_id uuid references public.part_categories(id)
);

create table public.part_listings (
  id uuid primary key default gen_random_uuid(),
  seller_company_id uuid not null references public.companies(id) on delete cascade,
  title text not null,
  slug text unique not null,
  part_number text not null,
  alternate_part_numbers text[] not null default '{}',
  manufacturer text,
  category_id uuid references public.part_categories(id),
  description text,
  condition text,
  availability text,
  price numeric(12,2),
  currency text not null default 'USD',
  rfq_only boolean not null default false,
  accepts_offers boolean not null default true,
  quantity integer not null default 1,
  unit text not null default 'each',
  core_charge numeric(12,2),
  exchange_accepted boolean not null default false,
  warranty text,
  return_policy text,
  ata_chapter text,
  nsn text,
  serial_number text,
  lot_number text,
  batch_number text,
  tag_status text,
  traceability_status text,
  documentation_summary text,
  origin_country text,
  origin_location text,
  hazmat boolean not null default false,
  export_controlled boolean not null default false,
  shelf_life_expiration date,
  weight text,
  dimensions text,
  lead_time_days integer,
  aog_available boolean not null default false,
  status text not null default 'draft' check (status in ('draft','submitted','approved','rejected','live','reserved','sold','archived')),
  featured boolean not null default false,
  view_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.part_compatibilities (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.part_listings(id) on delete cascade,
  aircraft_make_id uuid references public.aircraft_makes(id),
  aircraft_model_id uuid references public.aircraft_models(id),
  engine_model text,
  apu_model text,
  notes text
);

create table public.listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.part_listings(id) on delete cascade,
  url text not null,
  alt text,
  sort_order integer not null default 0
);

create table public.rfqs (
  id uuid primary key default gen_random_uuid(),
  buyer_user_id uuid references public.profiles(id),
  buyer_company_id uuid references public.companies(id),
  part_number text not null,
  title text not null,
  description text,
  aircraft_make_id uuid references public.aircraft_makes(id),
  aircraft_model_id uuid references public.aircraft_models(id),
  aircraft_serial_number text,
  tail_number text,
  quantity integer not null default 1,
  condition_accepted text,
  documentation_required text,
  needed_by_date date,
  needed_by_time time,
  aog boolean not null default false,
  location_needed text,
  target_price numeric(12,2),
  status text not null default 'new',
  assigned_admin_user_id uuid references public.profiles(id),
  unfilled_reason text,
  internal_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.rfq_routes (
  id uuid primary key default gen_random_uuid(),
  rfq_id uuid not null references public.rfqs(id) on delete cascade,
  seller_company_id uuid not null references public.companies(id) on delete cascade,
  routed_by_admin_id uuid references public.profiles(id),
  status text not null default 'routed',
  routed_at timestamptz not null default now(),
  viewed_at timestamptz,
  responded_at timestamptz,
  unique(rfq_id, seller_company_id)
);

create table public.rfq_responses (
  id uuid primary key default gen_random_uuid(),
  rfq_id uuid not null references public.rfqs(id) on delete cascade,
  seller_company_id uuid not null references public.companies(id) on delete cascade,
  listing_id uuid references public.part_listings(id),
  available boolean not null default true,
  alternative_part_available boolean not null default false,
  alternative_part_number text,
  price numeric(12,2),
  currency text not null default 'USD',
  quantity integer not null default 1,
  condition text,
  lead_time_days integer,
  shipping_estimate numeric(12,2),
  shipping_method text,
  documentation_summary text,
  warranty text,
  return_policy text,
  core_charge numeric(12,2),
  notes text,
  expires_at timestamptz,
  status text not null default 'submitted',
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  buyer_user_id uuid references public.profiles(id),
  seller_company_id uuid not null references public.companies(id),
  listing_id uuid references public.part_listings(id),
  rfq_id uuid references public.rfqs(id),
  rfq_response_id uuid references public.rfq_responses(id),
  quantity integer not null default 1,
  item_subtotal numeric(12,2) not null default 0,
  platform_fee numeric(12,2) not null default 0,
  shipping_cost numeric(12,2) not null default 0,
  tax_estimate numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  currency text not null default 'USD',
  payment_status text not null default 'pending',
  escrow_status text not null default 'not_started',
  order_status text not null default 'pending_payment',
  inspection_ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  shipping_mode text,
  carrier text,
  tracking_number text,
  origin text,
  destination text,
  quoted_cost numeric(12,2),
  actual_cost numeric(12,2),
  status text not null default 'pending',
  shipped_at timestamptz,
  delivered_at timestamptz
);

create table public.message_threads (
  id uuid primary key default gen_random_uuid(),
  buyer_user_id uuid references public.profiles(id),
  seller_company_id uuid references public.companies(id),
  listing_id uuid references public.part_listings(id),
  rfq_id uuid references public.rfqs(id),
  order_id uuid references public.orders(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.message_threads(id) on delete cascade,
  sender_user_id uuid references public.profiles(id),
  body text not null,
  attachment_url text,
  flagged boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid references public.profiles(id),
  company_id uuid references public.companies(id),
  listing_id uuid references public.part_listings(id),
  rfq_id uuid references public.rfqs(id),
  order_id uuid references public.orders(id),
  rfq_response_id uuid references public.rfq_responses(id),
  type text not null,
  file_name text not null,
  url text not null,
  status text not null default 'uploaded',
  expiration_date date,
  admin_notes text,
  uploaded_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table public.saved_listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.part_listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, listing_id)
);

create table public.saved_searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  query text not null,
  filters_json jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table public.search_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id),
  query text,
  filters_json jsonb not null default '{}',
  result_count integer not null default 0,
  clicked_listing_id uuid references public.part_listings(id),
  created_rfq boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id),
  buyer_user_id uuid references public.profiles(id),
  seller_company_id uuid references public.companies(id),
  rating_overall integer,
  rating_accuracy integer,
  rating_documentation integer,
  rating_communication integer,
  rating_shipping integer,
  body text,
  status text not null default 'published',
  created_at timestamptz not null default now()
);

create table public.admin_action_logs (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid references public.profiles(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  notes text,
  created_at timestamptz not null default now()
);

create table public.notification_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id),
  type text not null,
  recipient text not null,
  subject text not null,
  body text,
  status text not null default 'queued',
  created_at timestamptz not null default now()
);

create table public.csv_imports (
  id uuid primary key default gen_random_uuid(),
  seller_company_id uuid not null references public.companies(id),
  file_name text not null,
  status text not null default 'previewed',
  total_rows integer not null default 0,
  valid_rows integer not null default 0,
  invalid_rows integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.csv_import_rows (
  id uuid primary key default gen_random_uuid(),
  csv_import_id uuid not null references public.csv_imports(id) on delete cascade,
  row_number integer not null,
  raw_data_json jsonb not null default '{}',
  status text not null,
  error_message text,
  created_listing_id uuid references public.part_listings(id)
);

create index on public.part_listings using gin (to_tsvector('english', coalesce(title,'') || ' ' || coalesce(part_number,'') || ' ' || coalesce(description,'')));
create index on public.rfqs (aog, status, created_at desc);
create index on public.rfq_routes (seller_company_id, status);
create index on public.orders (buyer_user_id, seller_company_id, order_status);
create index on public.documents (company_id, status);
create index on public.search_logs (created_at desc, result_count);

create trigger companies_touch_updated_at before update on public.companies for each row execute function public.touch_updated_at();
create trigger profiles_touch_updated_at before update on public.profiles for each row execute function public.touch_updated_at();
create trigger listings_touch_updated_at before update on public.part_listings for each row execute function public.touch_updated_at();
create trigger rfqs_touch_updated_at before update on public.rfqs for each row execute function public.touch_updated_at();
create trigger orders_touch_updated_at before update on public.orders for each row execute function public.touch_updated_at();
create trigger threads_touch_updated_at before update on public.message_threads for each row execute function public.touch_updated_at();

create or replace function public.current_profile_id()
returns uuid stable language sql security definer set search_path = public as $$
  select id from public.profiles where auth_user_id = auth.uid() limit 1
$$;

create or replace function public.current_role()
returns text stable language sql security definer set search_path = public as $$
  select role from public.profiles where auth_user_id = auth.uid() limit 1
$$;

create or replace function public.current_company_id()
returns uuid stable language sql security definer set search_path = public as $$
  select company_id from public.profiles where auth_user_id = auth.uid() limit 1
$$;

create or replace function public.is_admin()
returns boolean stable language sql security definer set search_path = public as $$
  select coalesce(public.current_role() = 'admin', false)
$$;

create or replace function public.is_seller_for(company uuid)
returns boolean stable language sql security definer set search_path = public as $$
  select coalesce(public.current_role() = 'seller' and public.current_company_id() = company, false)
$$;

alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.seller_verifications enable row level security;
alter table public.aircraft_makes enable row level security;
alter table public.aircraft_models enable row level security;
alter table public.part_categories enable row level security;
alter table public.part_listings enable row level security;
alter table public.part_compatibilities enable row level security;
alter table public.listing_images enable row level security;
alter table public.documents enable row level security;
alter table public.rfqs enable row level security;
alter table public.rfq_routes enable row level security;
alter table public.rfq_responses enable row level security;
alter table public.orders enable row level security;
alter table public.shipments enable row level security;
alter table public.message_threads enable row level security;
alter table public.messages enable row level security;
alter table public.saved_listings enable row level security;
alter table public.saved_searches enable row level security;
alter table public.search_logs enable row level security;
alter table public.reviews enable row level security;
alter table public.admin_action_logs enable row level security;
alter table public.notification_logs enable row level security;
alter table public.csv_imports enable row level security;
alter table public.csv_import_rows enable row level security;

create policy "public can read live listings" on public.part_listings for select using (status = 'live' or public.is_admin() or public.is_seller_for(seller_company_id));
create policy "sellers manage own listings" on public.part_listings for all using (public.is_admin() or public.is_seller_for(seller_company_id)) with check (public.is_admin() or public.is_seller_for(seller_company_id));
create policy "public can read listing metadata" on public.listing_images for select using (exists (select 1 from public.part_listings l where l.id = listing_id and l.status = 'live'));
create policy "public can read taxonomy" on public.aircraft_makes for select using (true);
create policy "public can read aircraft models" on public.aircraft_models for select using (true);
create policy "public can read categories" on public.part_categories for select using (true);
create policy "public can read seller companies" on public.companies for select using (type = 'seller' or public.is_admin() or id = public.current_company_id());
create policy "users read own profile" on public.profiles for select using (public.is_admin() or id = public.current_profile_id());
create policy "users update own profile" on public.profiles for update using (id = public.current_profile_id()) with check (id = public.current_profile_id());

create policy "buyers see own rfqs" on public.rfqs for select using (public.is_admin() or buyer_user_id = public.current_profile_id() or exists (select 1 from public.rfq_routes r where r.rfq_id = rfqs.id and r.seller_company_id = public.current_company_id()));
create policy "buyers create rfqs" on public.rfqs for insert with check (public.current_role() in ('buyer','admin') or buyer_user_id is null);
create policy "admins update rfqs" on public.rfqs for update using (public.is_admin()) with check (public.is_admin());

create policy "admins route rfqs" on public.rfq_routes for all using (public.is_admin() or seller_company_id = public.current_company_id()) with check (public.is_admin());
create policy "seller responds to routed rfqs" on public.rfq_responses for all using (public.is_admin() or public.is_seller_for(seller_company_id) or exists (select 1 from public.rfqs q where q.id = rfq_id and q.buyer_user_id = public.current_profile_id())) with check (public.is_admin() or public.is_seller_for(seller_company_id));

create policy "order participants read orders" on public.orders for select using (public.is_admin() or buyer_user_id = public.current_profile_id() or public.is_seller_for(seller_company_id));
create policy "buyers create accepted quote orders" on public.orders for insert with check (public.is_admin() or buyer_user_id = public.current_profile_id());
create policy "admins update orders" on public.orders for update using (public.is_admin() or public.is_seller_for(seller_company_id)) with check (public.is_admin() or public.is_seller_for(seller_company_id));
create policy "order participants read shipments" on public.shipments for select using (public.is_admin() or exists (select 1 from public.orders o where o.id = order_id and (o.buyer_user_id = public.current_profile_id() or o.seller_company_id = public.current_company_id())));

create policy "documents private to participants" on public.documents for select using (
  public.is_admin()
  or owner_user_id = public.current_profile_id()
  or company_id = public.current_company_id()
  or exists (select 1 from public.orders o where o.id = order_id and (o.buyer_user_id = public.current_profile_id() or o.seller_company_id = public.current_company_id()))
  or exists (select 1 from public.rfqs q where q.id = rfq_id and q.buyer_user_id = public.current_profile_id())
);
create policy "participants upload documents" on public.documents for insert with check (public.is_admin() or owner_user_id = public.current_profile_id() or company_id = public.current_company_id());
create policy "admins review documents" on public.documents for update using (public.is_admin()) with check (public.is_admin());

create policy "thread participants read" on public.message_threads for select using (public.is_admin() or buyer_user_id = public.current_profile_id() or seller_company_id = public.current_company_id());
create policy "thread participants write" on public.message_threads for insert with check (public.is_admin() or buyer_user_id = public.current_profile_id() or seller_company_id = public.current_company_id());
create policy "message participants read" on public.messages for select using (public.is_admin() or exists (select 1 from public.message_threads t where t.id = thread_id and (t.buyer_user_id = public.current_profile_id() or t.seller_company_id = public.current_company_id())));
create policy "message participants send" on public.messages for insert with check (sender_user_id = public.current_profile_id() or public.is_admin());

create policy "users manage saved listings" on public.saved_listings for all using (user_id = public.current_profile_id()) with check (user_id = public.current_profile_id());
create policy "users manage saved searches" on public.saved_searches for all using (user_id = public.current_profile_id()) with check (user_id = public.current_profile_id());
create policy "search logs insertable" on public.search_logs for insert with check (user_id is null or user_id = public.current_profile_id());
create policy "admins read search logs" on public.search_logs for select using (public.is_admin() or user_id = public.current_profile_id());
create policy "reviews visible to participants" on public.reviews for select using (public.is_admin() or buyer_user_id = public.current_profile_id() or seller_company_id = public.current_company_id());
create policy "admin logs admin only" on public.admin_action_logs for all using (public.is_admin()) with check (public.is_admin());
create policy "notifications visible to owner admin" on public.notification_logs for select using (public.is_admin() or user_id = public.current_profile_id());
create policy "admins write notifications" on public.notification_logs for insert with check (public.is_admin() or user_id = public.current_profile_id());
create policy "seller import ownership" on public.csv_imports for all using (public.is_admin() or seller_company_id = public.current_company_id()) with check (public.is_admin() or seller_company_id = public.current_company_id());
create policy "seller import rows ownership" on public.csv_import_rows for all using (public.is_admin() or exists (select 1 from public.csv_imports i where i.id = csv_import_id and i.seller_company_id = public.current_company_id())) with check (public.is_admin() or exists (select 1 from public.csv_imports i where i.id = csv_import_id and i.seller_company_id = public.current_company_id()));
