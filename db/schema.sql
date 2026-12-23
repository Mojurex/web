-- Шалгалтын системийн өгөгдлийн сан. Дахин ажиллуулахад аюулгүй (idempotent).
-- Бүх хандалт Next.js серверээр дамжина. RLS асаалттай, policy-гүй тул
-- Supabase-ийн нийтийн (anon) API-аар эдгээр хүснэгтийг унших боломжгүй.

create table if not exists teachers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists exams (
  id uuid primary key default gen_random_uuid(),
  grade int not null,
  variant text not null check (variant in ('A', 'B')),
  title text not null,
  topic text not null,
  access_code text not null unique,
  is_open boolean not null default false,
  section_a_minutes int not null default 20,
  section_b_minutes int not null default 40,
  notes jsonb not null default '[]',
  units jsonb not null default '[]',
  created_at timestamptz not null default now()
);

-- type: mcq | open | task. payload нь сурагчид харагдах хэсэг,
-- answer_key ба rubric нь зөвхөн багшид.
create table if not exists questions (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references exams (id) on delete cascade,
  section text not null check (section in ('A', 'B')),
  position int not null,
  number text not null,
  type text not null check (type in ('mcq', 'open', 'task')),
  points numeric not null,
  prompt text not null,
  payload jsonb not null default '{}',
  answer_key jsonb not null default '{}',
  rubric jsonb not null default '[]'
);
create index if not exists questions_exam_idx on questions (exam_id, section, position);

-- section: A → B → done. token_hash нь сурагчийн браузерын cookie-ийн hash;
-- null бол багш дахин нэвтрэхийг зөвшөөрсөн гэсэн үг.
create table if not exists attempts (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references exams (id) on delete cascade,
  student_name text not null,
  student_code text not null,
  token_hash text,
  section text not null default 'A' check (section in ('A', 'B', 'done')),
  a_started_at timestamptz not null default now(),
  a_deadline timestamptz not null,
  a_submitted_at timestamptz,
  b_started_at timestamptz,
  b_deadline timestamptz,
  b_submitted_at timestamptz,
  note text not null default '',
  created_at timestamptz not null default now(),
  unique (exam_id, student_code)
);

-- item_scores: рубрикийн мөр бүрийн оноо (null = шалгаагүй). mcq-д нэг мөр.
create table if not exists answers (
  attempt_id uuid not null references attempts (id) on delete cascade,
  question_id uuid not null references questions (id) on delete cascade,
  response jsonb not null default '{}',
  item_scores jsonb,
  comment text not null default '',
  updated_at timestamptz not null default now(),
  primary key (attempt_id, question_id)
);

-- Focus mode: таб/цонх солих зөрчил. focus_limit = 0 бол зөвхөн бүртгэнэ.
alter table exams add column if not exists focus_limit int not null default 3;
alter table attempts add column if not exists focus_count int not null default 0;
alter table attempts add column if not exists focus_log jsonb not null default '[]';
alter table attempts add column if not exists ended_by_focus boolean not null default false;
-- Хөндлөнгийн шалгалтын дугаар (ХӨ-1, ХӨ-2 …). Хуучин шалгалтууд 1.
alter table exams add column if not exists term int not null default 1;
-- Шалгалт өгөх бүлгүүд (жишээ нь ["4-1"]). Хоосон бол тухайн ангийн бүх бүлэг.
alter table exams add column if not exists classes jsonb not null default '[]';
-- Хичээл: programming (Программчлал) эсвэл design (График дизайн).
alter table exams add column if not exists subject text not null default 'programming';
-- Сурагчийн анги, бүлэг (жишээ нь «6-2»). Хуучин оролдлогод хоосон.
alter table attempts add column if not exists class_name text not null default '';
-- 2-р багшийн бие даасан үнэлгээ (item_scores-тэй ижил бүтэцтэй). Албан ёсны оноо нь item_scores (1-р багш).
alter table answers add column if not exists item_scores_2 jsonb;

-- Supabase Table Editor дээр answers-ийг анги, сурагчийн нэрээр шүүхэд: оролдлогын
-- class_name, student_name-ийн хуулбар. Апп үүнийг уншдаггүй; trigger-үүд attempts-тэй ижил байлгана.
alter table answers add column if not exists class_name text not null default '';
alter table answers add column if not exists student_name text not null default '';

create or replace function public.answers_set_class() returns trigger
language plpgsql set search_path = '' as $$
begin
  select a.class_name, a.student_name into new.class_name, new.student_name
    from public.attempts a where a.id = new.attempt_id;
  new.class_name := coalesce(new.class_name, '');
  new.student_name := coalesce(new.student_name, '');
  return new;
end;
$$;
drop trigger if exists answers_set_class on answers;
create trigger answers_set_class before insert on answers
  for each row execute function public.answers_set_class();

create or replace function public.attempts_sync_class() returns trigger
language plpgsql set search_path = '' as $$
begin
  update public.answers set class_name = new.class_name, student_name = new.student_name where attempt_id = new.id;
  return null;
end;
$$;
drop trigger if exists attempts_sync_class on attempts;
create trigger attempts_sync_class after update of class_name, student_name on attempts
  for each row when (old.class_name is distinct from new.class_name or old.student_name is distinct from new.student_name)
  execute function public.attempts_sync_class();

revoke execute on function public.answers_set_class(), public.attempts_sync_class() from public;

-- Өмнөх хариултуудыг нөхөж бөглөнө (дахин ажиллуулахад зөвхөн зөрүүтэйг).
update answers x set class_name = a.class_name, student_name = a.student_name
  from attempts a where a.id = x.attempt_id and (x.class_name <> a.class_name or x.student_name <> a.student_name);
create index if not exists answers_class_idx on answers (class_name);
create index if not exists answers_student_idx on answers (student_name);

alter table teachers enable row level security;
alter table exams enable row level security;
alter table questions enable row level security;
alter table attempts enable row level security;
alter table answers enable row level security;

-- Supabase Table Editor-т унших зориулалттай: хариулт бүрийг асуулт, сурагч, оноотой нь.
-- Апп үүнийг ашигладаггүй. security_invoker: RLS хэрэглэгдэх тул anon/authenticated юу ч харахгүй.
-- Багш оноо өгөхөд хариулт оноонд таарсан зөв хариулт болж солигдоно (correctedResponse);
-- сурагчийн анх бичсэн хариулт энд хадгалагдана. null = солигдоогүй.
alter table answers add column if not exists original_response jsonb;

-- Хариултыг уншигдахуйц текст болгоно (answers_view-д).
create or replace function public.format_response(q_type text, payload jsonb, r jsonb) returns text
language sql immutable set search_path = '' as $$
  select case
    when r is null then null
    when q_type = 'mcq' then
      (r->>'choice') || coalesce('. ' || (
        select o->>1 from jsonb_array_elements(payload->'options') o where o->>0 = r->>'choice'
      ), '')
    else nullif(concat_ws(E'\n',
      r->>'text',
      (select string_agg(k || ': ' || v, '; ' order by k) from jsonb_each_text(r->'blanks') b(k, v)),
      (select string_agg(n->>'text', ' → ') from jsonb_array_elements(
        case when jsonb_typeof(r->'flowchart') = 'array' then r->'flowchart' else '[]' end) n),
      (select string_agg('== ' || k || E' ==\n' || v, E'\n' order by k) from jsonb_each_text(r->'files') f(k, v)),
      r->>'notes',
      r->'typing'->>'typed',
      case when r ? 'drawing' then '(зураг)' end
    ), '')
  end
$$;

drop view if exists answers_view;
create view answers_view with (security_invoker = true) as
select
  x.class_name                                            as "анги",
  x.student_name                                          as "сурагч",
  e.grade                                                 as "анги_түвшин",
  e.variant                                               as "хувилбар",
  e.term                                                  as "хөндлөнгийн",
  e.subject                                               as "хичээл",
  q.section                                               as "хэсэг",
  q.number                                                as "асуулт_№",
  q.prompt                                                as "асуулт",
  public.format_response(q.type, q.payload, x.response)  as "сурагчийн_хариулт",
  -- Багш оноо өгч зөв хариулт болгосон бол сурагчийн анх бичсэн нь.
  public.format_response(q.type, q.payload, x.original_response) as "анхны_хариулт",
  case q.type when 'mcq' then q.answer_key->>'answer' else q.answer_key->>'key' end as "зөв_хариулт",
  -- Багшийн оноогоор: түлхүүртэй таараагүй ч багш бүтэн/хагас оноо өгсөн бол зөв гэж тооцно.
  -- Оноо авсан л бол шууд: бүтэн бол «Зөв», хэсэгчлэн бол «Дутуу» (зарим мөр шалгагдаагүй ч).
  case
    when sc.score >= q.points then 'Зөв'
    when sc.score > 0 then 'Дутуу'
    when sc.items = 0 or sc.ungraded then 'Шалгаагүй'
    else 'Буруу'
  end                                                     as "үнэлгээ",
  sc.score                                                as "оноо",
  q.points                                                as "дээд_оноо",
  -- Багш оноо өгч хүлээн зөвшөөрсөн бусад хариулт (дараагийн сурагчид автоматаар тэр оноог авна).
  nullif(concat_ws('; ',
    (select string_agg(a->>'choice' || ' (' || (a->>'points') || ' оноо)', '; ')
       from jsonb_array_elements(coalesce(q.answer_key->'accepted', '[]')) a),
    (select string_agg(a->>'text' || ' (' || (a->>'points') || ' оноо)', '; ')
       from jsonb_array_elements(q.rubric) r, jsonb_array_elements(coalesce(r->'accepted', '[]')) a)
  ), '')                                                  as "хүлээн_зөвшөөрсөн",
  x.item_scores                                           as "шалгуурын_оноо",
  x.comment                                               as "тайлбар",
  x.updated_at                                            as "хадгалсан",
  x.attempt_id,
  x.question_id
from answers x
join questions q on q.id = x.question_id
join exams e on e.id = q.exam_id
cross join lateral (
  select count(*)::int items, coalesce(bool_or(v is null), false) ungraded, sum(v::numeric) score
  from jsonb_array_elements_text(case when jsonb_typeof(x.item_scores) = 'array' then x.item_scores else '[]' end) v
) sc;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on answers_view from anon, authenticated;
  end if;
end $$;
