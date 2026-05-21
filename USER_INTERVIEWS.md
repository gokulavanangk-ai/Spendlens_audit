# User Interviews

## Interview 1
**Name:** M.T. (Prefers anonymity)
**Role:** Co-founder & CTO
**Company Stage:** Seed (12 employees)

**Direct Quotes:**
- "We just buy whatever the engineers ask for. If someone wants Cursor, I expense it. If they want ChatGPT Plus, I expense it."
- "I actually have no idea how many Copilot seats we are still paying for from last year before we switched to Cursor."
- "I wouldn't use a tool that requires me to connect my AWS billing account or bank via Plaid. I don't trust random apps with that."

**Most Surprising Thing:**
He didn't realize they were double-paying for GitHub Copilot and Cursor for the same engineers. The switching friction wasn't the issue; it was just forgotten subscriptions.

**What it changed about my design:**
I completely dropped the idea of "auto-syncing" with billing providers. The manual input form (Step 1 & 2) was born from his quote about not trusting random apps with billing data. The form takes 2 minutes, which is faster than setting up an IAM role anyway.

---

## Interview 2
**Name:** Sarah Jenkins
**Role:** VP of Engineering
**Company Stage:** Series B (85 employees)

**Direct Quotes:**
- "Our Anthropic API bill skyrocketed this month because an intern ran a batch processing job on Opus instead of Haiku."
- "The biggest pain isn't the $20/mo seat licenses, it's the usage-based API spend that we can't easily forecast."
- "If you told me I could get 20% off our OpenAI bill by prepaying through a secondary market, I'd bring that to the CFO today."

**Most Surprising Thing:**
The appetite for secondary-market AI credits (Credex's core offering) is massive at the Series B stage. She wasn't skeptical of the discount; she was eager for it.

**What it changed about my design:**
I added API-direct options (Anthropic API, OpenAI API, Gemini API) to the tool selector, rather than just chat interfaces. I also set the `CREDEX_CREDITS_MIN_ANNUAL` threshold high enough ($2,000) so that we only surface the Credex CTA to users who have actual volume, matching Sarah's profile.

---

## Interview 3
**Name:** David R.
**Role:** Founder / Indie Hacker
**Company Stage:** Pre-seed (2 co-founders)

**Direct Quotes:**
- "I'm literally using the free tier of Claude until I hit the message limit, then I switch to ChatGPT Plus."
- "I don't care about saving $5 a month on a tool. I care about getting the absolute best model for coding."
- "A tool that tells me I'm 'overspending' by $10 isn't helpful. I want to know if I'm using the *wrong* tool."

**Most Surprising Thing:**
Early-stage founders care more about "Am I using the most capable tool?" than "Am I saving $10?" The value proposition for small teams is capability alignment, not just cost reduction.

**What it changed about my design:**
I added the "Honest Message" feature. If the savings are minimal, the tool doesn't manufacture fake savings. It tells them: "You're spending well. You're getting good value here." This builds immense trust. I also added the `primaryUseCase` input so the engine can recommend a switch based on capability (e.g., coding vs writing), not just price.
