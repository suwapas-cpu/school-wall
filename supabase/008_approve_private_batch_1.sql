-- Private schools batch 1 approval. Run AFTER 007, once Phu has looked at the numbers.
-- Claude matched every number to the school's own saved admission sheet (see private-v1/README.md).
begin;
select set_config('app.change_reason','Private batch 1: matched to saved school sheet by Claude, approved by Phu', true);
update facts f set status = 'published', checked_at = now()
from sources src
where f.source_id = src.id and src.code in ('P1','P2','P3') and f.entered_via = 'private-v1' and f.status = 'entered';
update admission_dates a set status = 'published'
from sources src
where a.source_id = src.id and src.code in ('P1','P4') and a.status = 'entered';
commit;
select (select count(*) from facts where entered_via='private-v1' and status='published') as fees_live,
       (select count(*) from admission_dates where status='published') as dates_live;
