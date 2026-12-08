-- Applications from firms that are not yet seeded in the directory.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS firm_applications (
  id TEXT PRIMARY KEY,
  firm_name TEXT NOT NULL,
  discipline TEXT NOT NULL CHECK (discipline IN ('Build', 'Plumb', 'Level')),
  city TEXT NOT NULL,
  license_type TEXT NOT NULL CHECK (license_type IN ('AIA', 'PE', 'CSLB')),
  license_number TEXT NOT NULL,
  website TEXT NOT NULL,
  tech_stack TEXT,
  contact_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_firm_applications_created
  ON firm_applications(created_at);
