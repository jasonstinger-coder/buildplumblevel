-- 0004_add_accurate_underground.sql
-- Unclaimed Level listing: Accurate Underground & Grading, Inc.
PRAGMA foreign_keys = ON;

INSERT INTO listings (
  id,
  slug,
  firm_name,
  discipline,
  specialty,
  city,
  zip,
  status,
  website_url,
  public_phone,
  public_email,
  tech_stack,
  zone_tags,
  contact_name,
  private_phone,
  private_email,
  it_opportunity_note
) VALUES (
  'listing-accurate-underground-grading',
  'accurate-underground-grading',
  'Accurate Underground & Grading, Inc.',
  'Level',
  'Septic Systems (OWTS), Underground Utilities & Site Grading',
  'Ramona',
  '92065',
  'unclaimed',
  NULL,
  NULL,
  NULL,
  NULL,
  '["Septic / OWTS", "Site Grading", "Rural County PDS", "Underground Utilities"]',
  'Kelly Roe',
  '(760) 789-8792',
  NULL,
  'Website live (accurateundergroundandgrading.com), fax 760-789-1242 - helpful on Descanso septic/OWTS'
)
ON CONFLICT(slug) DO UPDATE SET
  firm_name = excluded.firm_name,
  discipline = excluded.discipline,
  specialty = excluded.specialty,
  city = excluded.city,
  zip = excluded.zip,
  status = excluded.status,
  website_url = excluded.website_url,
  public_phone = excluded.public_phone,
  public_email = excluded.public_email,
  tech_stack = excluded.tech_stack,
  zone_tags = excluded.zone_tags,
  contact_name = excluded.contact_name,
  private_phone = excluded.private_phone,
  private_email = excluded.private_email,
  it_opportunity_note = excluded.it_opportunity_note,
  updated_at = datetime('now');
