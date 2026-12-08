-- 0003_add_lovelace_structural.sql
-- Founding verified Plumb listing: Lovelace Engineering, Inc.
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
  'listing-lovelace-engineering',
  'lovelace-engineering',
  'Lovelace Engineering, Inc.',
  'Plumb',
  'Structural Engineering (Residential, Custom Homes, Commercial & Retaining Walls)',
  'San Diego',
  '92121',
  'verified',
  'https://lovelaceeng.com',
  '(858) 535-9111',
  'info@lovelaceeng.com',
  '["AutoCAD","Revit","Bluebeam"]',
  '["Custom Homes","ADUs","Retaining Walls","Commercial TI"]',
  'Miles Lovelace, P.E.',
  '(858) 535-9111',
  'mlovelace@lovelaceeng.com',
  'Founding structural partner - provided initial 5 referral lists'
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
