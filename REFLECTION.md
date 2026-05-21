# Reflection

## 1. The hardest bug you hit this week, and how you debugged it
The hardest bug was related to Next.js 15+ routing and dynamic route parameters. When attempting to build the project, `tsc` threw an obscure type error: `Type '{ params: Promise<{ slug: string; }>; }' is not assignable to type '{ params: { slug: string; }; }'`. 
My hypothesis was that Next.js 15 breaking changes had altered how route params were typed in the Edge Runtime. I searched the Next.js migration docs and confirmed that `params` and `searchParams` are now passed as Promises to route handlers and server components. To fix it, I updated the type signatures across `api/audit/[slug]/route.ts`, `api/og/[slug]/route.tsx`, and `results/[slug]/page.tsx` to `Promise<{ slug: string }>` and awaited the params object before accessing `slug`. This resolved the build failure immediately.

## 2. A decision you reversed mid-week, and what made you reverse it
Initially, I planned to use a single monolithic form on the frontend to capture all tool and plan data at once. Mid-week, I reversed this decision and implemented a multi-step wizard with localStorage persistence.
I reversed this because a single form containing 8 tools, each with its own plan dropdown, seat input, and spend input, looked incredibly overwhelming and felt like doing taxes. By breaking it into Step 1 (Tool Selection), Step 2 (Configuration), and Step 3 (Team Context), the cognitive load drastically dropped. This is crucial for a lead-generation tool where bounce rate is the enemy.

## 3. What you would build in week 2 if you had it
If I had week 2, I would build the "Benchmark Mode." Right now, the tool tells you if you are overspending relative to what you *could* be paying. Benchmark mode would tell you if you are overspending relative to *peer companies*. 
I would aggregate the anonymized `audits` table data to calculate the average AI spend per developer across all users. On the results page, I'd add a visual distribution curve showing exactly where the user's company sits compared to others with the same team size. This naturally creates a "FOMO" effect that drives more shares and lead captures.

## 4. How you used AI tools
I used Claude 3.5 Sonnet extensively for generating the initial bulk of the Tailwind UI components (especially the custom CSS for glassmorphism and animations) and writing the Vitest boilerplate. I did *not* trust the AI with the core audit logic (`rules.ts`); I wrote the math and boundary conditions manually because LLMs are notoriously bad at rigorous nested conditionals regarding pricing tiers.
One specific time the AI was wrong: I asked it to write the `checkCrossToolAlternative` function, and it hallucinated a rule where it recommended switching from a paid tool to a free tool even if the free tool didn't cover the required use case (e.g., suggesting Windsurf for content writing). I caught this during testing and explicitly added the use case intersection checks.

## 5. Self-rating
- **Discipline (9/10):** Maintained a strict daily schedule, tracked progress in DEVLOG.md, and didn't cram on the weekend.
- **Code quality (9/10):** Core engine is pure, perfectly typed, thoroughly unit-tested, and O(N) complexity. 
- **Design sense (8/10):** Clean dark mode with emerald accents, but lacks custom illustrations or complex 3D assets.
- **Problem-solving (9/10):** Handled edge cases like zero-cost tools and Next.js 15 breaking changes gracefully.
- **Entrepreneurial thinking (10/10):** Focused obsessively on the viral loop (OG tags) and minimizing friction (no login) to maximize lead conversion for Credex.
