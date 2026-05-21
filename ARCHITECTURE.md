# Architecture

## System Diagram

```mermaid
graph TD
    Client[User Browser] -->|POST /api/audit| API_Audit[Next.js API: Audit]
    
    subgraph Core Engine
        API_Audit --> RateLimit[Upstash Redis Rate Limiter]
        API_Audit --> Validator[Zod Validation]
        API_Audit --> Engine[Audit Engine: O(T x P)]
    end
    
    Engine --> DB[(Supabase Postgres)]
    
    API_Audit -.->|Async Trigger| API_Summary[Next.js API: Summary]
    API_Summary --> Anthropic[Anthropic Claude API]
    API_Summary --> DB
    
    Client -->|Redirect| ResultsPage[SSR Results Page]
    ResultsPage --> DB_Read[Read Audit Data]
    ResultsPage --> OG[Edge: /api/og dynamic image]
    
    Client -->|POST /api/leads| API_Leads[Next.js API: Leads]
    API_Leads --> DB_Leads[(Supabase: Leads Table)]
    API_Leads --> Resend[Resend Email API]
```

## Data Flow

1. **Input**: A cold user lands on the page and fills out the React form. The state is persisted in `localStorage`.
2. **Audit Request**: The client sends a `POST` to `/api/audit` containing tool choices and team context. No PII is sent.
3. **Processing**: 
   - Rate limiting and honeypot checks are applied.
   - Zod validates the schema.
   - The pure, synchronous TypeScript audit engine (`runAudit`) evaluates the inputs against the static pricing data.
4. **Storage**: The result is saved to the Supabase `audits` table with a unique `nanoid` slug.
5. **AI Summary**: An async call to Anthropic Haiku is triggered to generate a personalized summary paragraph. This updates the DB record when finished.
6. **Results**: The user is redirected to `/results/[slug]`, which is SSR-rendered for SEO and Open Graph preview cards.
7. **Lead Capture**: If the user provides an email, it is POSTed to `/api/leads`, stored in the protected `leads` table, and a transactional email is sent via Resend.

## Stack Justification

- **Next.js 14 (App Router)**: Ideal for a viral marketing tool. We need SEO optimization, dynamic OG images, and serverless API routes all in one codebase.
- **TypeScript**: The audit engine requires strict types to ensure pricing numbers and plans match up. JS would lead to silent math errors.
- **Tailwind + shadcn/ui**: Allowed me to build a premium, custom "WOW" aesthetic quickly without fighting a rigid component library.
- **Supabase**: Real Postgres with Row-Level Security. We need relational integrity between an audit and a lead, and RLS protects the emails.
- **Upstash Redis**: The simplest way to add distributed rate-limiting to Next.js serverless functions.

## 10k Audits/Day Scaling Plan

If this hit the front page of Hacker News and drove 10k audits a day:
1. **Database Connection Pooling**: Next.js serverless functions would exhaust Supabase connections. We would need to enable Supabase connection pooling (PgBouncer) or migrate to Cloudflare D1 for edge-native SQLite.
2. **Edge Caching**: The `/results/[slug]` SSR page would hammer the database. We would need to add `Cache-Control: s-maxage=3600` headers so Vercel's Edge Network caches the results pages heavily.
3. **Queueing the AI Summary**: Instead of triggering Anthropic synchronously during the API call (which could time out under load), we would push a message to an Upstash QStash queue to process summaries in the background with automatic retries.
