# ASAMAY AI Agent — Founder MVP

Hindi-first AI task assistant. This branch is the website-first MVP.

## Current MVP
- Email signup/login through Supabase Auth.
- Task request in Hindi or English.
- OpenRouter generates a constrained JSON browser plan.
- User reviews the plan before running it.
- Playwright opens a public website and can click visible buttons/links, fill labelled fields, extract page text and capture screenshots.
- Task history is saved per authenticated user with Supabase Row Level Security.

## Run in GitHub Codespaces
1. Open this repository and select branch `mvp/founder-v1`.
2. Add Codespaces secrets: `OPENROUTER_API_KEY`, `SUPABASE_URL`, and `SUPABASE_ANON_KEY`.
3. In Supabase SQL Editor, run `supabase/schema.sql`.
4. In the Codespaces terminal run:
   ```bash
   npm install
   npx playwright install chromium
   npm run agent
   ```
5. Open the forwarded port **3001** and visit `/agent.html`. Keep the port private.

## Safety boundaries
This is a development prototype, not a production-ready autonomous agent. It does not handle OTPs, passwords, payments, purchases, deletion, or final application submission. Never paste API keys, passwords, OTPs, Aadhaar/PAN details, or private documents into task prompts. Review every plan before execution.

Before public launch, add DNS/IP-level SSRF protection, per-user rate limits and quotas, isolated browser sessions, audit logs, secure secret handling, data retention/deletion controls, monitoring, and abuse prevention. Review each model's commercial license and provider terms.
