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
}

export const DISCIPLINE_TABS: DisciplineTab[] = ['All', 'Build', 'Plumb', 'Level']

export function isPublicContactVisible(status: string): boolean {
  return status === 'verified' || status === 'featured'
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
  return (data.listings ?? []).map((row) => ({
    ...row,
    tech_stack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
    zone_tags: Array.isArray(row.zone_tags) ? row.zone_tags : [],
  }))
}
