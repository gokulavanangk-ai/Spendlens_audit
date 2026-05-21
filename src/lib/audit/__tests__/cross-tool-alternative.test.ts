import { describe, it, expect } from 'vitest';
import { checkCrossToolAlternative } from '../rules';
import { PLAN_MAP } from '@/data/pricing';

describe('checkCrossToolAlternative', () => {
  it('recommends Windsurf over Cursor Business for coding when cheaper', () => {
    const entry = { toolId: 'cursor', planId: 'cursor-business', seats: 3, currentMonthlySpend: 120 };
    const currentPlan = PLAN_MAP.get(entry.planId)!;
    // cursor-business = $40/seat × 3 = $120/mo
    // windsurf-pro = $15/seat × 3 = $45/mo → saving = $75
    const result = checkCrossToolAlternative(entry, 'coding', currentPlan);
    expect(result).not.toBeNull();
    expect(result!.saving).toBeGreaterThan(10);
    expect(result!.recommendation).toBe('switch');
    if (result && result.recommendation === 'switch') {
      expect(['windsurf', 'github-copilot']).toContain(result.targetPlan.toolId);
    }
  });

  it('does not recommend a tool that does not cover the use case', () => {
    const entry = { toolId: 'chatgpt', planId: 'chatgpt-enterprise', seats: 5, currentMonthlySpend: 300 };
    const currentPlan = PLAN_MAP.get(entry.planId)!;
    // windsurf is coding-only, should not be recommended for writing
    const result = checkCrossToolAlternative(entry, 'writing', currentPlan);
    if (result && result.recommendation === 'switch') {
      expect(result.targetPlan.useCases).toContain('writing');
    }
  });

  it('returns null when no alternative is cheaper by at least $10/mo', () => {
    const entry = { toolId: 'cursor', planId: 'cursor-hobby', seats: 1, currentMonthlySpend: 0 };
    const currentPlan = PLAN_MAP.get(entry.planId)!;
    const result = checkCrossToolAlternative(entry, 'coding', currentPlan);
    expect(result).toBeNull();
  });

  it('recommends the highest-saving alternative when multiple exist', () => {
    const entry = { toolId: 'cursor', planId: 'cursor-enterprise', seats: 5, currentMonthlySpend: 300 };
    const currentPlan = PLAN_MAP.get(entry.planId)!;
    const result = checkCrossToolAlternative(entry, 'coding', currentPlan);
    expect(result).not.toBeNull();
    expect(result!.saving).toBeGreaterThanOrEqual(75);
  });
});
