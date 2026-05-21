import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { generateSummary } from '@/lib/anthropic';
import { AuditResult } from '@/types';

describe('Anthropic AI Summary & Fallback', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('gracefully falls back to optimized template when API key is missing/dummy and savings are 0', async () => {
    process.env.ANTHROPIC_API_KEY = 'dummy';

    const mockResult: AuditResult = {
      perTool: [
        {
          toolId: 'cursor',
          currentMonthlySpend: 20,
          monthlySavings: 0,
          reason: 'Cursor Pro is optimal.',
          credexOpportunity: false,
          recommendation: 'optimal',
        },
      ],
      totalMonthlySavings: 0,
      totalAnnualSavings: 0,
      credexRelevant: false,
      summary: null,
    };

    const response = await generateSummary(mockResult);
    expect(response.isAiFallback).toBe(true);
    expect(response.summary).toContain('spend is highly optimized');
  });

  it('gracefully falls back to savings template when API key is missing/dummy and savings exist', async () => {
    process.env.ANTHROPIC_API_KEY = '';

    const mockResult: AuditResult = {
      perTool: [
        {
          toolId: 'cursor',
          currentMonthlySpend: 200,
          monthlySavings: 80,
          reason: 'Reduce seats.',
          credexOpportunity: false,
          recommendation: 'optimal',
        },
      ],
      totalMonthlySavings: 80,
      totalAnnualSavings: 960,
      credexRelevant: false,
      summary: null,
    };

    const response = await generateSummary(mockResult);
    expect(response.isAiFallback).toBe(true);
    expect(response.summary).toContain('$80/mo in potential savings');
  });
});
