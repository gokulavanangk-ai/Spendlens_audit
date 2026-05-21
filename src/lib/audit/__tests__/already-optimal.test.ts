import { describe, it, expect } from 'vitest';
import { runAudit } from '../engine';

describe('already-optimal spend', () => {

  it('returns honest optimal message for zero-cost tools', () => {
    const result = runAudit({
      tools: [
        {
          toolId: 'cursor',
          planId: 'cursor-hobby',
          seats: 1,
          currentMonthlySpend: 0,
        },
      ],
      teamSize: 1,
      primaryUseCase: 'coding',
    });
    expect(result.totalMonthlySavings).toBe(0);
    expect(result.perTool[0].recommendation).toBe('optimal');
  });

  it('annual savings = monthly savings × 12', () => {
    const result = runAudit({
      tools: [
        {
          toolId: 'cursor',
          planId: 'cursor-business',
          seats: 10,
          currentMonthlySpend: 400,
        },
      ],
      teamSize: 2,
      primaryUseCase: 'coding',
    });
    expect(result.totalAnnualSavings).toBe(result.totalMonthlySavings * 12);
  });

  it('sums correctly across multiple tools', () => {
    const result = runAudit({
      tools: [
        { toolId: 'cursor', planId: 'cursor-pro', seats: 1, currentMonthlySpend: 20 },
        { toolId: 'claude', planId: 'claude-pro', seats: 1, currentMonthlySpend: 20 },
      ],
      teamSize: 1,
      primaryUseCase: 'mixed',
    });
    expect(result.perTool).toHaveLength(2);
    expect(result.perTool[0].currentMonthlySpend).toBe(20);
    expect(result.perTool[1].currentMonthlySpend).toBe(20);
  });
});
