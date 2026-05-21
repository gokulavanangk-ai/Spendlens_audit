export const CONFIG = {
  // Audit Engine
  OVERSIZED_PLAN_BUFFER: 1.2, // 20% buffer for planned hiring and seat provisioning lag
  CREDEX_SAVINGS_THRESHOLD_MONTHLY: 500, // Surface Credex if savings exceed this amount
  MINIMUM_CROSS_TOOL_SAVING: 10, // Avoid recommending switches for trivial amounts

  // Rate Limiting
  RATE_LIMIT: {
    AUDIT_MAX_REQUESTS: 10,
    AUDIT_WINDOW_MS: 3600 * 1000, // 1 hour
    LEADS_MAX_REQUESTS: 3,
    LEADS_WINDOW_MS: 3600 * 1000, // 1 hour
  },

  // Anthropic API
  SUMMARY_TIMEOUT_MS: 5000,
};
