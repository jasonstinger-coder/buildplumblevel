-- Build Plumb Level â€” D1 schema stubs (directory + claim/apply)
-- Disciplines: architect/designer, engineer, GC/builder
-- Tech stacks & zone tags per agents brief

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS pros (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  firm_name TEXT NOT NULL,
  contact_name TEXT,
  email TEXT,
  phone TEXT,
  website TEXT,
  discipline TEXT NOT NULL CHECK (
    discipline IN (
      'architect',
      'residential_designer',
      'structural_engineer',
      'civil_engineer',
      'mep_engineer',
      'general_contractor',
      'design_build'
    )
  ),
  summary TEXT,
  city TEXT,
  county TEXT DEFAULT 'San Diego',
  license_type TEXT, -- CSLB / PE / AIA
  license_number TEXT,
  verified INTEGER NOT NULL DEFAULT 0,
  featured INTEGER NOT NULL DEFAULT 0,
  logo_url TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS pro_tech_stacks (
  pro_id TEXT NOT NULL REFERENCES pros(id) ON DELETE CASCADE,
  tech TEXT NOT NULL CHECK (
    tech IN (
      'revit_bim',
      'autocad_dwg',
      'bluebeam_studio',
      'procore',
      'buildertrend',
      'ai_mcp_ready'
    )
  ),
  PRIMARY KEY (pro_id, tech)
);

CREATE TABLE IF NOT EXISTS pro_specialties (
  pro_id TEXT NOT NULL REFERENCES pros(id) ON DELETE CASCADE,
  specialty TEXT NOT NULL CHECK (
    specialty IN (
      'adus',
      'custom_residential',
      'commercial_ti',
      'coastal_overlay',
      'hillside_canyon_slope',
      'wui_fire_zone',
      'design_build_ready'
    )
  ),
  PRIMARY KEY (pro_id, specialty)
);

CREATE TABLE IF NOT EXISTS preferred_collaborators (
  pro_id TEXT NOT NULL REFERENCES pros(id) ON DELETE CASCADE,
  collaborator_id TEXT NOT NULL REFERENCES pros(id) ON DELETE CASCADE,
  note TEXT,
  PRIMARY KEY (pro_id, collaborator_id),
  CHECK (pro_id != collaborator_id)
);

-- Claim existing listing OR apply to be listed
CREATE TABLE IF NOT EXISTS claim_applications (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('claim', 'apply')),
  target_pro_id TEXT REFERENCES pros(id) ON DELETE SET NULL,
  firm_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  website TEXT,
  discipline TEXT,
  license_type TEXT,
  license_number TEXT,
  tech_stacks_json TEXT, -- JSON array of tech keys
  specialties_json TEXT, -- JSON array of specialty keys
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'reviewing', 'approved', 'rejected')
  ),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  reviewed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_pros_discipline ON pros(discipline);
CREATE INDEX IF NOT EXISTS idx_pros_verified ON pros(verified);
CREATE INDEX IF NOT EXISTS idx_claim_status ON claim_applications(status);
CREATE INDEX IF NOT EXISTS idx_claim_kind ON claim_applications(kind);