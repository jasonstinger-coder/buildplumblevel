export type DisciplineGroup = 'all' | 'build' | 'plumb' | 'level'

export type TechFilter =
  | 'all'
  | 'revit'
  | 'autocad'
  | 'bluebeam'
  | 'procore'
  | 'buildertrend'
  | 'ai_mcp'

export type ZoneFilter = 'all' | 'adus' | 'coastal' | 'wui' | 'hillside'

export type Listing = {
  id: string
  slug: string
  firm_name: string
  contact_name?: string | null
  email?: string | null
  website?: string | null
  discipline: string
  discipline_group: 'build' | 'plumb' | 'level' | 'other'
  summary?: string | null
  city?: string | null
  county?: string | null
  license_type?: string | null
  license_number?: string | null
  verified?: number
  featured?: number
  tech_stacks: string[]
  specialties: string[]
}

export const DISCIPLINE_OPTIONS: { value: DisciplineGroup; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'build', label: 'Build / Design' },
  { value: 'plumb', label: 'Plumb / Structure' },
  { value: 'level', label: 'Level / Execution' },
]

export const TECH_OPTIONS: { value: TechFilter; label: string }[] = [
  { value: 'all', label: 'All tech' },
  { value: 'revit', label: 'Revit' },
  { value: 'autocad', label: 'AutoCAD' },
  { value: 'bluebeam', label: 'Bluebeam' },
  { value: 'procore', label: 'Procore' },
  { value: 'buildertrend', label: 'Buildertrend' },
  { value: 'ai_mcp', label: 'AI/MCP' },
]

export const ZONE_OPTIONS: { value: ZoneFilter; label: string }[] = [
  { value: 'all', label: 'All zones' },
  { value: 'adus', label: 'ADUs' },
  { value: 'coastal', label: 'Coastal Overlay' },
  { value: 'wui', label: 'WUI' },
  { value: 'hillside', label: 'Hillside' },
]

const DISCIPLINE_LABELS: Record<string, string> = {
  architect: 'Architect',
  residential_designer: 'Residential designer',
  structural_engineer: 'Structural engineer',
  civil_engineer: 'Civil engineer',
  mep_engineer: 'MEP engineer',
  general_contractor: 'General contractor',
  design_build: 'Design-build',
}

const TECH_LABELS: Record<string, string> = {
  revit_bim: 'Revit',
  autocad_dwg: 'AutoCAD',
  bluebeam_studio: 'Bluebeam',
  procore: 'Procore',
  buildertrend: 'Buildertrend',
  ai_mcp_ready: 'AI/MCP',
}

const ZONE_LABELS: Record<string, string> = {
  adus: 'ADUs',
  custom_residential: 'Custom residential',
  commercial_ti: 'Commercial TI',
  coastal_overlay: 'Coastal Overlay',
  hillside_canyon_slope: 'Hillside',
  wui_fire_zone: 'WUI',
  design_build_ready: 'Design-build ready',
}

export function labelDiscipline(value: string): string {
  return DISCIPLINE_LABELS[value] ?? value
}

export function labelTech(value: string): string {
  return TECH_LABELS[value] ?? value
}

export function labelZone(value: string): string {
  return ZONE_LABELS[value] ?? value
}

export function groupAccent(group: Listing['discipline_group']): string {
  if (group === 'build') return 'text-slate'
  if (group === 'plumb') return 'text-terracotta'
  if (group === 'level') return 'text-sage-deep'
  return 'text-slate-soft'
}

export async function fetchListings(filters: {
  discipline: DisciplineGroup
  tech: TechFilter
  zone: ZoneFilter
}): Promise<Listing[]> {
  const params = new URLSearchParams()
  if (filters.discipline !== 'all') params.set('discipline', filters.discipline)
  if (filters.tech !== 'all') params.set('tech', filters.tech)
  if (filters.zone !== 'all') params.set('zone', filters.zone)

  const qs = params.toString()
  const res = await fetch(`/api/listings${qs ? `?${qs}` : ''}`)
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null
    throw new Error(body?.error || `Directory request failed (${res.status})`)
  }
  const data = (await res.json()) as { listings?: Listing[]; pros?: Listing[] }
  return data.listings ?? data.pros ?? []
}
