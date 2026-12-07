-- School Wall: add mid-tier private schools (2026-12-07). Run in the Supabase SQL editor after 001-006.
-- Phu (2026-12-04/07): keep the 50 government schools AND add mid-tier Thai-program private schools.
-- Adds: school type (government/private), fee numbers, admission dates, programs with a source.
-- New numbers go in as status 'entered' (hidden). Run 008 after Phu approves them.
begin;

-- 1) What kind of school
alter table schools add column if not exists sector text not null default 'government'
  check (sector in ('government','private'));
alter table schools add column if not exists gender text check (gender in ('boys','girls','mixed'));
alter table schools add column if not exists affiliation text;   -- Catholic / Christian / null
alter table schools add column if not exists website text;

-- Rajini (ราชินี) was seeded as a government school but is a private school (สช.)
update schools set sector = 'private', area_office = null, affiliation = 'royal patronage' where name_th = 'ราชินี';

-- 2) Fee numbers (baht per year, tuition only; one-off entry costs kept separate)
insert into metrics(key,label_th,label_en,unit) values
 ('fee_m1_regular','ค่าเรียนต่อปี ม.1 หลักสูตรปกติ (ถูกที่สุด)','M.1 yearly fee, regular (cheapest track)','baht/year'),
 ('fee_m1_ep','ค่าเรียนต่อปี ม.1 English Program','M.1 yearly fee, English Program','baht/year'),
 ('fee_m4_regular','ค่าเรียนต่อปี ม.4 หลักสูตรปกติ (ถูกที่สุด)','M.4 yearly fee, regular (cheapest track)','baht/year'),
 ('fee_m4_ep','ค่าเรียนต่อปี ม.4 English Program','M.4 yearly fee, English Program','baht/year'),
 ('entry_m1_regular','ค่าแรกเข้า ม.1 หลักสูตรปกติ','M.1 one-off entry costs, regular','baht'),
 ('entry_m4_regular','ค่าแรกเข้า ม.4 หลักสูตรปกติ','M.4 one-off entry costs, regular','baht')
on conflict (key) do nothing;

-- 3) Admission dates (each school runs its own entrance exam)
create table if not exists admission_dates (
  id            bigint generated always as identity primary key,
  school_id     bigint not null references schools(id),
  academic_year int not null,                 -- year the child starts, e.g. 2570
  levels        text not null,                -- 'M1,M4' or 'K1-M6'
  apply_open    date, apply_close date, exam_date date, result_date date, enrol_date date,
  source_id     bigint not null references sources(id),
  status        fact_status not null default 'entered',
  note          text,
  created_at    timestamptz default now()
);
alter table admission_dates enable row level security;
drop policy if exists "public read published dates" on admission_dates;
create policy "public read published dates" on admission_dates for select using (status='published');
grant select on admission_dates to anon, authenticated, service_role;
create or replace view site_admission_dates as
  select id, school_id, academic_year, levels, apply_open, apply_close, exam_date, result_date, enrol_date, source_id, note
  from admission_dates where status = 'published';

-- programs get a source too
alter table programs add column if not exists source_id bigint references sources(id);

grant select on site_admission_dates to anon, authenticated, service_role;
grant select on schools, programs, metrics to anon, authenticated, service_role;

-- 4) Sources: each school's own published admission sheet (level B). Copies saved in
--    /mnt/project-files/school-data/private-v1/ ; fingerprints are of those saved copies.
insert into sources(code,title,url,publisher,level,retrieved_at,snapshot_path,snapshot_sha256) values
 ('P1','อัสสัมชัญธนบุรี: ระเบียบการรับสมัคร ม.1 ปีการศึกษา 2570','https://www.act.ac.th/program/docs/2570/M1-2570_2.pdf','โรงเรียนอัสสัมชัญธนบุรี','B_school_published','2026-12-07','school-data/private-v1/act-m1-2570.pdf','44853063fc7f07e07e63a04d9969f77f5f84123eda4f58f9bd9940eb48e578b3'),
 ('P2','อัสสัมชัญธนบุรี: ระเบียบการรับสมัคร ม.4 ปีการศึกษา 2570','https://www.act.ac.th/program/docs/2570/M4-2570_2.pdf','โรงเรียนอัสสัมชัญธนบุรี','B_school_published','2026-12-07','school-data/private-v1/act-m4-2570.pdf','51c006ef2ce56a5f1910c7549059aea1eefe00fb57cf100305cc1cfdb3a29fe4'),
 ('P3','ไทยคริสเตียน: Information for Admissions (Academic Year 2027)','https://thaichristian.ac.th/tuition-fees-promotions.html','โรงเรียนไทยคริสเตียน','B_school_published','2026-12-07','school-data/private-v1/keep-tcs-2570-p2.jpg','01db5128d63773d9710be046c70cb80726f76a39d8112e0d6619df90e404b1c4'),
 ('P4','ราชินีบน: กำหนดการรับสมัครนักเรียนใหม่ ปีการศึกษา 2570','http://wallet.rajinibon.ac.th/mas.sturegis/view/home/','โรงเรียนราชินีบน','B_school_published','2026-12-07','school-data/private-v1/keep-rajinibon-dates-2570.jpg','d78bab62a4e778ccec822d78844e286036b0b37bd325d20b484d00ef6e5c6edf')
on conflict (code) do nothing;

-- 5) The private schools (shortlist v1, Amnuay Silpa and Kularb Wittaya dropped)
insert into schools(name_th,name_en,district,sector,affiliation) select 'ราชินีบน','Rajinibon','Dusit','private','Catholic' where not exists (select 1 from schools where name_th='ราชินีบน');
insert into schools(name_th,name_en,district,sector,affiliation) select 'เซนต์ฟรังซีสซาเวียร์คอนแวนต์','St. Francis Xavier Convent','Dusit','private','Catholic' where not exists (select 1 from schools where name_th='เซนต์ฟรังซีสซาเวียร์คอนแวนต์');
insert into schools(name_th,name_en,district,sector,affiliation) select 'อัสสัมชัญศึกษา','Assumption Suksa','Bang Rak','private','Catholic' where not exists (select 1 from schools where name_th='อัสสัมชัญศึกษา');
insert into schools(name_th,name_en,district,sector,affiliation) select 'อัสสัมชัญธนบุรี','Assumption College Thonburi','Bang Khae','private','Catholic' where not exists (select 1 from schools where name_th='อัสสัมชัญธนบุรี');
insert into schools(name_th,name_en,district,sector,affiliation) select 'เซนต์ดอมินิก','Saint Dominic','Ratchathewi','private','Catholic' where not exists (select 1 from schools where name_th='เซนต์ดอมินิก');
insert into schools(name_th,name_en,district,sector,affiliation) select 'ลาซาล','La Salle','Bang Na','private','Catholic' where not exists (select 1 from schools where name_th='ลาซาล');
insert into schools(name_th,name_en,district,sector,affiliation) select 'เซนต์หลุยส์ศึกษา','Saint Louis Suksa','Sathon','private','Catholic' where not exists (select 1 from schools where name_th='เซนต์หลุยส์ศึกษา');
insert into schools(name_th,name_en,district,sector,affiliation) select 'พระแม่มารีสาทร','Phra Mae Mary Sathon','Sathon','private','Catholic' where not exists (select 1 from schools where name_th='พระแม่มารีสาทร');
insert into schools(name_th,name_en,district,sector,affiliation) select 'พระหฤทัยคอนแวนต์','Sacred Heart Convent','Khlong Toei','private','Catholic' where not exists (select 1 from schools where name_th='พระหฤทัยคอนแวนต์');
insert into schools(name_th,name_en,district,sector,affiliation) select 'ซางตาครู้สคอนแวนท์','Santa Cruz Convent','Thon Buri','private','Catholic' where not exists (select 1 from schools where name_th='ซางตาครู้สคอนแวนท์');
insert into schools(name_th,name_en,district,sector,affiliation) select 'พระหฤทัยดอนเมือง','Phra Harutai Don Mueang','Don Mueang','private','Catholic' where not exists (select 1 from schools where name_th='พระหฤทัยดอนเมือง');
insert into schools(name_th,name_en,district,sector,affiliation) select 'เซนต์ปีเตอร์ ธนบุรี','Saint Peter Thonburi','Phasi Charoen','private','Catholic' where not exists (select 1 from schools where name_th='เซนต์ปีเตอร์ ธนบุรี');
insert into schools(name_th,name_en,district,sector,affiliation) select 'แม่พระฟาติมา','Mae Phra Fatima','Din Daeng','private','Catholic' where not exists (select 1 from schools where name_th='แม่พระฟาติมา');
insert into schools(name_th,name_en,district,sector,affiliation) select 'มาเรียลัย','Marialai','Lat Krabang','private','Catholic' where not exists (select 1 from schools where name_th='มาเรียลัย');
insert into schools(name_th,name_en,district,sector,affiliation) select 'พระมารดานิจจานุเคราะห์','Pramanda Nijjanukroh','Bang Kapi','private','Catholic' where not exists (select 1 from schools where name_th='พระมารดานิจจานุเคราะห์');
insert into schools(name_th,name_en,district,sector,affiliation) select 'เซนต์เทเรซา','Saint Theresa','Nong Chok','private','Catholic' where not exists (select 1 from schools where name_th='เซนต์เทเรซา');
insert into schools(name_th,name_en,district,sector,affiliation) select 'พระแม่มารีสาธุประดิษฐ์','Phra Mae Mary Sathupradit','Yan Nawa','private','Catholic' where not exists (select 1 from schools where name_th='พระแม่มารีสาธุประดิษฐ์');
insert into schools(name_th,name_en,district,sector,affiliation) select 'พระมหาไถ่ศึกษา','Phra Mahathai Suksa','Pathum Wan','private','Catholic' where not exists (select 1 from schools where name_th='พระมหาไถ่ศึกษา');
insert into schools(name_th,name_en,district,sector,affiliation) select 'แสงอรุณ','Saeng Arun','Thon Buri','private','Christian' where not exists (select 1 from schools where name_th='แสงอรุณ');
insert into schools(name_th,name_en,district,sector,affiliation) select 'ไทยคริสเตียน','Thai Christian School','Watthana','private','Christian' where not exists (select 1 from schools where name_th='ไทยคริสเตียน');
insert into schools(name_th,name_en,district,sector,affiliation) select 'แอ๊ดเวนตีสเอกมัย','Adventist Ekamai','Watthana','private','Christian' where not exists (select 1 from schools where name_th='แอ๊ดเวนตีสเอกมัย');
insert into schools(name_th,name_en,district,sector,affiliation) select 'เพ็ญสมิทธ์','Pensmith','Bang Kapi','private',null where not exists (select 1 from schools where name_th='เพ็ญสมิทธ์');
insert into schools(name_th,name_en,district,sector,affiliation) select 'สีตบุตรบำรุง','Sitabutr Bamrung','Pathum Wan','private',null where not exists (select 1 from schools where name_th='สีตบุตรบำรุง');
insert into schools(name_th,name_en,district,sector,affiliation) select 'สารสาสน์เอกตรา','Sarasas Ektra','Yan Nawa','private',null where not exists (select 1 from schools where name_th='สารสาสน์เอกตรา');
insert into schools(name_th,name_en,district,sector,affiliation) select 'สารสาสน์พิทยา','Sarasas Pittaya','Yan Nawa','private',null where not exists (select 1 from schools where name_th='สารสาสน์พิทยา');
insert into schools(name_th,name_en,district,sector,affiliation) select 'บางกอกทวิวิทย์','Bangkok Bilingual School','Huai Khwang','private',null where not exists (select 1 from schools where name_th='บางกอกทวิวิทย์');
insert into schools(name_th,name_en,district,sector,affiliation) select 'สาธิตกรุงเทพธนบุรี','Satit Bangkokthonburi','Thawi Watthana','private',null where not exists (select 1 from schools where name_th='สาธิตกรุงเทพธนบุรี');
insert into schools(name_th,name_en,district,sector,affiliation) select 'ศิริวัฒน์วิทยา','Siriwat Wittaya','Sai Mai','private',null where not exists (select 1 from schools where name_th='ศิริวัฒน์วิทยา');
update schools set website = v.w from (values
 ('อัสสัมชัญธนบุรี','https://www.act.ac.th'),('ไทยคริสเตียน','https://thaichristian.ac.th'),
 ('ราชินีบน','https://www.rajinibon.ac.th'),('เซนต์ดอมินิก','https://www.sd.ac.th'),
 ('ซางตาครู้สคอนแวนท์','https://scc.ac.th'),('เซนต์ฟรังซีสซาเวียร์คอนแวนต์','https://www.sf.ac.th'),
 ('บางกอกทวิวิทย์','https://bbs.ac.th'),('สารสาสน์เอกตรา','https://www.ektra.ac.th')) v(n,w)
where schools.name_th = v.n;
-- St Dominic's 2570 rules: ม.1-ม.4 intake is for boys
update schools set gender = 'boys' where name_th = 'เซนต์ดอมินิก';

-- 6) Fee numbers found so far (hidden until 008)
select set_config('app.change_reason','Private schools pass 1, entered by Claude 2026-12-07', true);
insert into facts(school_id,metric_key,academic_year,value_num,source_id,entered_via,locator,note)
select s.id, v.k, 2570, v.n, src.id, 'private-v1', v.loc, v.note
from (values
 ('อัสสัมชัญธนบุรี','fee_m1_regular',63913,'P1','page 3 fee table, IEP row','38,432 term 1 + 25,481 term 2. Cheapest of 5 regular tracks (up to 86,913).'),
 ('อัสสัมชัญธนบุรี','fee_m1_ep',165000,'P1','page 3 fee table, G-SEP row','Paid for the whole year.'),
 ('อัสสัมชัญธนบุรี','entry_m1_regular',75433,'P1','page 3 fee table, IEP row','50,000 education support + 25,433 new-student costs (uniforms, books, lifetime PTA).'),
 ('อัสสัมชัญธนบุรี','fee_m4_regular',70133,'P2','page 3 fee table, sci-math row','42,317 term 1 + 27,816 term 2. Cheapest regular track (up to 106,133).'),
 ('อัสสัมชัญธนบุรี','fee_m4_ep',160000,'P2','page 3 fee table, EP rows','Paid for the whole year.'),
 ('อัสสัมชัญธนบุรี','entry_m4_regular',74625,'P2','page 3 fee table, sci-math row','50,000 donation + 24,625 new-student costs.'),
 ('ไทยคริสเตียน','fee_m1_regular',137700,'P3','fee table, Grade 7','75,700 + 62,000. Includes lunch and snacks.'),
 ('ไทยคริสเตียน','fee_m4_regular',133200,'P3','fee table, Grade 10','71,200 + 62,000. Excludes textbooks.'),
 ('ไทยคริสเตียน','entry_m1_regular',90000,'P3','fee table header','Admission fee, non-refundable. Summer camp extra.'),
 ('ไทยคริสเตียน','entry_m4_regular',90000,'P3','fee table header','Admission fee, non-refundable. Summer camp extra.')
) v(school,k,n,code,loc,note)
join schools s on s.name_th = v.school
join sources src on src.code = v.code
where not exists (select 1 from facts f where f.school_id=s.id and f.metric_key=v.k and f.academic_year=2570 and f.source_id=src.id);

-- 7) Admission dates found so far (hidden until 008)
insert into admission_dates(school_id,academic_year,levels,apply_open,apply_close,exam_date,result_date,enrol_date,source_id,note)
select s.id, 2570, v.lv, v.o::date, v.c::date, v.e::date, v.r::date, v.m::date, src.id, v.note
from (values
 ('อัสสัมชัญธนบุรี','M1,M4','2026-11-07','2027-01-10','2027-01-23','2027-01-29','2027-02-12','P1','สมัครออนไลน์ ค่าสมัคร 1,000 บาท'),
 ('ราชินีบน','K1-M6','2026-12-03','2026-12-30','2027-01-09','2027-01-13','2027-01-18','P4','รอบที่ 1 · ป.2-ม.6 สอบ 5 วิชา')
) v(school,lv,o,c,e,r,m,code,note)
join schools s on s.name_th = v.school
join sources src on src.code = v.code
where not exists (select 1 from admission_dates a where a.school_id=s.id and a.academic_year=2570 and a.source_id=src.id);

-- 8) Programs (descriptive, from the school's own page)
insert into programs(school_id,level,kind,name_th,source_id)
select s.id, v.lv, v.kind, v.nm, src.id
from (values
 ('อัสสัมชัญธนบุรี','M1','EP','English Program (G-SEP)','P1'),
 ('อัสสัมชัญธนบุรี','M1','regular','STEM-CEL','P1'),('อัสสัมชัญธนบุรี','M1','regular','CEL','P1'),
 ('อัสสัมชัญธนบุรี','M1','regular','IEP','P1'),('อัสสัมชัญธนบุรี','M1','other','Chinese Plus','P1'),
 ('อัสสัมชัญธนบุรี','M1','other','Music Gifted','P1'),
 ('อัสสัมชัญธนบุรี','M4','EP','English Program (Innovative Science)','P2'),('อัสสัมชัญธนบุรี','M4','EP','English Program (Business Communication)','P2'),
 ('อัสสัมชัญธนบุรี','M4','sci-math','ห้องเรียนพิเศษวิทยาศาสตร์','P2'),('อัสสัมชัญธนบุรี','M4','sci-math','วิทยาศาสตร์-คณิตศาสตร์','P2'),
 ('อัสสัมชัญธนบุรี','M4','regular','Digital Science','P2'),('อัสสัมชัญธนบุรี','M4','regular','คณิตศาสตร์-ภาษาอังกฤษ','P2'),
 ('อัสสัมชัญธนบุรี','M4','regular','Digital Art','P2'),('อัสสัมชัญธนบุรี','M4','regular','ดนตรีการแสดงและอุตสาหกรรมบันเทิง','P2'),
 ('อัสสัมชัญธนบุรี','M4','regular','การจัดการธุรกิจ','P2'),('อัสสัมชัญธนบุรี','M4','regular','ภาษาอังกฤษ-ภาษาจีน','P2'),
 ('อัสสัมชัญธนบุรี','M4','regular','วิทยาศาสตร์การกีฬา','P2')
) v(school,lv,kind,nm,code)
join schools s on s.name_th = v.school
join sources src on src.code = v.code
on conflict (school_id, level, kind, name_th) do nothing;

commit;
select count(*) filter (where sector='private') as private_schools, count(*) filter (where sector='government') as government_schools from schools;
