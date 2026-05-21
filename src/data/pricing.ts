import type { Plan, ToolId } from '@/types';

/**
 * Pricing data verified as of 2025-05-21.
 * Every figure traces to official vendor pricing pages — see PRICING_DATA.md.
 */
const VERIFIED_DATE = '2025-05-21';

export const PLANS: Plan[] = [
  // ── CURSOR ───────────────────────────────────────────────────────────────────
  {
    id: 'cursor-hobby',
    toolId: 'cursor',
    name: 'Hobby',
    pricePerSeatPerMonth: 0,
    minSeats: 1,
    maxSeats: 1,
    useCases: ['coding'],
    features: ['2000 completions/mo', 'Limited fast requests'],
    sourcePricingPageUrl: 'https://cursor.com/pricing',
    verifiedDate: VERIFIED_DATE,
  },
  {
    id: 'cursor-pro',
    toolId: 'cursor',
    name: 'Pro',
    pricePerSeatPerMonth: 20,
    minSeats: 1,
    maxSeats: null,
    useCases: ['coding'],
    features: ['Unlimited completions', '500 fast requests/mo', 'Claude 3.5 / GPT-4o'],
    sourcePricingPageUrl: 'https://cursor.com/pricing',
    verifiedDate: VERIFIED_DATE,
  },
  {
    id: 'cursor-business',
    toolId: 'cursor',
    name: 'Business',
    pricePerSeatPerMonth: 40,
    minSeats: 1,
    maxSeats: null,
    useCases: ['coding'],
    features: ['All Pro features', 'SSO', 'Centralized billing', 'Admin dashboard', 'Privacy mode'],
    sourcePricingPageUrl: 'https://cursor.com/pricing',
    verifiedDate: VERIFIED_DATE,
  },
  {
    id: 'cursor-enterprise',
    toolId: 'cursor',
    name: 'Enterprise',
    pricePerSeatPerMonth: 60,
    minSeats: 20,
    maxSeats: null,
    useCases: ['coding'],
    features: ['All Business features', 'Custom models', 'Dedicated support', 'SLA'],
    sourcePricingPageUrl: 'https://cursor.com/pricing',
    verifiedDate: VERIFIED_DATE,
  },

  // ── GITHUB COPILOT ───────────────────────────────────────────────────────────
  {
    id: 'copilot-individual',
    toolId: 'github-copilot',
    name: 'Individual',
    pricePerSeatPerMonth: 10,
    minSeats: 1,
    maxSeats: 1,
    useCases: ['coding'],
    features: ['Code completions', 'Chat in IDE', 'CLI assistance'],
    sourcePricingPageUrl: 'https://github.com/features/copilot/plans',
    verifiedDate: VERIFIED_DATE,
  },
  {
    id: 'copilot-business',
    toolId: 'github-copilot',
    name: 'Business',
    pricePerSeatPerMonth: 19,
    minSeats: 1,
    maxSeats: null,
    useCases: ['coding'],
    features: ['All Individual', 'Policy management', 'Audit logs', 'IP indemnity'],
    sourcePricingPageUrl: 'https://github.com/features/copilot/plans',
    verifiedDate: VERIFIED_DATE,
  },
  {
    id: 'copilot-enterprise',
    toolId: 'github-copilot',
    name: 'Enterprise',
    pricePerSeatPerMonth: 39,
    minSeats: 1,
    maxSeats: null,
    useCases: ['coding'],
    features: ['All Business', 'Repo-aware chat', 'PR summaries', 'Fine-tuned models'],
    sourcePricingPageUrl: 'https://github.com/features/copilot/plans',
    verifiedDate: VERIFIED_DATE,
  },

  // ── CLAUDE ───────────────────────────────────────────────────────────────────
  {
    id: 'claude-free',
    toolId: 'claude',
    name: 'Free',
    pricePerSeatPerMonth: 0,
    minSeats: 1,
    maxSeats: 1,
    useCases: ['writing', 'research', 'mixed'],
    features: ['Claude 3.5 Sonnet', 'Limited messages/day'],
    sourcePricingPageUrl: 'https://www.anthropic.com/pricing',
    verifiedDate: VERIFIED_DATE,
  },
  {
    id: 'claude-pro',
    toolId: 'claude',
    name: 'Pro',
    pricePerSeatPerMonth: 20,
    minSeats: 1,
    maxSeats: 1,
    useCases: ['coding', 'writing', 'research', 'mixed'],
    features: ['5x more usage', 'Claude 3 Opus access', 'Priority access'],
    sourcePricingPageUrl: 'https://www.anthropic.com/pricing',
    verifiedDate: VERIFIED_DATE,
  },
  {
    id: 'claude-max',
    toolId: 'claude',
    name: 'Max',
    pricePerSeatPerMonth: 100,
    minSeats: 1,
    maxSeats: 1,
    useCases: ['coding', 'writing', 'research', 'mixed'],
    features: ['20x more usage vs Pro', 'All models', 'Priority access'],
    sourcePricingPageUrl: 'https://www.anthropic.com/pricing',
    verifiedDate: VERIFIED_DATE,
  },
  {
    id: 'claude-team',
    toolId: 'claude',
    name: 'Team',
    pricePerSeatPerMonth: 30,
    minSeats: 5,
    maxSeats: null,
    useCases: ['coding', 'writing', 'research', 'data', 'mixed'],
    features: ['All Pro features', 'Team collaboration', 'Admin controls', 'Larger context'],
    sourcePricingPageUrl: 'https://www.anthropic.com/pricing',
    verifiedDate: VERIFIED_DATE,
  },
  {
    id: 'claude-enterprise',
    toolId: 'claude',
    name: 'Enterprise',
    pricePerSeatPerMonth: 60,
    minSeats: 10,
    maxSeats: null,
    useCases: ['coding', 'writing', 'research', 'data', 'mixed'],
    features: ['All Team features', 'SSO/SCIM', 'Custom retention', 'SLA'],
    sourcePricingPageUrl: 'https://www.anthropic.com/pricing',
    verifiedDate: VERIFIED_DATE,
  },
  {
    id: 'claude-api',
    toolId: 'claude',
    name: 'API (direct)',
    pricePerSeatPerMonth: 0, // usage-based, user enters actual spend
    minSeats: 1,
    maxSeats: null,
    useCases: ['coding', 'writing', 'research', 'data', 'mixed'],
    features: ['Pay per token', 'All models', 'No seat limits'],
    sourcePricingPageUrl: 'https://www.anthropic.com/pricing',
    verifiedDate: VERIFIED_DATE,
  },

  // ── CHATGPT ──────────────────────────────────────────────────────────────────
  {
    id: 'chatgpt-plus',
    toolId: 'chatgpt',
    name: 'Plus',
    pricePerSeatPerMonth: 20,
    minSeats: 1,
    maxSeats: 1,
    useCases: ['writing', 'research', 'mixed'],
    features: ['GPT-4o', 'DALL-E', 'Advanced data analysis', 'Plugins'],
    sourcePricingPageUrl: 'https://openai.com/chatgpt/pricing',
    verifiedDate: VERIFIED_DATE,
  },
  {
    id: 'chatgpt-team',
    toolId: 'chatgpt',
    name: 'Team',
    pricePerSeatPerMonth: 30,
    minSeats: 2,
    maxSeats: null,
    useCases: ['writing', 'research', 'data', 'mixed'],
    features: ['All Plus', 'Admin console', 'Data excluded from training', 'GPT-4o 32k'],
    sourcePricingPageUrl: 'https://openai.com/chatgpt/pricing',
    verifiedDate: VERIFIED_DATE,
  },
  {
    id: 'chatgpt-enterprise',
    toolId: 'chatgpt',
    name: 'Enterprise',
    pricePerSeatPerMonth: 60,
    minSeats: 10,
    maxSeats: null,
    useCases: ['writing', 'research', 'data', 'mixed'],
    features: ['All Team', 'SSO', 'Unlimited GPT-4', 'Advanced security', 'SLA'],
    sourcePricingPageUrl: 'https://openai.com/chatgpt/pricing',
    verifiedDate: VERIFIED_DATE,
  },
  {
    id: 'chatgpt-api',
    toolId: 'chatgpt',
    name: 'API (direct)',
    pricePerSeatPerMonth: 0, // usage-based
    minSeats: 1,
    maxSeats: null,
    useCases: ['coding', 'writing', 'research', 'data', 'mixed'],
    features: ['Pay per token', 'All models', 'Full API access'],
    sourcePricingPageUrl: 'https://openai.com/api/pricing',
    verifiedDate: VERIFIED_DATE,
  },

  // ── ANTHROPIC API (direct) ───────────────────────────────────────────────────
  {
    id: 'anthropic-api-payg',
    toolId: 'anthropic-api',
    name: 'Pay-as-you-go',
    pricePerSeatPerMonth: 0, // usage-based
    minSeats: 1,
    maxSeats: null,
    useCases: ['coding', 'writing', 'research', 'data', 'mixed'],
    features: ['Haiku / Sonnet / Opus', 'Pay per token', 'Batch API discounts (50%)'],
    sourcePricingPageUrl: 'https://www.anthropic.com/pricing',
    verifiedDate: VERIFIED_DATE,
  },

  // ── OPENAI API (direct) ──────────────────────────────────────────────────────
  {
    id: 'openai-api-payg',
    toolId: 'openai-api',
    name: 'Pay-as-you-go',
    pricePerSeatPerMonth: 0, // usage-based
    minSeats: 1,
    maxSeats: null,
    useCases: ['coding', 'writing', 'research', 'data', 'mixed'],
    features: ['GPT-4o / o1 / o3', 'Pay per token', 'Batch API (50% discount)'],
    sourcePricingPageUrl: 'https://openai.com/api/pricing',
    verifiedDate: VERIFIED_DATE,
  },

  // ── GEMINI ───────────────────────────────────────────────────────────────────
  {
    id: 'gemini-pro',
    toolId: 'gemini',
    name: 'Gemini Advanced (Pro)',
    pricePerSeatPerMonth: 21.99,
    minSeats: 1,
    maxSeats: 1,
    useCases: ['writing', 'research', 'mixed'],
    features: ['Gemini Ultra 1.0', 'Google Workspace integration', '2TB Drive'],
    sourcePricingPageUrl: 'https://one.google.com/about/plans',
    verifiedDate: VERIFIED_DATE,
  },
  {
    id: 'gemini-workspace',
    toolId: 'gemini',
    name: 'Gemini for Google Workspace',
    pricePerSeatPerMonth: 20,
    minSeats: 1,
    maxSeats: null,
    useCases: ['writing', 'research', 'data', 'mixed'],
    features: ['Gemini in Docs/Sheets/Slides/Gmail', 'Meet AI features'],
    sourcePricingPageUrl: 'https://workspace.google.com/intl/en/pricing/gemini/',
    verifiedDate: VERIFIED_DATE,
  },
  {
    id: 'gemini-api',
    toolId: 'gemini',
    name: 'API (Google AI Studio)',
    pricePerSeatPerMonth: 0, // usage-based
    minSeats: 1,
    maxSeats: null,
    useCases: ['coding', 'writing', 'research', 'data', 'mixed'],
    features: ['Gemini 1.5 Pro/Flash', 'Free tier available', 'Pay per token above free'],
    sourcePricingPageUrl: 'https://ai.google.dev/pricing',
    verifiedDate: VERIFIED_DATE,
  },

  // ── WINDSURF ─────────────────────────────────────────────────────────────────
  {
    id: 'windsurf-free',
    toolId: 'windsurf',
    name: 'Free',
    pricePerSeatPerMonth: 0,
    minSeats: 1,
    maxSeats: 1,
    useCases: ['coding'],
    features: ['5 user prompt credits/day', 'Cascade base flows', 'Tab autocomplete'],
    sourcePricingPageUrl: 'https://windsurf.com/pricing',
    verifiedDate: VERIFIED_DATE,
  },
  {
    id: 'windsurf-pro',
    toolId: 'windsurf',
    name: 'Pro',
    pricePerSeatPerMonth: 15,
    minSeats: 1,
    maxSeats: null,
    useCases: ['coding'],
    features: ['Unlimited Cascade flows', 'Priority models', '500 credits/mo included'],
    sourcePricingPageUrl: 'https://windsurf.com/pricing',
    verifiedDate: VERIFIED_DATE,
  },
  {
    id: 'windsurf-team',
    toolId: 'windsurf',
    name: 'Teams',
    pricePerSeatPerMonth: 35,
    minSeats: 3,
    maxSeats: null,
    useCases: ['coding'],
    features: ['All Pro', 'Centralized billing', 'Team analytics', 'SSO'],
    sourcePricingPageUrl: 'https://windsurf.com/pricing',
    verifiedDate: VERIFIED_DATE,
  },
];

/** Fast lookup: planId → Plan */
export const PLAN_MAP = new Map<string, Plan>(PLANS.map((p) => [p.id, p]));

/** Fast lookup: toolId → Plan[] */
export const PLANS_BY_TOOL = new Map<ToolId, Plan[]>();
for (const plan of PLANS) {
  const existing = PLANS_BY_TOOL.get(plan.toolId) ?? [];
  existing.push(plan);
  PLANS_BY_TOOL.set(plan.toolId, existing);
}

/** Human-readable tool names */
export const TOOL_NAMES: Record<ToolId, string> = {
  cursor: 'Cursor',
  'github-copilot': 'GitHub Copilot',
  claude: 'Claude',
  chatgpt: 'ChatGPT',
  'anthropic-api': 'Anthropic API',
  'openai-api': 'OpenAI API',
  gemini: 'Gemini',
  windsurf: 'Windsurf',
};

/** Cross-tool alternatives by use case (toolId → preferred alternatives) */
export const ALTERNATIVES: Partial<Record<ToolId, ToolId[]>> = {
  cursor: ['windsurf', 'github-copilot'],
  'github-copilot': ['cursor', 'windsurf'],
  windsurf: ['cursor', 'github-copilot'],
  claude: ['chatgpt'],
  chatgpt: ['claude'],
  'anthropic-api': ['openai-api'],
  'openai-api': ['anthropic-api'],
};

/** Credex monthly savings threshold — above this, surface the Credex CTA */
export const CREDEX_THRESHOLD_MONTHLY = 500;

/** Minimum annual spend for Credex credits to be worth it */
export const CREDEX_CREDITS_MIN_ANNUAL = 2000;
