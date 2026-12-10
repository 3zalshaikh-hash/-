-- منصة الاستثمار الوقفي: حفظ التقدم برمز يختاره المستخدم
-- الصقه كاملاً في Supabase: SQL Editor ثم Run

create table if not exists public.progress (
  code text primary key check (char_length(code) between 6 and 40),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- لا وصول مباشر للجدول: القراءة والكتابة فقط عبر الدوال بالرمز
alter table public.progress enable row level security;
revoke all on public.progress from anon, authenticated;

-- توحيد الرمز: بلا مسافات، ولا فرق بين الحروف الكبيرة والصغيرة
create or replace function public.norm_code(p_code text)
returns text language sql immutable as $$
  select lower(regexp_replace(coalesce(p_code, ''), '\s+', '', 'g'));
$$;

create or replace function public.get_progress(p_code text)
returns jsonb language sql security definer set search_path = public as $$
  select data from public.progress where code = public.norm_code(p_code);
$$;

-- إنشاء رمز جديد: يرجع false إذا كان الرمز مستخدماً، ولا يغيّر تقدم صاحبه
create or replace function public.create_progress(p_code text, p_data jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
declare c text := public.norm_code(p_code);
begin
  if char_length(c) < 6 or char_length(c) > 40 then raise exception 'invalid code'; end if;
  if octet_length(p_data::text) > 1000000 then raise exception 'data too large'; end if;
  insert into public.progress(code, data) values (c, p_data) on conflict (code) do nothing;
  return found;
end $$;

-- حفظ التقدم لرمز موجود
create or replace function public.save_progress(p_code text, p_data jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare c text := public.norm_code(p_code);
begin
  if char_length(c) < 6 or char_length(c) > 40 then raise exception 'invalid code'; end if;
  if octet_length(p_data::text) > 1000000 then raise exception 'data too large'; end if;
  insert into public.progress(code, data, updated_at) values (c, p_data, now())
  on conflict (code) do update set data = excluded.data, updated_at = now();
end $$;

revoke all on function public.get_progress(text) from public;
revoke all on function public.create_progress(text, jsonb) from public;
revoke all on function public.save_progress(text, jsonb) from public;
grant execute on function public.get_progress(text) to anon;
grant execute on function public.create_progress(text, jsonb) to anon;
grant execute on function public.save_progress(text, jsonb) to anon;
