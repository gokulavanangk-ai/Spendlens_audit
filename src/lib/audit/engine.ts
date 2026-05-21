import type { AuditInput, AuditResult, ToolAuditResult, ToolEntry } from './types';
import { PLAN_MAP, TOOL_NAMES } from '@/data/pricing';
import { CONFIG } from '@/lib/config';
import { 
  checkOversizedSeats, 
  checkAboveListPrice,
  checkOverqualifiedTier,
  checkCrossToolAlternative,
  type RuleResult
} from './rules';

/**
 * Audit Engine Core
 * Complexity: O(T * (P + A)) where T=tools, P=plans per tool, A=alternative tools checked.
 * 
 * The rules run in priority order. A higher-priority finding short-circuits 
 * lower-priority ones for that tool. A tool flagged as oversized is not 
 * additionally flagged as a cross-tool switch candidate — one actionable 
 * recommendation per tool.
 */
export function runAudit(input: AuditInput): AuditResult {
  const { tools, teamSize, primaryUseCase } = input;
  
  let totalMonthlySavings = 0;
  const perTool: ToolAuditResult[] = [];

  for (const entry of tools) {
    const plan = PLAN_MAP.get(entry.planId);
    if (!plan) {
      perTool.push({
        toolId: entry.toolId,
        currentMonthlySpend: entry.currentMonthlySpend,
        monthlySavings: 0,
        recommendation: 'optimal',
        reason: `Could not verify plan pricing for ${entry.planId}.`,
        credexOpportunity: false,
      });
      continue;
    }

    // 1. Oversized plan
    const oversizedRes = checkOversizedSeats(entry, teamSize, plan);
    if (oversizedRes) {
      totalMonthlySavings += oversizedRes.saving;
      perTool.push(buildResult(entry, oversizedRes));
      continue;
    }

    // 2. Paying above list price
    const listPriceRes = checkAboveListPrice(entry, teamSize, plan);
    if (listPriceRes) {
      totalMonthlySavings += listPriceRes.saving;
      perTool.push(buildResult(entry, listPriceRes));
      continue;
    }

    // 3. Overqualified tier
    const tierRes = checkOverqualifiedTier(entry, teamSize, primaryUseCase, plan);
    if (tierRes) {
      totalMonthlySavings += tierRes.saving;
      perTool.push(buildResult(entry, tierRes));
      continue;
    }

    // 4. Cross-tool alternative
    const altRes = checkCrossToolAlternative(entry, primaryUseCase, plan);
    if (altRes) {
      totalMonthlySavings += altRes.saving;
      perTool.push(buildResult(entry, altRes));
      continue;
    }

    // Default: Optimal
    perTool.push({
      toolId: entry.toolId,
      currentMonthlySpend: entry.currentMonthlySpend,
      monthlySavings: 0,
      recommendation: 'optimal',
      reason: entry.currentMonthlySpend === 0 
        ? `${TOOL_NAMES[plan.toolId]} ${plan.name} is highly optimized because it is free.`
        : `${TOOL_NAMES[plan.toolId]} ${plan.name} is the optimal choice for your team's size and workload.`,
      credexOpportunity: false,
    });
  }

  // Calculate annual savings
  const totalAnnualSavings = totalMonthlySavings * 12;

  // Credex opportunity logic
  // Surface Credex when projected annual savings exceed $6,000 (i.e. the audit identifies more than $500/month in potential savings), not based on gross spend.
  const credexRelevant = totalMonthlySavings > CONFIG.CREDEX_SAVINGS_THRESHOLD_MONTHLY;

  // Inject credexOpportunity flag onto tools that had savings
  for (const t of perTool) {
    if (credexRelevant && t.monthlySavings > 0) {
      t.credexOpportunity = true;
    } else {
      t.credexOpportunity = false;
    }
  }

  return {
    perTool,
    totalMonthlySavings,
    totalAnnualSavings,
    credexRelevant,
    summary: null, // Left null until the async operation handles it or it remains null for fallback
  };
}

function buildResult(entry: ToolEntry, ruleRes: RuleResult): ToolAuditResult {
  return {
    toolId: entry.toolId,
    currentMonthlySpend: entry.currentMonthlySpend,
    monthlySavings: ruleRes.saving,
    reason: ruleRes.reason,
    credexOpportunity: false, // populated at end of runAudit
    recommendation: ruleRes.recommendation,
    ...('targetPlan' in ruleRes ? { targetPlan: ruleRes.targetPlan } : {})
  } as ToolAuditResult;
}
