import { describe, it, expect } from 'vitest';
import { checkOverqualifiedTier } from '../rules';
import { PLAN_MAP } from '@/data/pricing';

describe('checkOverqualifiedTier', () => {
  it('recommends downgrade from Business to Pro when team is small and use case is coding', () => {
    // cursor-business ($40) → cursor-pro ($20), saves $20/seat
    const entry = { toolId: 'cursor', planId: 'cursor-business', seats: 3, currentMonthlySpend: 120 };
    const plan = PLAN_MAP.get(entry.planId)!;
    const result = checkOverqualifiedTier(entry, 3, 'coding', plan);
    expect(result).not.toBeNull();
    expect(result!.saving).toBe(60); // ($40 - $20) × 3 seats
    expect(result!.recommendation).toBe('downgrade');
    if (result && result.recommendation === 'downgrade') {
      expect(result.targetPlan.id).toBe('cursor-pro');
      expect(result.reason).toContain('Pro');
    }
  });

  it('recommends downgrade from Enterprise to Business when minSeats constraint is met', () => {
    const entry = { toolId: 'cursor', planId: 'cursor-enterprise', seats: 25, currentMonthlySpend: 1000 }; // Enterprise list price could vary but lets assume
    const plan = PLAN_MAP.get(entry.planId)!;
    const result = checkOverqualifiedTier(entry, 25, 'coding', plan);
    expect(result).not.toBeNull();
    expect(result!.saving).toBeGreaterThan(0);
  });

  it('returns null when already on the cheapest paid plan for the use case', () => {
    const entry = { toolId: 'cursor', planId: 'cursor-pro', seats: 2, currentMonthlySpend: 40 };
    const plan = PLAN_MAP.get(entry.planId)!;
    const result = checkOverqualifiedTier(entry, 2, 'coding', plan);
    expect(result).toBeNull();
  });

  it('returns null for usage-based (API) plans', () => {
    const entry = { toolId: 'claude', planId: 'claude-api', seats: 1, currentMonthlySpend: 150 };
    const plan = PLAN_MAP.get(entry.planId)!;
    const result = checkOverqualifiedTier(entry, 1, 'coding', plan);
    expect(result).toBeNull();
  });

  it('does not recommend a plan below the minSeats requirement', () => {
    // claude-team requires minSeats=5; if user has 2 seats on claude-enterprise,
    // claude-team should NOT be recommended
    const entry = { toolId: 'claude', planId: 'claude-enterprise', seats: 2, currentMonthlySpend: 120 };
    const plan = PLAN_MAP.get(entry.planId)!;
    const result = checkOverqualifiedTier(entry, 2, 'writing', plan);
    
    if (result && result.recommendation === 'downgrade') {
      expect(result.targetPlan.minSeats || 0).toBeLessThanOrEqual(2);
      if (result.targetPlan.maxSeats !== undefined) {
        expect(result.targetPlan.maxSeats).toBeGreaterThanOrEqual(2);
      }
    }
  });
});
