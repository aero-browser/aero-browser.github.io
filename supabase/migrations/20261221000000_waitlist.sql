create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null check (
    char_length(email) between 3 and 254
    and email = lower(email)
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'
  ),
  operating_system text not null check (
    operating_system in ('macOS', 'Windows', 'Linux', 'Other')
  ),
  os_version text check (
    os_version is null
    or (operating_system = 'macOS' and char_length(os_version) <= 40)
  ),
  name text check (
    name is null or char_length(name) <= 100
  ),
  consent boolean not null check (consent is true),
  source text not null default 'website' check (source = 'website'),
  created_at timestamptz not null default now()
);

create unique index if not exists waitlist_email_unique
  on public.waitlist (email);

alter table public.waitlist enable row level security;

revoke all on table public.waitlist from public, anon, authenticated;
grant insert (email, operating_system, os_version, name, consent, source)
  on table public.waitlist to anon;

drop policy if exists waitlist_public_insert on public.waitlist;
create policy waitlist_public_insert
  on public.waitlist
  for insert
  to anon
  with check (
    consent is true
    and source = 'website'
  );
