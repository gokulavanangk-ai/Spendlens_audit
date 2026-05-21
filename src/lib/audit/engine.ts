import type { AuditInput, AuditResult, ToolAuditResult } from '@/types';
import { PLAN_MAP, TOOL_NAMES, CREDEX_THRESHOLD_MONTHLY } from '@/data/pricing';
import { getBestRecommendation } from './rules';

/**
 * Core audit engine — pure function, no I/O, no side effects.
 *
 * Time complexity:  O(T × P) where T = tools selected (≤8), P = plans per tool (≤6)
 * Space complexity: O(T) — one ToolAuditResult per tool
 *
 * @param input - Validated user input from the form
 * @returns Full AuditResult with per-tool breakdown and totals
 */
export function runAudit(input: AuditInput): Omit<AuditResult, 'auditId' | 'slug' | 'summary' | 'createdAt'> {
  const perTool: ToolAuditResult[] = [];
  let totalMonthlySpend = 0;
  let totalMonthlySavings = 0;

  for (const entry of input.tools) {
    totalMonthlySpend += entry.currentMonthlySpend;

    const plan = PLAN_MAP.get(entry.planId);
    const planName = plan?.name ?? 'Unknown Plan';
    const toolName = TOOL_NAMES[entry.toolId] ?? entry.toolId;

    const recommendation = getBestRecommendation(entry, input.teamSize, input.primaryUseCase);

    totalMonthlySavings += recommendation.monthlySavings;

    const targetPlan = recommendation.targetPlanId
      ? PLAN_MAP.get(recommendation.targetPlanId)
      : undefined;

    perTool.push({
      toolId: entry.toolId,
      toolName,
      planName,
      currentMonthlySpend: entry.currentMonthlySpend,
      recommendationType: recommendation.recommendationType,
      targetPlanId: recommendation.targetPlanId,
      targetPlanName: targetPlan?.name,
      targetToolId: recommendation.targetToolId,
      targetToolName: recommendation.targetToolId
        ? TOOL_NAMES[recommendation.targetToolId]
        : undefined,
      monthlySavings: recommendation.monthlySavings,
      reason: recommendation.reason,
      detail: recommendation.detail,
    });
  }

  const totalAnnualSavings = totalMonthlySavings * 12;
  const credexRelevant = totalMonthlySavings >= CREDEX_THRESHOLD_MONTHLY;
  const isOptimal = totalMonthlySavings === 0;

  return {
    input,
    perTool,
    totalMonthlySpend,
    totalMonthlySavings,
    totalAnnualSavings,
    credexRelevant,
    isOptimal,
  };
}
