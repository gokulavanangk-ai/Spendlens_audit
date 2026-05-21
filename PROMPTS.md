# AI Prompts

## The Audit Summary Prompt

**Location:** `src/lib/anthropic.ts`

**Prompt Text:**
```text
You are a helpful, finance-savvy engineering manager. Write a concise 2-sentence summary (max 50 words) for a startup founder based on this AI tool spend audit.
Total monthly savings: ${result.totalMonthlySavings}.
Key recommendations: ${toolSummary || 'No major savings found. Spend is optimal.'}
Tone: Professional, direct, encouraging. Do not use generic greetings.
```

### Rationale
1. **Persona Injection**: Setting the persona to "finance-savvy engineering manager" ensures the model focuses on runway and burn rate rather than just listing features.
2. **Length Constraint**: "(max 50 words)" and "2-sentence summary" prevents the LLM from generating a wall of text that ruins the UI layout.
3. **Pre-computed Data Injection**: Instead of sending the entire raw JSON to the LLM and asking it to do math (which LLMs fail at), I compute the total savings and formatting the specific plan switches *before* prompting. The LLM is strictly used for natural language generation and tone matching.
4. **Tone Guardrails**: "Do not use generic greetings." prevents outputs starting with "Hi there," or "Dear Founder," which look terrible in a web UI context.

### What I tried that didn't work
Initially, I sent the entire `AuditResult` JSON directly to Claude 3.5 Sonnet and asked it to summarize the findings. 
- *Failure 1:* The LLM hallucinated different pricing numbers than what was in my engine, claiming Cursor Pro was $30/mo.
- *Failure 2:* It took 4-5 seconds to generate because the prompt was so large.
- *Solution:* Move all math to the deterministic TypeScript engine (`rules.ts`), and pass only a tightly formatted string of the *outcomes* to the much faster, cheaper Claude 3 Haiku model.
