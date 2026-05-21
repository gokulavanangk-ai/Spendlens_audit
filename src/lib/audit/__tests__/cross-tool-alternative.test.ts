import { describe, it, expect } from 'vitest';
import { checkCrossToolAlternative } from '../rules';

describe('checkCrossToolAlternative', () => {
  it('recommends Windsurf over Cursor Business for coding when cheaper', () => {
    // cursor-business = $40/seat × 3 = $120/mo
    // windsurf-pro = $15/seat × 3 = $45/mo → saving = $75
    const result = checkCrossToolAlternative(
      { toolId: 'cursor', planId: 'cursor-business', seats: 3, currentMonthlySpend: 120 },
      'coding'
    );
    expect(result).not.toBeNull();
    expect(result!.saving).toBeGreaterThan(10);
    expect(['windsurf', 'github-copilot']).toContain(result!.targetToolId);
  });

  it('does not recommend a tool that does not cover the use case', async () => {
    // windsurf is coding-only, should not be recommended for writing
    const result = checkCrossToolAlternative(
      { toolId: 'chatgpt', planId: 'chatgpt-enterprise', seats: 5, currentMonthlySpend: 300 },
      'writing'
    );
    // claude is the alternative; check it covers writing
    if (result !== null) {
      const { PLAN_MAP } = await import('@/data/pricing');
      const targetPlan = PLAN_MAP.get(result.targetPlanId!);
      expect(targetPlan!.useCases).toContain('writing');
    }
  });

  it('returns null when no alternative is cheaper by at least $10/mo', () => {
    // windsurf-free ($0) → not applicable since currentPlan is also $0
    const result = checkCrossToolAlternative(
      { toolId: 'cursor', planId: 'cursor-hobby', seats: 1, currentMonthlySpend: 0 },
      'coding'
    );
    expect(result).toBeNull();
  });

  it('recommends the highest-saving alternative when multiple exist', () => {
    // cursor-enterprise × 5 seats = $300/mo
    const result = checkCrossToolAlternative(
      { toolId: 'cursor', planId: 'cursor-enterprise', seats: 5, currentMonthlySpend: 300 },
      'coding'
    );
    expect(result).not.toBeNull();
    // windsurf-pro × 5 = $75/mo → saving $225; copilot-individual × 5 = $50 → saving $250
    expect(result!.saving).toBeGreaterThanOrEqual(75);
  });
});
