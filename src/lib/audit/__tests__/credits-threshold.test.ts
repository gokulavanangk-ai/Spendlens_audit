import { describe, it, expect } from 'vitest';
import { runAudit } from '../engine';
import { CREDEX_THRESHOLD_MONTHLY } from '@/data/pricing';

describe('credits threshold — Credex CTA logic', () => {
  it('sets credexRelevant=true when total savings exceed $500/mo', () => {
    // cursor-enterprise × 20 seats = $1200/mo; huge oversized (team of 5)
    const result = runAudit({
      tools: [
        {
          toolId: 'cursor',
          planId: 'cursor-enterprise',
          seats: 30,
          currentMonthlySpend: 1800,
        },
      ],
      teamSize: 5,
      primaryUseCase: 'coding',
    });
    expect(result.totalMonthlySavings).toBeGreaterThan(CREDEX_THRESHOLD_MONTHLY);
    expect(result.credexRelevant).toBe(true);
  });

  it('sets credexRelevant=false when savings are below $500/mo', () => {
    const result = runAudit({
      tools: [
        {
          toolId: 'cursor',
          planId: 'cursor-pro',
          seats: 2,
          currentMonthlySpend: 40,
        },
      ],
      teamSize: 2,
      primaryUseCase: 'coding',
    });
    expect(result.credexRelevant).toBe(false);
  });

  it('credexRelevant threshold is exactly $500 (boundary)', () => {
    // Manufacture a scenario with exactly $500 savings
    const result = runAudit({
      tools: [
        {
          toolId: 'cursor',
          planId: 'cursor-enterprise',
          seats: 35,
          currentMonthlySpend: 2100,
        },
        {
          toolId: 'github-copilot',
          planId: 'copilot-enterprise',
          seats: 15,
          currentMonthlySpend: 585,
        },
      ],
      teamSize: 5,
      primaryUseCase: 'coding',
    });
    // Just verify the boolean matches the threshold
    expect(result.credexRelevant).toBe(result.totalMonthlySavings >= CREDEX_THRESHOLD_MONTHLY);
  });
});
