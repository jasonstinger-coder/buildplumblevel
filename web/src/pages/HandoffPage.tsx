import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from '../lib/router'
import { PageShell } from '../components/PageShell'
import { UtilityHero } from '../components/UtilityHero'
import {
  HANDOFF_PACKET_KEY,
  fetchHandoffOptions,
  isPublicContactVisible,
  primaryHandoffSlot,
  profilePath,
  type HandoffOptions,
  type HandoffSlotId,
  type Listing,
} from '../lib/directory'

const STORAGE_KEY = HANDOFF_PACKET_KEY

type JurisdictionId =
  | 'unincorporated-county'
  | 'city-dsd'
  | 'detached-adu-garage'
  | 'remodel-structural'

type TimelineId =
  | 'pre-design'
  | 'schematic'
  | 'permit-ready'
  | 'under-construction'

type ProjectMeta = {
  projectName: string
  parcel: string
  jurisdiction: JurisdictionId | ''
  timeline: TimelineId | ''
}

type SlotSelection = Partial<Record<HandoffSlotId, string>>

const JURISDICTIONS: { id: JurisdictionId; label: string; hint: string }[] = [
  {
    id: 'unincorporated-county',
    label: 'Unincorporated County (PDS / DEHQ)',
    hint: 'County grading + OWTS before foundation when septic applies.',
  },
  {
    id: 'city-dsd',
    label: 'City of San Diego (DSD)',
    hint: 'City Development Services counter and ADU pathways.',
  },
  {
    id: 'detached-adu-garage',
    label: 'Detached ADU / Garage Conversion',
    hint: 'Utility laterals, parking, and setback checks early.',
  },
  {
    id: 'remodel-structural',
    label: 'Remodel / Structural Addition',
    hint: 'Load path, beam, and existing-condition survey first.',
  },
]

const TIMELINES: { id: TimelineId; label: string }[] = [
  { id: 'pre-design', label: 'Pre-design / feasibility' },
  { id: 'schematic', label: 'Schematic / early engineering' },
  { id: 'permit-ready', label: 'Permit package' },
  { id: 'under-construction', label: 'Under construction / RFI phase' },
]

const PILLAR_SECTIONS: {
  pillar: 'Build' | 'Plumb' | 'Level'
  tone: string
  slots: HandoffSlotId[]
}[] = [
  {
    pillar: 'Build',
    tone: 'border-slate/25',
    slots: ['build_architect'],
  },
  {
    pillar: 'Plumb',
    tone: 'border-terracotta/35',
    slots: [
      'plumb_structural',
      'plumb_civil_grading',
      'plumb_geotech',
      'plumb_dehq_owts',
    ],
  },
  {
    pillar: 'Level',
    tone: 'border-sage/40',
    slots: ['level_gc', 'level_site_underground_septic'],
  },
]

const EMPTY_META: ProjectMeta = {
  projectName: '',
  parcel: '',
  jurisdiction: '',
  timeline: '',
}

function readStoredState(): { meta: ProjectMeta; selections: SlotSelection } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { meta: EMPTY_META, selections: {} }
    const parsed = JSON.parse(raw) as {
      meta?: ProjectMeta
      selections?: SlotSelection
    }
    return {
      meta: { ...EMPTY_META, ...(parsed.meta ?? {}) },
      selections: parsed.selections ?? {},
    }
  } catch {
    return { meta: EMPTY_META, selections: {} }
  }
}

function applyQueryToMeta(meta: ProjectMeta): ProjectMeta {
  const params = new URLSearchParams(window.location.search)
  const next = { ...meta }
  const projectName = params.get('project') || params.get('project_name')
  const parcel = params.get('parcel')
  const jurisdiction = params.get('jurisdiction')
  const timeline = params.get('timeline') || params.get('stage')
  if (projectName) next.projectName = projectName
  if (parcel) next.parcel = parcel
  if (
    jurisdiction === 'unincorporated-county' ||
    jurisdiction === 'city-dsd' ||
    jurisdiction === 'detached-adu-garage' ||
    jurisdiction === 'remodel-structural'
  ) {
    next.jurisdiction = jurisdiction
  }
  if (
    timeline === 'pre-design' ||
    timeline === 'schematic' ||
    timeline === 'permit-ready' ||
    timeline === 'under-construction'
  ) {
    next.timeline = timeline
  }
  return next
}

function syncQuery(meta: ProjectMeta) {
  const url = new URL(window.location.href)
  const setOrDelete = (key: string, value: string) => {
    if (value) url.searchParams.set(key, value)
    else url.searchParams.delete(key)
  }
  setOrDelete('project', meta.projectName.trim())
  setOrDelete('parcel', meta.parcel.trim())
  setOrDelete('jurisdiction', meta.jurisdiction)
  setOrDelete('timeline', meta.timeline)
  window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
}

function statusBadge(status: string): { label: string; className: string } {
  if (status === 'verified' || status === 'featured') {
    return {
      label: 'Verified Founding Partner',
      className: 'border-terracotta/40 bg-terracotta/10 text-terracotta-deep',
    }
  }
  return {
    label: 'Unclaimed',
    className: 'border-slate/25 bg-white/50 text-slate-soft',
  }
}

function jurisdictionLabel(id: JurisdictionId | ''): string {
  return JURISDICTIONS.find((item) => item.id === id)?.label || 'Not set'
}

function timelineLabel(id: TimelineId | ''): string {
  return TIMELINES.find((item) => item.id === id)?.label || 'Not set'
}

const DSD_PERMIT_SHEET = {
  preview: '/permits/SD-ADU-PERMIT-SHEET.png',
  pdf: '/permits/SD-ADU-PERMIT-SHEET.pdf',
  png: '/permits/SD-ADU-PERMIT-SHEET.png',
  dwg: '/permits/SD-ADU-PERMIT-SHEET.dwg',
} as const

function DsdPermitSheet({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const onLight = tone === 'light'
  const buttonClass = onLight
    ? 'border border-slate/20 bg-white px-4 py-2.5 text-sm font-semibold text-slate-deep transition hover:border-terracotta hover:text-terracotta'
    : 'border border-slate/20 bg-white px-4 py-2.5 text-sm font-semibold text-slate-deep transition hover:border-terracotta hover:text-terracotta'
  return (
    <div
      className={
        onLight
          ? 'mt-6 border border-slate/15 bg-white/80 p-4 sm:p-5'
          : 'mb-8 border border-paper/20 bg-paper p-4 text-slate-deep sm:p-5'
      }
    >
      <p className="font-mono text-[0.7rem] tracking-[0.22em] text-slate-soft uppercase">
        City of San Diego DSD
      </p>
      <h3 className="mt-2 font-display text-xl font-semibold text-slate-deep">
        Permit sheet preview
      </h3>
      <p className="mt-2 max-w-2xl text-sm text-slate-mid">
        Sheet A101, 36 by 24 inches, 1 inch = 8 ft. Preliminary site plan from the
        SD ADU drawing.
      </p>
      <img
        src={DSD_PERMIT_SHEET.preview}
        alt="City of San Diego DSD ADU permit sheet A101"
        className="mt-4 w-full border border-slate/15 bg-white"
      />
      <div className="mt-4 flex flex-wrap gap-3">
        <a className={buttonClass} href={DSD_PERMIT_SHEET.pdf} download="SD-ADU-PERMIT-SHEET.pdf">
          Download PDF
        </a>
        <a className={buttonClass} href={DSD_PERMIT_SHEET.png} download="SD-ADU-PERMIT-SHEET.png">
          Download PNG
        </a>
        <a className={buttonClass} href={DSD_PERMIT_SHEET.dwg} download="SD-ADU-PERMIT-SHEET.dwg">
          Download DWG
        </a>
      </div>
    </div>
  )
}

function contactLines(listing: Listing): { phone: string; email: string } {
  if (!isPublicContactVisible(listing.status)) {
    return {
      phone: 'Contact gated until the firm links its website',
      email: 'Contact gated until the firm links its website',
    }
  }
  return {
    phone: listing.public_phone?.trim() || 'Not listed',
    email: listing.public_email?.trim() || 'Not listed',
  }
}

function buildMarkdown(
  meta: ProjectMeta,
  roster: { slotLabel: string; listing: Listing }[],
  checklist: string[],
): string {
  const lines = [
    '# Build Plumb Level — Handoff Brief',
    '',
    `**Project:** ${meta.projectName.trim() || 'Untitled project'}`,
    `**Parcel / address:** ${meta.parcel.trim() || 'Not set'}`,
    `**Jurisdiction:** ${jurisdictionLabel(meta.jurisdiction)}`,
    `**Timeline / stage:** ${timelineLabel(meta.timeline)}`,
    '',
    '## Team roster',
  ]

  if (roster.length === 0) {
    lines.push('', '_No firms selected yet._')
  } else {
    for (const row of roster) {
      const contact = contactLines(row.listing)
      const badge = statusBadge(row.listing.status).label
      lines.push(
        '',
        `### ${row.slotLabel} — ${row.listing.firm_name}`,
        `- Specialty: ${row.listing.specialty || '—'}`,
        `- City: ${row.listing.city || '—'}`,
        `- License: ${row.listing.license_display || '—'}`,
        `- Phone: ${contact.phone}`,
        `- Email: ${contact.email}`,
        `- Status: ${badge}`,
      )
    }
  }

  if (meta.jurisdiction === 'city-dsd') {
    lines.push(
      '',
      '## City of San Diego DSD permit sheet',
      '- Preview: /permits/SD-ADU-PERMIT-SHEET.png',
      '- PDF: /permits/SD-ADU-PERMIT-SHEET.pdf',
      '- PNG: /permits/SD-ADU-PERMIT-SHEET.png',
      '- DWG: /permits/SD-ADU-PERMIT-SHEET.dwg',
    )
  }

  lines.push('', '## Jurisdiction checklist')
  for (const item of checklist) lines.push(`- [ ] ${item}`)
  lines.push(
    '',
    '_Generated by Build Plumb Level. Directory contacts for unclaimed listings stay gated until the firm links its website._',
  )
  return lines.join('\n')
}

export function HandoffPage() {
  const [meta, setMeta] = useState<ProjectMeta>(EMPTY_META)
  const [selections, setSelections] = useState<SlotSelection>({})
  const [options, setOptions] = useState<HandoffOptions | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const [hydrated, setHydrated] = useState(false)
  const [focusSlot, setFocusSlot] = useState<HandoffSlotId | null>(null)
  const firmQueryApplied = useRef(false)

  useEffect(() => {
    const stored = readStoredState()
    const nextMeta = applyQueryToMeta(stored.meta)
    setMeta(nextMeta)
    setSelections(stored.selections)
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ meta, selections }),
    )
    syncQuery(meta)
  }, [meta, selections, hydrated])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    fetchHandoffOptions()
      .then((data) => {
        if (cancelled) return
        setOptions(data)
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'Failed to load firms')
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!options || firmQueryApplied.current) return
    firmQueryApplied.current = true
    const params = new URLSearchParams(window.location.search)
    const firm = params.get('firm')
    if (firm) {
      const listing = options.listings.find((row) => row.slug === firm || row.id === firm)
      const slot = listing ? primaryHandoffSlot(listing) : null
      if (listing && slot) {
        setSelections((prev) => ({ ...prev, [slot]: listing.slug }))
      }
    }
    const requested = params.get('slot')
    const known = options.slot_order.includes(requested as HandoffSlotId)
    if (requested && known) {
      const slotId = requested as HandoffSlotId
      setFocusSlot(slotId)
      requestAnimationFrame(() => {
        document.getElementById(`handoff-slot-${slotId}`)?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        })
      })
    }
  }, [options])

  const listingsBySlug = useMemo(() => {
    const map = new Map<string, Listing>()
    for (const listing of options?.listings ?? []) map.set(listing.slug, listing)
    return map
  }, [options])

  const roster = useMemo(() => {
    if (!options) return [] as { slotId: HandoffSlotId; slotLabel: string; listing: Listing }[]
    const rows: { slotId: HandoffSlotId; slotLabel: string; listing: Listing }[] = []
    for (const slotId of options.slot_order) {
      const slug = selections[slotId]
      if (!slug) continue
      const listing = listingsBySlug.get(slug)
      if (!listing) continue
      rows.push({
        slotId,
        slotLabel: options.slots[slotId]?.label || slotId,
        listing,
      })
    }
    return rows
  }, [options, selections, listingsBySlug])

  const highlightOwts = meta.jurisdiction === 'unincorporated-county'

  const checklist = useMemo(() => {
    const items = [
      'Confirm jurisdiction counter and intake pathway before first submittal',
      'Align architect ↔ engineer ↔ GC deliverables and file formats',
      'Capture soils / survey needs for slope, coastal, or poor soils',
    ]
    if (
      meta.jurisdiction === 'unincorporated-county' ||
      meta.jurisdiction === 'detached-adu-garage'
    ) {
      items.unshift(
        'County DEHQ OWTS / septic clearance before foundation when applicable',
        'WUI / fuel modification notes for wildfire-prone parcels',
        'PDS grading and drainage package coordination',
      )
    }
    if (meta.jurisdiction === 'city-dsd') {
      items.unshift('City of San Diego DSD submittal checklist and ADU pathway review')
    }
    if (meta.jurisdiction === 'remodel-structural') {
      items.unshift('Existing structure as-builts / load path review before demo')
    }
    return items
  }, [meta.jurisdiction])

  const markdown = useMemo(
    () => buildMarkdown(meta, roster, checklist),
    [meta, roster, checklist],
  )

  function updateMeta<K extends keyof ProjectMeta>(key: K, value: ProjectMeta[K]) {
    setMeta((prev) => ({ ...prev, [key]: value }))
  }

  function selectFirm(slotId: HandoffSlotId, slug: string) {
    setSelections((prev) => {
      const next = { ...prev }
      if (!slug) delete next[slotId]
      else next[slotId] = slug
      return next
    })
  }

  function loadDescansoStack() {
    const stack = options?.reference_stacks.descanso
    if (!stack) return
    setMeta({
      projectName: stack.project.project_name,
      parcel: 'Descanso / Mountain East County',
      jurisdiction: 'unincorporated-county',
      timeline: (stack.project.timeline as TimelineId) || 'pre-design',
    })
    setSelections({ ...stack.selections })
  }

  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(markdown)
      setCopyState('copied')
      window.setTimeout(() => setCopyState('idle'), 2000)
    } catch {
      setCopyState('failed')
      window.setTimeout(() => setCopyState('idle'), 2500)
    }
  }

  return (
    <PageShell>
      <div className="print:hidden">
        <UtilityHero
          eyebrow="Project tools · Live D1 team packet"
          title="Assemble the handoff team."
          lede="Pick Build, Plumb, and Level partners from the live San Diego directory, lock jurisdiction notes, and export a one-page brief your PE and GC can actually use."
          actions={
            <>
              <button
                type="button"
                onClick={loadDescansoStack}
                className="bg-slate px-5 py-3 text-sm font-semibold text-paper transition hover:bg-slate-deep disabled:opacity-50"
                disabled={!options}
              >
                Load Descanso Reference Stack
              </button>
              <Link
                to="/adu-guide#permit-matrix"
                className="border border-slate/30 px-5 py-3 text-sm font-semibold text-slate transition hover:border-terracotta hover:text-terracotta"
              >
                Jurisdiction cheat sheet
              </Link>
            </>
          }
        />
      </div>

      <section className="print:hidden mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[0.7rem] tracking-[0.22em] text-slate-soft uppercase">
              Project metadata
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-deep">
              Name the parcel, then build the stack
            </h2>
          </div>
          <p className="text-sm text-slate-soft">
            {loading
              ? 'Loading live firms…'
              : error
                ? error
                : `${options?.count ?? 0} firms from buildplumblevel-db`}
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-slate-deep">Project name</span>
            <input
              value={meta.projectName}
              onChange={(e) => updateMeta('projectName', e.target.value)}
              className="w-full border border-slate/20 bg-white/60 px-3 py-2.5 outline-none transition focus:border-terracotta"
              placeholder="e.g. Descanso ADU"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-slate-deep">Parcel / address</span>
            <input
              value={meta.parcel}
              onChange={(e) => updateMeta('parcel', e.target.value)}
              className="w-full border border-slate/20 bg-white/60 px-3 py-2.5 outline-none transition focus:border-terracotta"
              placeholder="APN or street"
            />
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1.5 block font-medium text-slate-deep">Jurisdiction preset</span>
            <div className="grid gap-2 sm:grid-cols-2">
              {JURISDICTIONS.map((item) => {
                const active = meta.jurisdiction === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updateMeta('jurisdiction', item.id)}
                    className={`border px-4 py-3 text-left transition ${
                      active
                        ? 'border-terracotta bg-terracotta/10'
                        : 'border-slate/15 bg-white/40 hover:border-slate/30'
                    }`}
                  >
                    <span className="block text-sm font-semibold text-slate-deep">
                      {item.label}
                    </span>
                    <span className="mt-1 block text-xs text-slate-soft">{item.hint}</span>
                  </button>
                )
              })}
            </div>
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1.5 block font-medium text-slate-deep">
              Target timeline / stage
            </span>
            <select
              value={meta.timeline}
              onChange={(e) => updateMeta('timeline', e.target.value as TimelineId | '')}
              className="w-full border border-slate/20 bg-white/60 px-3 py-2.5 outline-none transition focus:border-terracotta"
            >
              <option value="">Select stage</option>
              {TIMELINES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        {meta.jurisdiction === 'city-dsd' ? <DsdPermitSheet /> : null}
      </section>

      <section className="print:hidden border-t border-slate/15 bg-white/25">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
          <p className="font-mono text-[0.7rem] tracking-[0.22em] text-slate-soft uppercase">
            3-pillar team builder
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-slate-deep">
            Live firms from D1
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-slate-mid">
            Public phone and email unlock for verified partners. Unclaimed listings stay
            gated until the firm links its website.
          </p>

          <div className="mt-10 space-y-8">
            {PILLAR_SECTIONS.map((section) => (
              <div
                key={section.pillar}
                className={`border ${section.tone} bg-paper/70 px-4 py-5 sm:px-6`}
              >
                <h3 className="font-display text-xl font-semibold text-slate-deep">
                  {section.pillar}
                </h3>
                <div className="mt-5 grid gap-5 lg:grid-cols-2">
                  {section.slots.map((slotId) => {
                    const slot = options?.slots[slotId]
                    const selectedSlug = selections[slotId] || ''
                    const selected = selectedSlug
                      ? listingsBySlug.get(selectedSlug)
                      : undefined
                    const emphasize =
                      slotId === focusSlot ||
                      (slotId === 'plumb_dehq_owts' && highlightOwts)
                    return (
                      <div
                        key={slotId}
                        id={`handoff-slot-${slotId}`}
                        className={`border px-4 py-4 ${
                          emphasize
                            ? 'border-terracotta bg-terracotta/8 ring-1 ring-terracotta/30'
                            : 'border-slate/15 bg-white/50'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-deep">
                              {slot?.label || slotId}
                            </p>
                            {emphasize ? (
                              <p className="mt-1 text-xs font-medium text-terracotta-deep">
                                Highlighted for Unincorporated County / DEHQ OWTS
                              </p>
                            ) : null}
                          </div>
                          <span className="font-mono text-[0.65rem] text-slate-soft">
                            {slot?.firms.length ?? 0}
                          </span>
                        </div>
                        <label className="mt-3 block text-sm">
                          <span className="sr-only">Select {slot?.label}</span>
                          <select
                            value={selectedSlug}
                            onChange={(e) => selectFirm(slotId, e.target.value)}
                            className="w-full border border-slate/20 bg-white px-3 py-2 outline-none transition focus:border-terracotta"
                            disabled={!slot || loading}
                          >
                            <option value="">Select firm…</option>
                            {(slot?.firms ?? []).map((firm) => (
                              <option key={firm.id} value={firm.slug}>
                                {firm.firm_name}
                                {firm.city ? ` · ${firm.city}` : ''}
                                {firm.status === 'verified' || firm.status === 'featured'
                                  ? ' · Verified'
                                  : ''}
                              </option>
                            ))}
                          </select>
                        </label>
                        {selected ? (
                          <FirmCard listing={selected} />
                        ) : (
                          <p className="mt-3 text-xs text-slate-soft">No firm selected.</p>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="handoff-packet"
        className="border-t border-slate/15 bg-slate-deep text-paper"
      >
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-14">
          <div className="print:hidden flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[0.7rem] tracking-[0.22em] text-paper/55 uppercase">
                Live handoff summary packet
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
                Ready to share
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={copyBrief}
                className="border border-paper/30 px-4 py-2.5 text-sm font-semibold transition hover:border-terracotta-soft hover:text-terracotta-soft"
              >
                {copyState === 'copied'
                  ? 'Copied'
                  : copyState === 'failed'
                    ? 'Copy failed'
                    : 'Copy Handoff Brief'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="bg-paper px-4 py-2.5 text-sm font-semibold text-slate-deep transition hover:bg-terracotta-soft"
              >
                Print / Save PDF
              </button>
            </div>
          </div>

          {meta.jurisdiction === 'city-dsd' ? (
            <div className="mt-8">
              <DsdPermitSheet tone="dark" />
            </div>
          ) : null}

          <div className="mt-8 border border-paper/15 bg-slate/40 px-5 py-6 print:mt-0 print:border-0 print:bg-white print:px-0 print:py-0 print:text-ink">
            <div className="hidden print:block">
              <p className="font-display text-sm font-semibold tracking-[0.18em] uppercase">
                Build Plumb Level
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold">Handoff Brief</h1>
            </div>

            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-paper/55 print:text-slate-soft">Project</dt>
                <dd className="mt-1 font-medium">
                  {meta.projectName.trim() || 'Untitled project'}
                </dd>
              </div>
              <div>
                <dt className="text-paper/55 print:text-slate-soft">Parcel</dt>
                <dd className="mt-1 font-medium">{meta.parcel.trim() || 'Not set'}</dd>
              </div>
              <div>
                <dt className="text-paper/55 print:text-slate-soft">Jurisdiction</dt>
                <dd className="mt-1 font-medium">{jurisdictionLabel(meta.jurisdiction)}</dd>
              </div>
              <div>
                <dt className="text-paper/55 print:text-slate-soft">Timeline / stage</dt>
                <dd className="mt-1 font-medium">{timelineLabel(meta.timeline)}</dd>
              </div>
            </dl>

            <h3 className="mt-8 font-display text-lg font-semibold">Team roster</h3>
            {roster.length === 0 ? (
              <p className="mt-3 text-sm text-paper/65 print:text-slate-mid">
                Select firms above to populate the roster.
              </p>
            ) : (
              <ul className="mt-4 space-y-4">
                {roster.map((row) => {
                  const contact = contactLines(row.listing)
                  const badge = statusBadge(row.listing.status)
                  return (
                    <li
                      key={row.slotId}
                      className="border-b border-paper/10 pb-4 print:border-slate/20"
                    >
                      <p className="font-mono text-[0.65rem] tracking-[0.18em] text-paper/50 uppercase print:text-slate-soft">
                        {row.slotLabel}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <p className="font-semibold">{row.listing.firm_name}</p>
                        <span
                          className={`border px-2 py-0.5 text-[0.65rem] font-semibold uppercase print:border-slate/30 print:text-slate-deep ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-paper/70 print:text-slate-mid">
                        {row.listing.specialty || 'Specialty not listed'}
                        {row.listing.city ? ` · ${row.listing.city}` : ''}
                      </p>
                      <p className="mt-2 text-sm">
                        License: {row.listing.license_display || '—'} · Phone:{' '}
                        {contact.phone} · Email: {contact.email}
                      </p>
                    </li>
                  )
                })}
              </ul>
            )}

            <h3 className="mt-8 font-display text-lg font-semibold">
              Jurisdiction checklist
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {checklist.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-terracotta-soft print:text-terracotta">☐</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="print:hidden mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <p className="font-mono text-[0.7rem] tracking-[0.22em] text-slate-soft uppercase">
          Still useful
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold text-slate-deep">
          Checklists & RFI starter
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <a
            href="#handoff-packet"
            className="border border-slate/15 bg-white/40 px-5 py-5 transition hover:border-terracotta/40"
          >
            <p className="font-display text-lg font-semibold text-slate-deep">
              Jump to summary packet
            </p>
            <p className="mt-2 text-sm text-slate-mid">
              Copy Markdown or print a clean PDF of the roster and jurisdiction notes.
            </p>
          </a>
          <Link
            to="/who-do-i-hire"
            className="border border-slate/15 bg-white/40 px-5 py-5 transition hover:border-terracotta/40"
          >
            <p className="font-display text-lg font-semibold text-slate-deep">
              Who do I hire first?
            </p>
            <p className="mt-2 text-sm text-slate-mid">
              Order-of-operations roadmap before you lock the full stack.
            </p>
          </Link>
        </div>
      </section>
    </PageShell>
  )
}

function FirmCard({ listing }: { listing: Listing }) {
  const badge = statusBadge(listing.status)
  const contact = contactLines(listing)
  return (
    <div className="mt-3 border border-slate/10 bg-white/70 px-3 py-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`border px-2 py-0.5 text-[0.65rem] font-semibold uppercase ${badge.className}`}>
          {badge.label}
        </span>
        {listing.license_display ? (
          <span className="font-mono text-[0.65rem] text-slate-soft">
            {listing.license_display}
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-slate-mid">
        {listing.specialty || 'Specialty not listed'}
        {listing.city ? ` · ${listing.city}` : ''}
      </p>
      <p className="mt-2 text-xs text-slate-soft">
        {contact.phone}
        {' · '}
        {contact.email}
      </p>
      <Link
        to={profilePath(listing)}
        className="mt-3 inline-block text-xs font-semibold text-terracotta underline-offset-2 hover:underline"
      >
        View Profile &amp; Handoff Specs
      </Link>
    </div>
  )
}
