import {
  handoffSlotsFor,
  isPublicContactVisible,
  primaryHandoffSlot,
  type HandoffSlotId,
  type Listing,
} from './directory'

const SLOT_LABEL: Record<HandoffSlotId, string> = {
  build_architect: 'Architect / Designer',
  plumb_structural: 'Structural',
  plumb_civil_grading: 'Civil / Grading',
  plumb_geotech: 'Geotech',
  plumb_dehq_owts: 'DEHQ OWTS',
  level_gc: 'General Contractor',
  level_site_underground_septic: 'Site / Underground / Septic',
}

const COMPLEMENT: Record<HandoffSlotId, HandoffSlotId[]> = {
  build_architect: ['plumb_structural', 'level_gc', 'plumb_civil_grading'],
  plumb_structural: ['build_architect', 'level_gc', 'plumb_geotech'],
  plumb_civil_grading: ['plumb_geotech', 'build_architect', 'level_gc'],
  plumb_geotech: ['plumb_structural', 'plumb_civil_grading', 'build_architect'],
  plumb_dehq_owts: ['level_site_underground_septic', 'plumb_geotech', 'build_architect'],
  level_gc: ['build_architect', 'plumb_structural', 'plumb_civil_grading'],
  level_site_underground_septic: ['plumb_dehq_owts', 'plumb_civil_grading', 'level_gc'],
}

const COASTAL =
  /la jolla|solana|encinitas|carlsbad|oceanside|coronado|del mar|cardiff|imperial beach|pacific beach|mission beach/

const WUI =
  /descanso|ramona|alpine|lakeside|julian|pine valley|campo|jacumba|boulevard|valley center|ranchita|poway|el cajon|santee|east county|wui|wildfire|fire zone|rural/

export type JurisdictionRow = {
  id: string
  label: string
  detail: string
}

export function disciplineEyebrow(listing: Listing): string {
  const specialty = (listing.specialty || '').toLowerCase()
  const slot = primaryHandoffSlot(listing)
  if (slot === 'plumb_structural' || /structural/.test(specialty)) return 'Structural engineering'
  if (slot === 'plumb_dehq_owts') return 'DEHQ OWTS & septic'
  if (slot === 'plumb_geotech' || /geotech|soils|geolog/.test(specialty)) return 'Geotechnical engineering'
  if (slot === 'plumb_civil_grading' || /civil|survey|planner/.test(specialty)) return 'Civil engineering'
  if (slot === 'level_site_underground_septic') return 'Site & underground'
  if (slot === 'level_gc' || listing.discipline === 'Level') return 'General contracting'
  if (/designer/.test(specialty) && !/architect/.test(specialty)) return 'Residential design'
  if (listing.discipline === 'Build') return 'Architecture'
  return String(listing.discipline || 'San Diego AECO')
}

export function primarySpecialty(listing: Listing): string {
  const raw = (listing.specialty || '').trim()
  if (!raw) return disciplineEyebrow(listing)
  const head = raw.split('(')[0]?.split('&')[0]?.trim()
  return head || raw
}

export function serviceAreaLine(listing: Listing): string {
  const city = (listing.city || 'San Diego County').trim()
  return `${city} · Serving all San Diego County`
}

export function licenseBadge(listing: Listing): string {
  if (listing.license_display) return listing.license_display
  if (listing.status === 'verified' || listing.status === 'featured') return 'License verified'
  return 'License pending claim'
}

export function statusBadge(listing: Listing): { label: string; tone: string } {
  if (listing.status === 'featured') {
    return { label: 'Featured', tone: 'border-terracotta/40 text-terracotta' }
  }
  if (listing.status === 'verified') {
    return { label: 'Verified', tone: 'border-sage/50 text-sage-deep' }
  }
  return { label: 'Unclaimed', tone: 'border-slate/25 text-slate-soft' }
}

export function yearsBadge(listing: Listing): string {
  if (listing.status === 'unclaimed') return 'San Diego tenure on claim'
  return 'San Diego County practice'
}

export function aboutCopy(listing: Listing): { lede: string; scope: string[] } {
  const eyebrow = disciplineEyebrow(listing)
  const city = listing.city || 'San Diego County'
  const specialty = listing.specialty || eyebrow
  const lede = isPublicContactVisible(listing.status)
    ? `${listing.firm_name} is a verified San Diego practice in ${eyebrow}, based in ${city}. ${specialty} work is scoped here so the first handoff — drawings, jurisdiction, and adjacent trades — starts from a shared sheet instead of a cold introduction.`
    : `${listing.firm_name} is listed as a San Diego County practice in ${eyebrow}, based in ${city}, focused on ${specialty}. This seeded profile uses a standard scope note until the firm claims the listing and publishes its own project narrative.`

  const slot = primaryHandoffSlot(listing)
  const scope =
    slot === 'build_architect'
      ? [
          'Floor plans, elevations, and site layout ready for engineering markup',
          'Coordination with structural, civil, and the builder before permit',
          'City DSD and County PDS drawing conventions for residential work',
        ]
      : slot === 'plumb_structural'
        ? [
            'Site-specific foundation and lateral packages',
            'Coordination with architectural backgrounds and Title 24',
            'Calc sets formatted for City DSD and County PDS intake',
          ]
        : slot === 'plumb_civil_grading'
          ? [
              'Plot plans, grading, and drainage coordinated with architecture',
              'Survey tie-in for setbacks, easements, and finished floor',
              'County PDS and city right-of-way notes called out early',
            ]
          : slot === 'plumb_geotech'
            ? [
                'Soils / geologic investigation scoped to the structure',
                'Foundation recommendations the structural engineer can use',
                'Hillside, coastal bluff, and poor-soils flags before design locks',
              ]
            : slot === 'plumb_dehq_owts'
              ? [
                  'Percolation testing and OWTS design for County DEHQ',
                  'Septic clearance sequenced before foundation',
                  'Rural and mountain parcels where sewer is not available',
                ]
              : slot === 'level_site_underground_septic'
                ? [
                    'Site grading, underground utilities, and septic installation',
                    'Field coordination with the OWTS designer and civil set',
                    'Trench, tank, and drainage work sequenced to the permit set',
                  ]
                : [
                    'Bidding and building from a coordinated permit set',
                    'Field questions routed back to architect and engineer',
                    'San Diego residential new build and structural remodel',
                  ]

  return { lede, scope }
}

export function techStackPills(listing: Listing): { tags: string[]; isDefault: boolean } {
  if (listing.tech_stack.length > 0) {
    return { tags: listing.tech_stack, isDefault: false }
  }
  const slot = primaryHandoffSlot(listing)
  const tags =
    slot === 'build_architect'
      ? ['Revit', 'AutoCAD DWG', 'Bluebeam Studio', 'PDF sheet sets']
      : slot === 'plumb_structural'
        ? ['AutoCAD', 'Revit', 'Bluebeam', 'PDF calc sets']
        : slot === 'plumb_civil_grading'
          ? ['AutoCAD Civil 3D', 'AutoCAD DWG', 'Bluebeam']
          : slot === 'plumb_geotech'
            ? ['Boring logs', 'AutoCAD', 'PDF reports']
            : slot === 'plumb_dehq_owts'
              ? ['DEHQ OWTS forms', 'AutoCAD', 'Percolation logs']
              : slot === 'level_site_underground_septic'
                ? ['Field markups', 'Bluebeam', 'As-built sketches']
                : ['Bluebeam', 'Procore', 'PDF plan sets']
  return { tags, isDefault: true }
}

export function jurisdictionExperience(listing: Listing): JurisdictionRow[] {
  const city = (listing.city || '').toLowerCase()
  const specialty = (listing.specialty || '').toLowerCase()
  const zones = listing.zone_tags.map((tag) => tag.toLowerCase()).join(' ')
  const blob = `${city} ${specialty} ${zones}`
  const countyWide = true
  const rows: JurisdictionRow[] = []

  if (countyWide || /county|pds|unincorporated/.test(blob) || !/^san diego$/.test(city)) {
    rows.push({
      id: 'pds',
      label: 'County of San Diego PDS',
      detail: 'Grading, plot plan, and residential intake outside the city counter.',
    })
  }

  if (
    countyWide ||
    /san diego|la jolla/.test(city) ||
    /dsd|city of san diego/.test(blob)
  ) {
    rows.push({
      id: 'dsd',
      label: 'City of San Diego DSD',
      detail: 'Development Services pathways, including ADU and remodel submittals.',
    })
  }

  if (WUI.test(blob) || primaryHandoffSlot(listing) === 'plumb_dehq_owts') {
    rows.push({
      id: 'wui',
      label: 'WUI Fire Zones',
      detail: 'Wildland-urban interface and fuel-modification notes on rural parcels.',
    })
  }

  if (COASTAL.test(blob) || /coastal/.test(zones)) {
    rows.push({
      id: 'coastal',
      label: 'Coastal Overlay',
      detail: 'Coastal city and overlay constraints called out before design locks.',
    })
  }

  if (/owts|septic|percolation|dehq/.test(blob)) {
    rows.push({
      id: 'dehq',
      label: 'DEHQ OWTS',
      detail: 'Onsite wastewater clearance before foundation where sewer is unavailable.',
    })
  }

  return rows
}

export function turnaroundCallout(listing: Listing): { metric: string; detail: string } {
  const slot = primaryHandoffSlot(listing)
  if (slot === 'plumb_structural') {
    return {
      metric: '10–15 days',
      detail: 'Typical calc set once architectural backgrounds are complete.',
    }
  }
  if (slot === 'build_architect') {
    return {
      metric: '2–4 weeks',
      detail: 'Typical schematic through design-development coordination.',
    }
  }
  if (slot === 'plumb_civil_grading') {
    return {
      metric: '3–5 weeks',
      detail: 'Typical grading and plot-plan coordination with the architect.',
    }
  }
  if (slot === 'plumb_geotech') {
    return {
      metric: '2–3 weeks',
      detail: 'Typical after site access and the boring schedule are set.',
    }
  }
  if (slot === 'plumb_dehq_owts') {
    return {
      metric: '2–4 weeks',
      detail: 'Perc season and DEHQ review windows move this range.',
    }
  }
  if (slot === 'level_site_underground_septic') {
    return {
      metric: 'Field scheduled',
      detail: 'Typical once the OWTS and civil set are permitted.',
    }
  }
  return {
    metric: '1–2 weeks',
    detail: 'Typical bid turnaround on a coordinated permit set.',
  }
}

export function youtubeId(url?: string | null): string | null {
  if (!url) return null
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.replace(/^www\./, '')
    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0]
      return id || null
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname.startsWith('/embed/')) {
        return parsed.pathname.split('/')[2] || null
      }
      if (parsed.pathname.startsWith('/shorts/')) {
        return parsed.pathname.split('/')[2] || null
      }
      return parsed.searchParams.get('v')
    }
  } catch {
    return null
  }
  return null
}

export function fieldVideoUrl(listing: Listing): string | null {
  const candidates = [listing.website_url]
  for (const candidate of candidates) {
    if (youtubeId(candidate)) return candidate || null
  }
  return null
}

export type CollaboratorCard = {
  slotId: HandoffSlotId
  slotLabel: string
  firm: Listing
}

export function preferredCollaborators(listing: Listing, firms: Listing[]): CollaboratorCard[] {
  const slot = primaryHandoffSlot(listing) ?? 'build_architect'
  const targets = COMPLEMENT[slot]
  const used = new Set<string>([listing.id])
  const cards: CollaboratorCard[] = []
  for (const target of targets) {
    const match = firms.find(
      (firm) => !used.has(firm.id) && handoffSlotsFor(firm).includes(target),
    )
    if (!match) continue
    used.add(match.id)
    cards.push({ slotId: target, slotLabel: SLOT_LABEL[target], firm: match })
  }
  return cards
}

export function specMarkdown(
  listing: Listing,
  collaborators: CollaboratorCard[],
): string {
  const tech = techStackPills(listing)
  const jurisdictions = jurisdictionExperience(listing)
  const turnaround = turnaroundCallout(listing)
  const about = aboutCopy(listing)
  const contact = isPublicContactVisible(listing.status)
    ? [
        `- Phone: ${listing.public_phone || 'Not listed'}`,
        `- Email: ${listing.public_email || 'Not listed'}`,
        `- Website: ${listing.website_url || 'Not listed'}`,
      ]
    : ['- Contact: gated until this firm claims the listing']

  const lines = [
    `# ${listing.firm_name} — Handoff Spec Sheet`,
    '',
    `**Discipline:** ${disciplineEyebrow(listing)}`,
    `**Specialty:** ${listing.specialty || primarySpecialty(listing)}`,
    `**Service area:** ${serviceAreaLine(listing)}`,
    `**Status:** ${statusBadge(listing).label}`,
    `**License:** ${licenseBadge(listing)}`,
    ...contact,
    '',
    '## About & scope',
    '',
    about.lede,
    '',
    ...about.scope.map((item) => `- ${item}`),
    '',
    '## Tech stack & CAD standards',
    '',
    ...tech.tags.map((tag) => `- ${tag}`),
    tech.isDefault
      ? '_Directory baseline for this specialty until the firm publishes its CAD standards._'
      : '_Published by the firm on its verified listing._',
    '',
    '## San Diego jurisdiction experience',
    '',
    ...jurisdictions.map((row) => `- [x] ${row.label} — ${row.detail}`),
    '',
    '## Typical turnaround',
    '',
    `**${turnaround.metric}.** ${turnaround.detail}`,
    '',
    '## Preferred collaborators',
    '',
  ]

  if (collaborators.length === 0) {
    lines.push('_None matched in the current directory._')
  } else {
    for (const card of collaborators) {
      lines.push(`- ${card.slotLabel}: ${card.firm.firm_name} (${card.firm.city || 'San Diego'})`)
    }
  }

  lines.push(
    '',
    '_Generated by Build Plumb Level from the live San Diego directory. Unclaimed contact details stay gated._',
    '',
  )
  return lines.join('\n')
}

export function specJson(listing: Listing, collaborators: CollaboratorCard[]): string {
  const tech = techStackPills(listing)
  return JSON.stringify(
    {
      firm_name: listing.firm_name,
      slug: listing.slug,
      id: listing.id,
      discipline: listing.discipline,
      discipline_label: disciplineEyebrow(listing),
      specialty: listing.specialty,
      city: listing.city,
      service_area: serviceAreaLine(listing),
      status: listing.status,
      license: licenseBadge(listing),
      tech_stack: tech.tags,
      tech_stack_is_directory_baseline: tech.isDefault,
      jurisdictions: jurisdictionExperience(listing).map((row) => row.label),
      typical_turnaround: turnaroundCallout(listing),
      preferred_collaborators: collaborators.map((card) => ({
        role: card.slotLabel,
        slug: card.firm.slug,
        firm_name: card.firm.firm_name,
      })),
      contact: isPublicContactVisible(listing.status)
        ? {
            phone: listing.public_phone,
            email: listing.public_email,
            website: listing.website_url,
          }
        : null,
    },
    null,
    2,
  )
}

export function downloadText(filename: string, contents: string, mime: string) {
  const blob = new Blob([contents], { type: mime })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
