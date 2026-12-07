# School Wall

เว็บเทียบโรงเรียนรัฐและเอกชน กทม. สำหรับผู้ปกครองที่กำลังเลือกโรงเรียน ม.1 / ม.4
A Thai website for parents comparing Bangkok government and mid-tier private high schools. Built with Next.js, hosted on Vercel, data in Supabase.

## The one rule

The site shows **only numbers approved in the trusted data engine** (`facts.status = 'published'`).
It reads them through the `site_facts` view, which also hides numbers where two sources of the same level disagree.
Every number carries a source mark you can tap for proof:

| Mark | Meaning |
|---|---|
| Green tick | Official source, or 2+ sources agree |
| Blue badge | Sent and signed by the school, checked by us |
| Grey dot | One news source |

## Private schools

Private schools run their own entrance exams, so there is no official applicants-per-seat number. Their cards show the yearly fee (cheapest regular track, plus English Program), one-off entry costs, programs and admission dates, all from the school's own published sheet. Schools without a published fee show "ยังไม่เปิดเผย".

## Pages

- `/` compare tool (pick 2-3 schools) and school list with search
- `/schools/[id]` school page: university %, how hard to get in (M.1 / M.4), history, alerts
- `/compare?ids=1,2,3` result. Needs LINE login when LINE keys are set. 3 free, then credits when `PAYWALL_ENABLED=true`
- `/dates` admission calendar (fills in once OBEC announces)
- `/sources` where the data comes from, and how schools send data
- `/privacy` PDPA privacy policy
- `/account` credits, log out, delete account

## Setup

1. In Supabase SQL editor, run `supabase/004_website.sql` (after the data engine files 001-003), then `007_private_schools.sql`. Run `008_approve_private_batch_1.sql` once the private-school numbers are approved.
2. In Vercel, import this repo and add the variables from `.env.example`.
3. LINE Login: in LINE Developers, set the callback URL to `https://YOUR-DOMAIN/api/auth/line/callback`.

## Switches

| Variable | Effect |
|---|---|
| LINE keys empty | compare is open to everyone, no login |
| LINE keys set | parents log in with LINE before comparing |
| `PAYWALL_ENABLED=true` | after 3 free compares, parents need credits (10 for 49 THB) |
| `LINE_OA_URL` set | "Get alerts on LINE" buttons go live |

## Local preview

```
npm install
DEMO_DATA=1 npm run dev
```

`DEMO_DATA=1` shows the unchecked seed data with a warning banner. It is ignored on the live site.
To refresh it: `python3 scripts/make-demo-data.py path/to/002_seed_50_schools.sql`.
