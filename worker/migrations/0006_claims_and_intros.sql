-- Profile claim verification and project intro requests.
-- firm_id points at listings (the live directory), not the unused pros stub.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS claims (
  id TEXT PRIMARY KEY,
  firm_id TEXT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  contact_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  license_type TEXT NOT NULL CHECK (license_type IN ('AIA', 'PE', 'CSLB')),
  license_number TEXT NOT NULL,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_claims_firm ON claims(firm_id);
CREATE INDEX IF NOT EXISTS idx_claims_created ON claims(created_at);

CREATE TABLE IF NOT EXISTS project_intros (
  id TEXT PRIMARY KEY,
  firm_id TEXT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  project_address TEXT NOT NULL,
  scope TEXT NOT NULL,
  timeline TEXT NOT NULL,
  requester_name TEXT NOT NULL,
  requester_email TEXT NOT NULL,
  requester_phone TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_intros_firm ON project_intros(firm_id);
CREATE INDEX IF NOT EXISTS idx_intros_created ON project_intros(created_at);
