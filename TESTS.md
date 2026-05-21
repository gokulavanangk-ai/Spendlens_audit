# Tests

All tests are written in Vitest and located in `src/lib/audit/__tests__/`. 

## How to run
```bash
npm run test
```

## Test Coverage

### 1. `oversized-plan.test.ts`
- **What it covers:** Rule 1 (`checkOversizedSeats`). Ensures we only flag seat counts that exceed the team size plus a 20% buffer.
- **Specific cases:** Flags large excess seats, ignores seats within the buffer, handles exactly 1-person teams correctly, ignores free plans (no financial saving).

### 2. `same-vendor-downgrade.test.ts`
- **What it covers:** Rule 2 (`checkSameVendorDowngrade`). Ensures we recommend a cheaper tier from the *same* vendor if it fits the use case and seat constraints.
- **Specific cases:** Recommends Business -> Pro if applicable, respects `minSeats` constraints (e.g., doesn't recommend a Team plan requiring 5 seats to a 2-person team), ignores usage-based API plans.

### 3. `cross-tool-alternative.test.ts`
- **What it covers:** Rule 3 (`checkCrossToolAlternative`). Ensures we recommend cheaper alternatives from competitors based on the `ALTERNATIVES` map.
- **Specific cases:** Recommends Windsurf over Cursor Business if cheaper, enforces `useCase` matching (doesn't recommend Windsurf for writing), requires at least a $10/mo saving to recommend a switch to overcome switching friction.

### 4. `credits-threshold.test.ts`
- **What it covers:** Rule 4 (`checkCreditsOpportunity`) and orchestration. Ensures the `credexRelevant` flag is set correctly for high-savings users.
- **Specific cases:** Sets flag to true when total savings > $500/mo, false when below $500/mo, and handles the exact $500 boundary condition correctly.

### 5. `already-optimal.test.ts`
- **What it covers:** The orchestration engine (`runAudit`) when spend is highly efficient.
- **Specific cases:** Returns `isOptimal = true` and `0` savings when a single user is on a perfectly matched paid tier, returns honest messaging for $0 cost tools, aggregates math correctly across multiple tools, and calculates annual savings.
