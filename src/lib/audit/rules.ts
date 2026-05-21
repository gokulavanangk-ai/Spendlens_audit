import { PLANS_BY_TOOL, CAPABILITY_RANKINGS, TOOL_NAMES } from '@/data/pricing';
import type { Plan, ToolEntry, UseCase, RecommendationType } from './types';
import { CONFIG } from '@/lib/config';

export type RuleResult = {
  saving: number;
  reason: string;
} & RecommendationType;

// Rule 1: Oversized Plan
export function checkOversizedSeats(
  entry: ToolEntry,
  teamSize: number,
  plan: Plan
): RuleResult | null {
  if (plan.pricePerSeatPerMonth === 0) return null; // No saving to be had

  const maxLogicalSeats = Math.max(1, Math.floor(teamSize * CONFIG.OVERSIZED_PLAN_BUFFER));

  if (entry.seats > maxLogicalSeats) {
    const excessSeats = entry.seats - maxLogicalSeats;
    const saving = excessSeats * plan.pricePerSeatPerMonth;
    const percent = Math.round((saving / entry.currentMonthlySpend) * 100);

    return {
      saving,
      recommendation: 'optimal',
      reason: `${TOOL_NAMES[plan.toolId]} ${plan.name} at $${plan.pricePerSeatPerMonth}/seat is ${percent}% more expensive than necessary for ${teamSize} people. You have ${excessSeats} unused seats.`,
    };
  }

  return null;
}

// Rule 2a: Paying Above List Price
export function checkAboveListPrice(
  entry: ToolEntry,
  teamSize: number,
  plan: Plan
): RuleResult | null {
  const expectedCost = entry.seats * plan.pricePerSeatPerMonth;
  if (entry.currentMonthlySpend > expectedCost && plan.pricePerSeatPerMonth > 0) {
    const saving = entry.currentMonthlySpend - expectedCost;
    const percent = Math.round((saving / entry.currentMonthlySpend) * 100);

    return {
      saving,
      recommendation: 'optimal', // Just fixing the spend, not switching plan
      reason: `${TOOL_NAMES[plan.toolId]} ${plan.name} at $${plan.pricePerSeatPerMonth}/seat is ${percent}% more expensive than list price due to unoptimized enterprise contracts.`,
    };
  }
  return null;
}

function isApiOrUsagePlan(plan: Plan): boolean {
  const id = plan.id.toLowerCase();
  return id.includes('api') || id.includes('payg');
}

// Rule 2b: Overqualified Tier
export function checkOverqualifiedTier(
  entry: ToolEntry,
  teamSize: number,
  useCase: UseCase,
  plan: Plan
): RuleResult | null {
  if (isApiOrUsagePlan(plan)) return null;

  const currentCostPerSeat = entry.currentMonthlySpend / entry.seats;
  if (currentCostPerSeat === 0) return null;

  const vendorPlans = PLANS_BY_TOOL.get(entry.toolId) || [];
  
  // Find the cheapest plan from this vendor that supports the user's use case and seat count constraints
  let bestPlan: Plan | null = null;
  let bestSaving = 0;

  for (const p of vendorPlans) {
    if (p.id === plan.id) continue;
    if (isApiOrUsagePlan(p)) continue;
    if (!p.useCases.includes(useCase)) continue;
    
    // Check seat constraints
    if (p.minSeats && entry.seats < p.minSeats) continue;
    if (p.maxSeats && entry.seats > p.maxSeats) continue;

    const projectedSpend = entry.seats * p.pricePerSeatPerMonth;
    const saving = entry.currentMonthlySpend - projectedSpend;

    if (saving > bestSaving) {
      bestSaving = saving;
      bestPlan = p;
    }
  }

  if (bestPlan && bestSaving > 0) {
    const percent = Math.round((bestSaving / entry.currentMonthlySpend) * 100);
    return {
      saving: bestSaving,
      recommendation: 'downgrade',
      targetPlan: bestPlan,
      reason: `${TOOL_NAMES[plan.toolId]} ${plan.name} at $${currentCostPerSeat.toFixed(2)}/seat is ${percent}% more expensive than ${TOOL_NAMES[bestPlan.toolId]} ${bestPlan.name} for ${useCase} workloads.`,
    };
  }

  return null;
}

// Rule 3: Cross-Tool Alternative
export function checkCrossToolAlternative(
  entry: ToolEntry,
  useCase: UseCase,
  currentPlan: Plan
): RuleResult | null {
  if (isApiOrUsagePlan(currentPlan)) return null;

  const currentCostPerSeat = entry.currentMonthlySpend / entry.seats;
  if (currentCostPerSeat === 0) return null;

  const rankedTools = CAPABILITY_RANKINGS[useCase] || [];
  
  let bestSaving = CONFIG.MINIMUM_CROSS_TOOL_SAVING; // Needs to clear switching friction
  let bestPlan: Plan | null = null;

  for (const altToolId of rankedTools) {
    if (altToolId === entry.toolId) continue; // Skip current tool

    const altPlans = PLANS_BY_TOOL.get(altToolId) || [];
    for (const altPlan of altPlans) {
      if (isApiOrUsagePlan(altPlan)) continue;
      if (!altPlan.useCases.includes(useCase)) continue;
      
      // Enforce seat constraints
      if (altPlan.minSeats && entry.seats < altPlan.minSeats) continue;
      if (altPlan.maxSeats && entry.seats > altPlan.maxSeats) continue;

      const projectedSpend = entry.seats * altPlan.pricePerSeatPerMonth;
      const saving = entry.currentMonthlySpend - projectedSpend;

      if (saving > bestSaving) {
        bestSaving = saving;
        bestPlan = altPlan;
      }
    }
  }

  if (bestPlan && bestSaving > CONFIG.MINIMUM_CROSS_TOOL_SAVING) {
    const percent = Math.round((bestSaving / entry.currentMonthlySpend) * 100);
    return {
      saving: bestSaving,
      recommendation: 'switch',
      targetPlan: bestPlan,
      reason: `${TOOL_NAMES[currentPlan.toolId]} ${currentPlan.name} at $${currentCostPerSeat.toFixed(2)}/seat is ${percent}% more expensive than ${TOOL_NAMES[bestPlan.toolId]} ${bestPlan.name} for ${useCase} workloads.`,
    };
  }

  return null;
}
