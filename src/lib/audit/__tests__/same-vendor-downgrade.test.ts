import { describe, it, expect } from 'vitest';
import { checkSameVendorDowngrade } from '../rules';

describe('checkSameVendorDowngrade', () => {
  it('recommends downgrade from Business to Pro when team is small and use case is coding', () => {
    // cursor-business ($40) → cursor-pro ($20), saves $20/seat
    const result = checkSameVendorDowngrade(
      { toolId: 'cursor', planId: 'cursor-business', seats: 3, currentMonthlySpend: 120 },
      'coding'
    );
    expect(result).not.toBeNull();
    expect(result!.saving).toBe(60); // ($40 - $20) × 3 seats
    expect(result!.targetPlanId).toBe('cursor-pro');
    expect(result!.reason).toContain('Pro');
  });

  it('recommends downgrade from Enterprise to Business when minSeats constraint is met', () => {
    const result = checkSameVendorDowngrade(
      { toolId: 'cursor', planId: 'cursor-enterprise', seats: 25, currentMonthlySpend: 1500 },
      'coding'
    );
    expect(result).not.toBeNull();
    expect(result!.saving).toBeGreaterThan(0);
  });

  it('returns null when already on the cheapest paid plan for the use case', () => {
    const result = checkSameVendorDowngrade(
      { toolId: 'cursor', planId: 'cursor-pro', seats: 2, currentMonthlySpend: 40 },
      'coding'
    );
    expect(result).toBeNull();
  });

  it('returns null for usage-based (API) plans', () => {
    const result = checkSameVendorDowngrade(
      { toolId: 'claude', planId: 'claude-api', seats: 1, currentMonthlySpend: 150 },
      'coding'
    );
    expect(result).toBeNull();
  });

  it('does not recommend a plan below the minSeats requirement', async () => {
    // claude-team requires minSeats=5; if user has 2 seats on claude-enterprise,
    // claude-team should NOT be recommended
    const result = checkSameVendorDowngrade(
      { toolId: 'claude', planId: 'claude-enterprise', seats: 2, currentMonthlySpend: 120 },
      'writing'
    );
    // claude-pro (minSeats=1, maxSeats=1) also won't work for 2 seats
    // Result should be null or target a plan that supports 2 seats
    if (result !== null) {
      const { PLAN_MAP } = await import('@/data/pricing');
      const targetPlan = PLAN_MAP.get(result.targetPlanId);
      expect(targetPlan!.minSeats).toBeLessThanOrEqual(2);
      if (targetPlan!.maxSeats !== null) {
        expect(targetPlan!.maxSeats).toBeGreaterThanOrEqual(2);
      }
    }
  });
});
