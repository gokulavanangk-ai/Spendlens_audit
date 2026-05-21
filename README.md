# SpendLens: AI Spend Audit for Startups

SpendLens is a free, instant web tool that audits your startup's AI tool spend. It helps founders and engineering managers detect unused seats, optimize tiers, and discover cheaper alternatives for tools like Cursor, Claude, GitHub Copilot, and ChatGPT.

**Deployed URL:** [https://spendlens.credex.rocks](#) *(mock domain for assignment)*

## Quick Start

### Install
```bash
git clone <repo-url>
cd spendlens
npm install
```

### Run Locally
```bash
npm run dev
```

### Deploy
Push to any Vercel-connected GitHub repository, and it will deploy automatically. Set the environment variables found in `.env.example`.

## Decisions & Trade-offs

1. **Next.js App Router vs SPA:** Chose App Router to allow server-side rendering for the `results/[slug]` page. This was strictly necessary to generate dynamic Open Graph (OG) tags so the viral loop (sharing on Twitter/Slack) works perfectly.
2. **Hardcoded Pricing Data vs DB:** Kept pricing data in `src/data/pricing.ts` instead of Postgres. Pricing doesn't change every day, and hardcoding it makes the audit logic 100x faster, synchronous, and purely testable without mocking DB calls.
3. **Supabase for DB:** Used Supabase Postgres for storing audits and leads. The generous free tier handles the MVP volume easily, and Row-Level Security (RLS) ensures that the `leads` table containing emails remains inaccessible to the public internet, even if they guess an API endpoint.
4. **Rate Limiting with Upstash Redis:** Implemented strict rate limits (10 audits/hr, 3 leads/hr per IP) at the Edge to protect the Anthropic API key and the Resend email tier from abuse and bots.
5. **Anthropic API vs OpenAI:** Chose Anthropic's Claude 3 Haiku for the personalized summary. It's incredibly fast, cheap, and strictly follows the instructions to maintain a professional, finance-savvy tone. A fallback template is implemented in case the API fails or is rate-limited.
