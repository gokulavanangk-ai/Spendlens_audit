// ─── Use Cases ────────────────────────────────────────────────────────────────
export type UseCase = 'coding' | 'writing' | 'data' | 'research' | 'mixed';

// ─── Tool IDs ─────────────────────────────────────────────────────────────────
export type ToolId =
  | 'cursor'
  | 'github-copilot'
  | 'claude'
  | 'chatgpt'
  | 'anthropic-api'
  | 'openai-api'
  | 'gemini'
  | 'windsurf';

// ─── Plan ─────────────────────────────────────────────────────────────────────
export interface Plan {
  id: string;
  toolId: ToolId;
  name: string;
  /** USD per seat per month (0 = free) */
  pricePerSeatPerMonth: number;
  minSeats: number;
  maxSeats: number | null; // null = unlimited
  useCases: UseCase[];
  features: string[];
  sourcePricingPageUrl: string;
  /** ISO date string — when price was last verified */
  verifiedDate: string;
}

// ─── Tool Entry (user input) ──────────────────────────────────────────────────
export interface ToolEntry {
  toolId: ToolId;
  planId: string;
  seats: number;
  /** User-provided monthly spend (may differ from plan × seats due to discounts) */
  currentMonthlySpend: number;
}

// ─── Audit Input ──────────────────────────────────────────────────────────────
export interface AuditInput {
  tools: ToolEntry[];
  teamSize: number;
  primaryUseCase: UseCase;
}

// ─── Recommendation Types ─────────────────────────────────────────────────────
export type RecommendationType =
  | 'downgrade_tier'      // cheaper plan, same vendor
  | 'reduce_seats'        // too many seats for team
  | 'switch_tool'         // different tool, same capability
  | 'use_credits'         // buy through Credex
  | 'optimal';            // already efficient

// ─── Per-Tool Audit Result ────────────────────────────────────────────────────
export interface ToolAuditResult {
  toolId: ToolId;
  toolName: string;
  planName: string;
  currentMonthlySpend: number;
  recommendationType: RecommendationType;
  /** null when optimal */
  targetPlanId?: string;
  targetPlanName?: string;
  targetToolId?: ToolId;
  targetToolName?: string;
  monthlySavings: number;
  /** One-sentence, finance-literate justification */
  reason: string;
  /** Detailed explanation for UI */
  detail: string;
}

// ─── Full Audit Result ────────────────────────────────────────────────────────
export interface AuditResult {
  auditId?: string;
  slug?: string;
  input: AuditInput;
  perTool: ToolAuditResult[];
  totalMonthlySpend: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  /** Savings > $500/mo → surface Credex */
  credexRelevant: boolean;
  /** Already efficient spend */
  isOptimal: boolean;
  /** AI-generated or templated summary */
  summary?: string;
  createdAt?: string;
}

// ─── Lead ─────────────────────────────────────────────────────────────────────
export interface LeadPayload {
  auditId: string;
  email: string;
  companyName?: string;
  role?: string;
  teamSize?: number;
  monthlySavings: number;
  /** Honeypot field — must be empty */
  website?: string;
}

// ─── API Response Shapes ──────────────────────────────────────────────────────
export interface ApiAuditResponse {
  slug: string;
  result: AuditResult;
}

export interface ApiLeadResponse {
  success: boolean;
  message: string;
}

export interface ApiSummaryResponse {
  summary: string;
  isAiFallback: boolean;
}
