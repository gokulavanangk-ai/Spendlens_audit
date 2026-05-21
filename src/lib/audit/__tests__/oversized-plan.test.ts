import { describe, it, expect } from 'vitest';
import { checkOversizedSeats } from '../rules';
import { PLAN_MAP } from '@/data/pricing';

describe('checkOversizedSeats', () => {
  it('flags excess seats above 20% buffer', () => {
    const entry = { toolId: 'cursor', planId: 'cursor-pro', seats: 10, currentMonthlySpend: 200 };
    const plan = PLAN_MAP.get(entry.planId)!;
    // Team of 5 → buffer = ceil(5 × 1.2) = 6 seats. 10 seats = 4 excess.
    const result = checkOversizedSeats(entry, 5, plan);
    expect(result).not.toBeNull();
    expect(result!.saving).toBe(4 * 20); // 4 excess × $20/seat
    expect(result!.reason).toContain('4 unused seats');
  });

  it('returns null when seats are within the 20% buffer', () => {
    const entry = { toolId: 'cursor', planId: 'cursor-pro', seats: 6, currentMonthlySpend: 120 };
    const plan = PLAN_MAP.get(entry.planId)!;
    // Team of 5 → buffer = 6. 6 seats is within buffer.
    const result = checkOversizedSeats(entry, 5, plan);
    expect(result).toBeNull();
  });

  it('returns null for free plans (no financial saving)', () => {
    const entry = { toolId: 'cursor', planId: 'cursor-hobby', seats: 1, currentMonthlySpend: 0 };
    const plan = PLAN_MAP.get(entry.planId)!;
    const result = checkOversizedSeats(entry, 1, plan);
    expect(result).toBeNull();
  });

  it('calculates saving correctly for large teams', () => {
    const entry = { toolId: 'github-copilot', planId: 'copilot-business', seats: 20, currentMonthlySpend: 380 };
    const plan = PLAN_MAP.get(entry.planId)!;
    // Team of 10 → buffer = ceil(10 × 1.2) = 12. 20 seats = 8 excess.
    const result = checkOversizedSeats(entry, 10, plan);
    expect(result).not.toBeNull();
    expect(result!.saving).toBe(8 * 19); // 8 excess × $19/seat
  });

  it('handles edge case of exactly 1 person team with 1 seat', () => {
    const entry = { toolId: 'cursor', planId: 'cursor-pro', seats: 1, currentMonthlySpend: 20 };
    const plan = PLAN_MAP.get(entry.planId)!;
    // Team of 1 → buffer = ceil(1 × 1.2) = 2. 1 seat ≤ 2, so no excess.
    const result = checkOversizedSeats(entry, 1, plan);
    expect(result).toBeNull();
  });
});
