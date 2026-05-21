import { describe, it, expect } from 'vitest';
import { runAudit } from '../engine';

describe('zero-savings edge cases', () => {
  it('returns zero savings and optimal recommendation when all tools are at their minimum plans', () => {
    const result = runAudit({
      tools: [
        {
          toolId: 'cursor',
          planId: 'cursor-hobby',
          seats: 1,
          currentMonthlySpend: 0,
        },
        {
          toolId: 'github-copilot',
          planId: 'copilot-individual',
          seats: 1,
          currentMonthlySpend: 10,
        },
        {
          toolId: 'claude',
          planId: 'claude-free',
          seats: 1,
          currentMonthlySpend: 0,
        },
      ],
      teamSize: 1,
      primaryUseCase: 'coding',
    });

    expect(result.totalMonthlySavings).toBe(0);
    expect(result.totalAnnualSavings).toBe(0);
    expect(result.credexRelevant).toBe(false);
    expect(result.perTool).toHaveLength(3);
    for (const t of result.perTool) {
      expect(t.monthlySavings).toBe(0);
      expect(t.recommendation).toBe('optimal');
      expect(t.credexOpportunity).toBe(false);
    }
  });

  it('handles empty tools input gracefully', () => {
    const result = runAudit({
      tools: [],
      teamSize: 5,
      primaryUseCase: 'coding',
    });

    expect(result.totalMonthlySavings).toBe(0);
    expect(result.totalAnnualSavings).toBe(0);
    expect(result.credexRelevant).toBe(false);
    expect(result.perTool).toHaveLength(0);
  });
});
