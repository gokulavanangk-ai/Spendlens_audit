-- audits: stores every completed audit (public data, no PII)
CREATE TABLE audits (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        TEXT UNIQUE NOT NULL,  -- short public URL slug
  input       JSONB NOT NULL,        -- tool selections (no email/company)
  result      JSONB NOT NULL,        -- audit results
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- leads: PII stored separately, linked to audit
CREATE TABLE leads (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_id      UUID REFERENCES audits(id),
  email         TEXT NOT NULL,
  company_name  TEXT,
  role          TEXT,
  team_size     INT,
  monthly_savings NUMERIC,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- RLS: audits table is public read, leads table is service-role only
ALTER TABLE audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read audits" ON audits FOR SELECT USING (true);
CREATE POLICY "Service role only" ON leads USING (auth.role() = 'service_role');

-- Indexes
CREATE INDEX idx_audits_slug ON audits(slug);
CREATE INDEX idx_leads_audit_id ON leads(audit_id);
CREATE INDEX idx_leads_email ON leads(email);
