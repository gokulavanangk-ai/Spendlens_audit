export type ToolId = string;
export type UseCase = 'coding' | 'writing' | 'data' | 'research' | 'mixed';

export interface Plan {
  id: string;
  toolId: ToolId;
  name: string;
  pricePerSeatPerMonth: number;
  minSeats?: number;
  maxSeats?: number;
  useCases: UseCase[];
  features: string[];
  sourcePricingPageUrl: string;
  verifiedDate: string;
}

export interface ToolEntry {
  toolId: ToolId;
  planId: string;
  seats: number;
  currentMonthlySpend: number;
}

export interface AuditInput {
  tools: ToolEntry[];
  teamSize: number;
  primaryUseCase: UseCase;
}

export type RecommendationType = 
  | { recommendation: 'optimal' }
  | { recommendation: 'downgrade' | 'switch', targetPlan: Plan };

export type ToolAuditResult = {
  toolId: string;
  currentMonthlySpend: number;
  monthlySavings: number;
  reason: string;           
  credexOpportunity: boolean; 
} & RecommendationType;

export interface AuditResult {
  perTool: ToolAuditResult[];
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  credexRelevant: boolean;  
  summary: string | null;
}
