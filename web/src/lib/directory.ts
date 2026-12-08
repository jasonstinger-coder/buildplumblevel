export type DisciplineTab = 'All' | 'Build' | 'Plumb' | 'Level'

export type ListingStatus = 'unclaimed' | 'verified' | 'featured'

export type Listing = {
  id: string
  slug: string
  firm_name: string
  discipline: 'Build' | 'Plumb' | 'Level' | string
  specialty?: string | null
  city?: string | null
  zip?: string | null
  status: ListingStatus | string
  website_url?: string | null
  public_phone?: string | null
  public_email?: string | null
  tech_stack: string[]
  zone_tags: string[]
  license_display?: string | null
}

export type HandoffSlotId =
  | 'build_architect'
  | 'plumb_structural'
  | 'plumb_civil_grading'
  | 'plumb_geotech'
  | 'plumb_dehq_owts'
  | 'level_gc'
  | 'level_site_underground_septic'

export type HandoffSlot = {
  id: HandoffSlotId
  pillar: 'Build' | 'Plumb' | 'Level'
  label: string
  firms: Listing[]
}

export type HandoffOptions = {
  count: number
  listings: Listing[]
  by_pillar: Record<'Build' | 'Plumb' | 'Level', Listing[]>
  slots: Record<HandoffSlotId, HandoffSlot>
  slot_order: HandoffSlotId[]
  reference_stacks: {
    descanso: {
      label: string
      project: {
        project_name: string
        jurisdiction: string
        timeline: string
      }
      selections: Partial<Record<HandoffSlotId, string>>
    }
  }
}

export const DISCIPLINE_TABS: DisciplineTab[] = ['All', 'Build', 'Plumb', 'Level']

export function isPublicContactVisible(status: string): boolean {
  return status === 'verified' || status === 'featured'
}

function normalizeListing(row: Listing): Listing {
  return {
    ...row,
    tech_stack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
    zone_tags: Array.isArray(row.zone_tags) ? row.zone_tags : [],
    license_display: row.license_display ?? null,
  }
}

export async function fetchListings(filters: {
  discipline: DisciplineTab
  q: string
}): Promise<Listing[]> {
  const params = new URLSearchParams()
  if (filters.discipline !== 'All') params.set('discipline', filters.discipline)
  if (filters.q.trim()) params.set('q', filters.q.trim())
  const qs = params.toString()
  const res = await fetch(`/api/listings${qs ? `?${qs}` : ''}`)
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null
    throw new Error(body?.error || `Directory request failed (${res.status})`)
  }
  const data = (await res.json()) as { listings?: Listing[] }
  return (data.listings ?? []).map(normalizeListing)
}

export async function fetchHandoffOptions(filters?: {
  region?: string
  q?: string
}): Promise<HandoffOptions> {
  const params = new URLSearchParams()
  if (filters?.region) params.set('region', filters.region)
  if (filters?.q?.trim()) params.set('q', filters.q.trim())
  const qs = params.toString()
  const res = await fetch(`/api/handoff/options${qs ? `?${qs}` : ''}`)
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null
    throw new Error(body?.error || `Handoff options failed (${res.status})`)
  }
  const data = (await res.json()) as HandoffOptions
  const listings = (data.listings ?? []).map(normalizeListing)
  const byId = new Map(listings.map((row) => [row.id, row]))
  const slots = Object.fromEntries(
    Object.entries(data.slots ?? {}).map(([id, slot]) => [
      id,
      {
        ...slot,
        firms: (slot.firms ?? [])
          .map((firm) => byId.get(firm.id) ?? normalizeListing(firm))
          .filter(Boolean),
      },
    ]),
  ) as Record<HandoffSlotId, HandoffSlot>

  return {
    ...data,
    listings,
    by_pillar: {
      Build: (data.by_pillar?.Build ?? []).map(normalizeListing),
      Plumb: (data.by_pillar?.Plumb ?? []).map(normalizeListing),
      Level: (data.by_pillar?.Level ?? []).map(normalizeListing),
    },
    slots,
    slot_order: data.slot_order ?? (Object.keys(slots) as HandoffSlotId[]),
  }
}
