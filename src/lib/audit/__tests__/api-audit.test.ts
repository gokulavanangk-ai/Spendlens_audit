import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST } from '@/app/api/audit/route';

// Mock Supabase
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      insert: vi.fn().mockResolvedValue({ error: null }),
    })),
  },
}));

// Mock rate limiting to be bypassed
vi.mock('@/lib/rateLimit', () => ({
  auditRateLimit: null,
}));

describe('POST /api/audit API route validation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects missing or invalid input data with 400', async () => {
    const invalidBody = {
      tools: [], // empty tools array
      teamSize: 0, // teamSize must be min 1
      primaryUseCase: 'invalid_use_case',
    };

    const req = {
      headers: {
        get: () => '127.0.0.1',
      },
      json: async () => invalidBody,
    } as unknown as Request;

    const response = await POST(req);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBe('Invalid data');
  });

  it('rejects honeypot bot submissions with 400', async () => {
    const honeypotBody = {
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
      honeypot: 'filled_by_bot',
    };

    const req = {
      headers: {
        get: () => '127.0.0.1',
      },
      json: async () => honeypotBody,
    } as unknown as Request;

    const response = await POST(req);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBe('Invalid request');
  });

  it('successfully processes valid input and runs audit', async () => {
    const validBody = {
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
    };

    const req = {
      headers: {
        get: () => '127.0.0.1',
      },
      json: async () => validBody,
    } as unknown as Request;

    const response = await POST(req);
    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data).toHaveProperty('slug');
    expect(data).toHaveProperty('result');
    expect(data.result.totalMonthlySavings).toBe(0); // cursor pro for 2 people is optimal
  });
});
