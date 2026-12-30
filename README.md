# VendorLens: pitch prototype

Demo data only. It resets on every deploy and restart. Live demo: see the link in this repository's About section.

## What it shows
A business types in a vendor's name and gets a plain-English screening report from sanctions lists, the company registry and the news, with a PDF download. Every report is kept on a dashboard, a monthly check updates them, and the dashboard says what changed.

Hero flow: Screen a new vendor → Try a sample vendor: Orion Metals Trading FZE → Run screening (four checks tick by) → report with "Review needed" and a possible match → Not the same company (now "Clear") → Download PDF report → back on the dashboard, Run next monthly check → See what changed.

## Run locally
Requirements: Node >= 20.9

    npm install
    npm run dev            # http://localhost:3000

## Production

    npm run build && npm start   # binds 0.0.0.0:$PORT

## Health
GET /api/health -> {"status":"ok"}

## Environment variables
See .env.example. Names only; values live in Railway variables. None are required. `ANTHROPIC_API_KEY` is optional: with it, report summaries are written by AI (server side only, capped at 10 calls per visitor per hour and 100 per day); without it, a sample summary is shown.

## Demo flags
?simulate=slow  (4 s delay)   ?simulate=error  (500 from API)   ?simulate=seeded  (sample AI summary even with a key; sticky for the tab)

## How it's built
- `lib/sources/`: the three data sources (sanctions and watchlists, company registry, news) behind one interface each. The demo uses sample implementations that read `lib/demo-data.ts` (seed v1). Live sources plug in here without changing the screens.
- `lib/risk.ts`: the risk level comes from plain rules, never from the AI.
- `lib/summary.ts`: the 3-point summary, written by AI only from the findings, with a fixed sample fallback.
- `app/api/vendors/[id]/pdf`: the PDF report, built on the server with pdf-lib.
- `app/api/refresh`: the monthly check. Each vendor is checked again; only changed vendors get a new summary and a notification.
- `proxy.ts`: gives each visitor their own copy of the demo (cookie `demo_sid`) and answers unknown report ids with a 404.

## Scope
Included: instant screening and report, dashboard of stored reports with PDF download, monthly check with change notifications.
Not included: login and accounts, payments, live data sources, a real scheduler for the monthly check, email notifications, bulk upload, PDF branding.
Next steps: connect the live data sources once the architecture is agreed, then login, the scheduled monthly check and email alerts.

## Verification
Checked by hand in Chrome on 30 Dec 2026 (desktop 1440 px and mobile 375 px). No automated tests by design.
