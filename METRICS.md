# Metrics

## North Star Metric
**Qualified Leads Generated (High-Savings Audits + Email Captured)**

**Why:** SpendLens is ultimately a lead-generation asset for Credex. DAU (Daily Active Users) is a vanity metric here because users only need to audit their stack once a quarter. "Total Audits Run" is good, but if nobody enters their email, Credex gains zero value. The North Star must be the exact intersection of user value (they ran the audit and wanted the report enough to give an email) and business value (the audit proved they have enough volume to buy Credex credits).

## 3 Input Metrics that drive the North Star
1. **Audit Completion Rate:** (Audits Completed / Unique Visitors). This measures the friction of the input form. If this drops below 30%, the form is too long or confusing.
2. **Email Capture Rate:** (Emails Submitted / Audits Completed). This measures the perceived value of the results page. If the savings feel "fake" or trivial, this number drops. Target is 20%.
3. **High-Savings Ratio:** (Audits >$500 savings / Total Audits). This measures the quality of our acquisition channels. If we are driving traffic from indie hackers, this ratio will be 1%. If we drive traffic from Series B VP Engs, this ratio will be 30%.

## What I'd instrument first
I would instrument the **Step Drop-off Rate** in the multi-step form using PostHog. 
- `step_1_viewed` → `step_2_viewed` → `step_3_viewed` → `audit_completed`. 
If 80% of users drop off at Step 2 (where they have to enter seat counts), I know immediately that the cognitive load of finding their current seat count is too high, and I need to add a "I'm not sure, estimate it for me" button.

## What number triggers a pivot decision
If the **High-Savings Ratio** stays below 5% for two consecutive weeks despite 1,000+ visitors. 
This would mean that our target audience (startups with massive AI waste) isn't the group clicking our links. At that point, pivoting away from a generic web tool and instead turning SpendLens into a gated, white-glove "AI Procurement Audit" service sold directly to CFOs would be necessary.
