import { describe, it, expect } from 'vitest';
import { checkOversizedSeats } from '../rules';

describe('checkOversizedSeats', () => {
  it('flags excess seats above 20% buffer', () => {
    // Team of 5 → buffer = ceil(5 × 1.2) = 6 seats. 10 seats = 4 excess.
    const result = checkOversizedSeats(
      { toolId: 'cursor', planId: 'cursor-pro', seats: 10, currentMonthlySpend: 200 },
      5
    );
    expect(result).not.toBeNull();
    expect(result!.saving).toBe(4 * 20); // 4 excess × $20/seat
    expect(result!.reason).toContain('4 unused seat(s)');
  });

  it('returns null when seats are within the 20% buffer', () => {
    // Team of 5 → buffer = 6. 6 seats is within buffer.
    const result = checkOversizedSeats(
      { toolId: 'cursor', planId: 'cursor-pro', seats: 6, currentMonthlySpend: 120 },
      5
    );
    expect(result).toBeNull();
  });

  it('returns null for free plans (no financial saving)', () => {
    const result = checkOversizedSeats(
      { toolId: 'cursor', planId: 'cursor-hobby', seats: 1, currentMonthlySpend: 0 },
      1
    );
    expect(result).toBeNull();
  });

  it('calculates saving correctly for large teams', () => {
    // Team of 10 → buffer = ceil(10 × 1.2) = 12. 20 seats = 8 excess.
    const result = checkOversizedSeats(
      { toolId: 'github-copilot', planId: 'copilot-business', seats: 20, currentMonthlySpend: 380 },
      10
    );
    expect(result).not.toBeNull();
    expect(result!.saving).toBe(8 * 19); // 8 excess × $19/seat
  });

  it('handles edge case of exactly 1 person team with 1 seat', () => {
    // Team of 1 → buffer = ceil(1 × 1.2) = 2. 1 seat ≤ 2, so no excess.
    const result = checkOversizedSeats(
      { toolId: 'cursor', planId: 'cursor-pro', seats: 1, currentMonthlySpend: 20 },
      1
    );
    expect(result).toBeNull();
  });
});
