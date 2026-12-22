alter table public.waitlist
  add column if not exists message text;

alter table public.waitlist
  drop constraint if exists waitlist_operating_system_check;

alter table public.waitlist
  add constraint waitlist_operating_system_check
  check (operating_system in ('macOS', 'Windows', 'Linux', 'iOS', 'Android', 'Other'));

alter table public.waitlist
  drop constraint if exists waitlist_message_check;

alter table public.waitlist
  add constraint waitlist_message_check
  check (message is null or char_length(message) <= 1000);

create unique index if not exists waitlist_email_unique_normalized
  on public.waitlist (lower(email));

alter table public.waitlist enable row level security;

revoke all on table public.waitlist from public, anon, authenticated;
grant insert (email, operating_system, message, consent)
  on table public.waitlist to anon;

drop policy if exists waitlist_public_insert on public.waitlist;
create policy waitlist_public_insert
  on public.waitlist
  for insert
  to anon
  with check (
    email <> ''
    and email = lower(email)
    and operating_system in ('macOS', 'Windows', 'Linux', 'iOS', 'Android', 'Other')
    and consent is true
    and source = 'website'
  );
