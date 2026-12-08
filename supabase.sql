-- منصة الاستثمار الوقفي: جدول حفظ التقدم برمز المستخدم
-- الصقه كاملاً في Supabase: SQL Editor ثم Run

create table if not exists public.progress (
  code text primary key check (char_length(code) between 8 and 40),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- لا وصول مباشر للجدول: القراءة والكتابة فقط عبر الدالتين بالرمز
alter table public.progress enable row level security;
revoke all on public.progress from anon, authenticated;

create or replace function public.get_progress(p_code text)
returns jsonb language sql security definer set search_path = public as $$
  select data from public.progress where code = upper(regexp_replace(p_code, '[^A-Za-z0-9]', '', 'g'));
$$;

create or replace function public.save_progress(p_code text, p_data jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare c text := upper(regexp_replace(p_code, '[^A-Za-z0-9]', '', 'g'));
begin
  if char_length(c) < 8 then raise exception 'invalid code'; end if;
  if octet_length(p_data::text) > 1000000 then raise exception 'data too large'; end if;
  insert into public.progress(code, data, updated_at) values (c, p_data, now())
  on conflict (code) do update set data = excluded.data, updated_at = now();
end $$;

revoke all on function public.get_progress(text) from public;
revoke all on function public.save_progress(text, jsonb) from public;
grant execute on function public.get_progress(text) to anon;
grant execute on function public.save_progress(text, jsonb) to anon;
