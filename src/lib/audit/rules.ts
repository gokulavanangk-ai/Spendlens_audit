import type {
  AuditInput,
  ToolEntry,
  ToolAuditResult,
  UseCase,
  RecommendationType,
  ToolId,
} from '@/types';
import {
  PLAN_MAP,
  PLANS_BY_TOOL,
  TOOL_NAMES,
  ALTERNATIVES,
  CREDEX_CREDITS_MIN_ANNUAL,
} from '@/data/pricing';

// ─── Rule 1: Reduce Seats ─────────────────────────────────────────────────────
/**
 * Flags when a team is paying for significantly more seats than people.
 * Threshold: seats > teamSize × 1.2 (20% buffer for contractors/future hires).
 * Time: O(1) | Space: O(1)
 */
export function checkOversizedSeats(
  entry: ToolEntry,
  teamSize: number
): { saving: number; reason: string; detail: string } | null {
  const plan = PLAN_MAP.get(entry.planId);
  if (!plan || plan.pricePerSeatPerMonth === 0) return null;

  const excessSeats = entry.seats - Math.ceil(teamSize * 1.2);
  if (excessSeats <= 0) return null;

  const saving = excessSeats * plan.pricePerSeatPerMonth;
  return {
    saving,
    reason: `You have ${excessSeats} unused seat(s) above the 20% buffer for your ${teamSize}-person team.`,
    detail: `At $${plan.pricePerSeatPerMonth}/seat/mo, removing ${excessSeats} seat(s) saves $${saving}/mo ($${saving * 12}/yr). Keep a 20% buffer (${Math.ceil(teamSize * 1.2)} seats) for contractors and onboarding.`,
  };
}

// ─── Rule 2: Same-Vendor Downgrade ───────────────────────────────────────────
/**
 * Finds the cheapest plan from the same vendor that covers the user's use case
 * and supports their seat count. Defensible: only recommends if savings ≥ $5/mo.
 * Time: O(P) where P = plans for that tool | Space: O(1)
 */
export function checkSameVendorDowngrade(
  entry: ToolEntry,
  useCase: UseCase
): { saving: number; reason: string; detail: string; targetPlanId: string } | null {
  const currentPlan = PLAN_MAP.get(entry.planId);
  if (!currentPlan || currentPlan.pricePerSeatPerMonth === 0) return null;

  const toolPlans = PLANS_BY_TOOL.get(entry.toolId) ?? [];
  const currentCostPerSeat = currentPlan.pricePerSeatPerMonth;

  let bestPlan = currentPlan;
  let bestCost = currentCostPerSeat;

  for (const plan of toolPlans) {
    if (plan.id === entry.planId) continue;
    if (plan.pricePerSeatPerMonth >= currentCostPerSeat) continue;
    if (!plan.useCases.includes(useCase) && useCase !== 'mixed') continue;
    if (plan.minSeats > entry.seats) continue;
    if (plan.maxSeats !== null && plan.maxSeats < entry.seats) continue;
    if (plan.pricePerSeatPerMonth < bestCost) {
      bestCost = plan.pricePerSeatPerMonth;
      bestPlan = plan;
    }
  }

  if (bestPlan.id === currentPlan.id) return null;

  const saving = (currentCostPerSeat - bestCost) * entry.seats;
  if (saving < 5) return null; // Not worth the switching friction

  return {
    saving,
    reason: `Downgrade from ${currentPlan.name} to ${bestPlan.name} — all features you need at $${bestCost}/seat/mo vs $${currentCostPerSeat}/seat/mo.`,
    detail: `${TOOL_NAMES[entry.toolId]} ${bestPlan.name} supports your "${useCase}" use case with ${entry.seats} seat(s). You save $${saving}/mo ($${saving * 12}/yr) without losing capability.`,
    targetPlanId: bestPlan.id,
  };
}

// ─── Rule 3: Cross-Tool Alternative ──────────────────────────────────────────
/**
 * Finds a cheaper competing tool for the same use case.
 * Only recommends if: (a) saving ≥ $10/mo AND (b) alternative covers the use case.
 * Time: O(A×P) where A = alternatives, P = plans per tool | Space: O(1)
 */
export function checkCrossToolAlternative(
  entry: ToolEntry,
  useCase: UseCase
): {
  saving: number;
  reason: string;
  detail: string;
  targetToolId: ToolId;
  targetPlanId: string;
} | null {
  const currentPlan = PLAN_MAP.get(entry.planId);
  if (!currentPlan || currentPlan.pricePerSeatPerMonth === 0) return null;

  const alternatives = ALTERNATIVES[entry.toolId] ?? [];
  const currentCostTotal = entry.currentMonthlySpend;

  let bestSaving = 10; // Minimum saving threshold
  let bestMatch: {
    toolId: ToolId;
    planId: string;
    cost: number;
    planName: string;
  } | null = null;

  for (const altToolId of alternatives) {
    const altPlans = PLANS_BY_TOOL.get(altToolId) ?? [];
    for (const altPlan of altPlans) {
      if (altPlan.pricePerSeatPerMonth === 0 && currentPlan.pricePerSeatPerMonth === 0) continue;
      if (!altPlan.useCases.includes(useCase) && useCase !== 'mixed') continue;
      if (altPlan.minSeats > entry.seats) continue;
      if (altPlan.maxSeats !== null && altPlan.maxSeats < entry.seats) continue;

      const altCostTotal = altPlan.pricePerSeatPerMonth * entry.seats;
      const saving = currentCostTotal - altCostTotal;

      if (saving > bestSaving) {
        bestSaving = saving;
        bestMatch = {
          toolId: altToolId,
          planId: altPlan.id,
          cost: altCostTotal,
          planName: altPlan.name,
        };
      }
    }
  }

  if (!bestMatch) return null;

  return {
    saving: bestSaving,
    reason: `Switch to ${TOOL_NAMES[bestMatch.toolId]} ${bestMatch.planName} — similar capability for your "${useCase}" workflow at $${bestMatch.cost}/mo vs $${currentCostTotal}/mo.`,
    detail: `${TOOL_NAMES[bestMatch.toolId]} ${bestMatch.planName} handles "${useCase}" tasks at $${bestMatch.cost}/mo total for ${entry.seats} seat(s). This saves $${bestSaving}/mo ($${bestSaving * 12}/yr). Switching cost: ~1–2 hours setup time.`,
    targetToolId: bestMatch.toolId,
    targetPlanId: bestMatch.planId,
  };
}

// ─── Rule 4: Credits Opportunity ─────────────────────────────────────────────
/**
 * Surfaces Credex when annual spend on a single tool is above the threshold
 * where volume discounts meaningfully apply.
 * Time: O(1) | Space: O(1)
 */
export function checkCreditsOpportunity(entry: ToolEntry): {
  saving: number;
  reason: string;
  detail: string;
} | null {
  const annualSpend = entry.currentMonthlySpend * 12;
  if (annualSpend < CREDEX_CREDITS_MIN_ANNUAL) return null;

  // Conservative 15% savings estimate for Credex credits
  const conservativeSavingRate = 0.15;
  const saving = Math.round(entry.currentMonthlySpend * conservativeSavingRate);

  if (saving < 20) return null;

  return {
    saving,
    reason: `At $${annualSpend.toLocaleString()}/yr, you qualify for pre-purchased credit discounts through Credex — typically 15–30% off retail.`,
    detail: `Credex sources overforecast AI credits from companies that pivoted or overprovisioned. At your spend level, a conservative 15% discount saves ~$${saving}/mo ($${saving * 12}/yr). Contact Credex to check current availability for ${TOOL_NAMES[entry.toolId]}.`,
  };
}

// ─── Optimal Check ───────────────────────────────────────────────────────────
/**
 * Returns true if spend is clearly efficient — correct tier, correct seats.
 */
export function isSpendOptimal(entry: ToolEntry, teamSize: number, useCase: UseCase): boolean {
  return (
    checkOversizedSeats(entry, teamSize) === null &&
    checkSameVendorDowngrade(entry, useCase) === null &&
    checkCrossToolAlternative(entry, useCase) === null
  );
}

// ─── Best Rule Selector ──────────────────────────────────────────────────────
/**
 * For a single tool entry, picks the highest-saving actionable recommendation.
 * Priority: reduce_seats > downgrade_tier > switch_tool > use_credits > optimal
 * Time: O(P+A×P) ≈ O(P) | Space: O(1)
 */
export function getBestRecommendation(
  entry: ToolEntry,
  teamSize: number,
  useCase: UseCase
): {
  recommendationType: RecommendationType;
  monthlySavings: number;
  reason: string;
  detail: string;
  targetPlanId?: string;
  targetToolId?: ToolId;
} {
  const seatsCheck = checkOversizedSeats(entry, teamSize);
  const downgradeCheck = checkSameVendorDowngrade(entry, useCase);
  const altCheck = checkCrossToolAlternative(entry, useCase);
  const creditsCheck = checkCreditsOpportunity(entry);

  // Collect all candidates and pick the highest-saving one
  const candidates: Array<{
    type: RecommendationType;
    saving: number;
    reason: string;
    detail: string;
    targetPlanId?: string;
    targetToolId?: ToolId;
  }> = [];

  if (seatsCheck) {
    candidates.push({
      type: 'reduce_seats',
      saving: seatsCheck.saving,
      reason: seatsCheck.reason,
      detail: seatsCheck.detail,
    });
  }
  if (downgradeCheck) {
    candidates.push({
      type: 'downgrade_tier',
      saving: downgradeCheck.saving,
      reason: downgradeCheck.reason,
      detail: downgradeCheck.detail,
      targetPlanId: downgradeCheck.targetPlanId,
    });
  }
  if (altCheck) {
    candidates.push({
      type: 'switch_tool',
      saving: altCheck.saving,
      reason: altCheck.reason,
      detail: altCheck.detail,
      targetToolId: altCheck.targetToolId,
      targetPlanId: altCheck.targetPlanId,
    });
  }
  if (creditsCheck) {
    candidates.push({
      type: 'use_credits',
      saving: creditsCheck.saving,
      reason: creditsCheck.reason,
      detail: creditsCheck.detail,
    });
  }

  if (candidates.length === 0) {
    return {
      recommendationType: 'optimal',
      monthlySavings: 0,
      reason: 'Your current plan and seat count are well-matched to your team size and use case.',
      detail: "You're getting good value here. No changes recommended at this time.",
    };
  }

  // Pick highest saving
  candidates.sort((a, b) => b.saving - a.saving);
  const best = candidates[0];

  return {
    recommendationType: best.type,
    monthlySavings: best.saving,
    reason: best.reason,
    detail: best.detail,
    targetPlanId: best.targetPlanId,
    targetToolId: best.targetToolId,
  };
}
