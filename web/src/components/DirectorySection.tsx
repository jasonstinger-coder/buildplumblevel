import { useEffect, useState, useTransition } from 'react'
import { ClaimApplyModal } from './ClaimApplyModal'
import {
  DISCIPLINE_OPTIONS,
  TECH_OPTIONS,
  ZONE_OPTIONS,
  type DisciplineGroup,
  type Listing,
  type TechFilter,
  type ZoneFilter,
  fetchListings,
  groupAccent,
  labelDiscipline,
  labelTech,
  labelZone,
} from '../lib/directory'

function FilterPills<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (next: T) => void
}) {
  return (
    <div>
      <p className="text-xs font-semibold tracking-[0.18em] text-paper/55 uppercase">
        {label}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => {
          const active = option.value === value
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`border px-3 py-1.5 text-sm transition ${
                active
                  ? 'border-terracotta bg-terracotta text-paper'
                  : 'border-paper/20 text-paper/80 hover:border-paper/45 hover:text-paper'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function DirectorySection() {
  const [discipline, setDiscipline] = useState<DisciplineGroup>('all')
  const [tech, setTech] = useState<TechFilter>('all')
  const [zone, setZone] = useState<ZoneFilter>('all')
  const [listings, setListings] = useState<Listing[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [pending, startTransition] = useTransition()
  const [modalOpen, setModalOpen] = useState(false)
  const [claimTarget, setClaimTarget] = useState<{
    id?: string
    firm?: string
    kind: 'claim' | 'apply'
  }>({ kind: 'apply' })

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    fetchListings({ discipline, tech, zone })
      .then((rows) => {
        if (cancelled) return
        startTransition(() => {
          setListings(rows)
          setLoading(false)
        })
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'Failed to load directory')
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [discipline, tech, zone])

  function openApply() {
    setClaimTarget({ kind: 'apply' })
    setModalOpen(true)
  }

  function openClaim(listing: Listing) {
    setClaimTarget({ kind: 'claim', id: listing.id, firm: listing.firm_name })
    setModalOpen(true)
  }

  return (
    <section
      id="directory"
      aria-labelledby="directory-heading"
      className="border-t border-slate/15 bg-slate-deep text-paper"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <h2
          id="directory-heading"
          className="font-display text-2xl font-bold tracking-tight sm:text-3xl"
        >
          One directory. Three disciplines. Zero friction.
        </h2>
        <p className="mt-3 max-w-2xl text-base text-paper/70">
          Live San Diego AECO listings from D1. Filter by discipline, tech stack,
          and zone tags—then claim a profile or apply to be listed.
        </p>

        <div className="mt-10 space-y-6 border border-paper/10 bg-slate/40 p-5 sm:p-6">
          <FilterPills
            label="Discipline"
            options={DISCIPLINE_OPTIONS}
            value={discipline}
            onChange={setDiscipline}
          />
          <FilterPills
            label="Tech stack"
            options={TECH_OPTIONS}
            value={tech}
            onChange={setTech}
          />
          <FilterPills
            label="San Diego zone tags"
            options={ZONE_OPTIONS}
            value={zone}
            onChange={setZone}
          />
        </div>

        <div className="mt-8 flex items-center justify-between gap-3 text-sm text-paper/60">
          <p>
            {loading || pending
              ? 'Loading listings…'
              : `${listings.length} listing${listings.length === 1 ? '' : 's'}`}
          </p>
          {error ? <p className="text-terracotta-soft">{error}</p> : null}
        </div>

        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {!loading && listings.length === 0 && !error ? (
            <li className="border border-paper/15 px-5 py-8 text-sm text-paper/65 sm:col-span-2">
              No firms match these filters. Clear a filter or apply to be listed.
            </li>
          ) : null}

          {listings.map((listing) => (
            <li
              key={listing.id}
              className="flex flex-col border border-paper/15 bg-slate px-5 py-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p
                    className={`font-display text-[0.7rem] font-bold tracking-[0.22em] uppercase ${groupAccent(listing.discipline_group)}`}
                  >
                    {listing.discipline_group === 'other'
                      ? 'AECO'
                      : listing.discipline_group}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-semibold tracking-tight">
                    {listing.firm_name}
                  </h3>
                  <p className="mt-1 text-sm text-paper/65">
                    {labelDiscipline(listing.discipline)}
                    {listing.city ? ` · ${listing.city}` : ''}
                  </p>
                </div>
                {listing.featured ? (
                  <span className="border border-terracotta/40 px-2 py-1 text-[0.65rem] font-semibold tracking-wide text-terracotta-soft uppercase">
                    Featured
                  </span>
                ) : null}
              </div>

              {listing.summary ? (
                <p className="mt-4 text-sm leading-relaxed text-paper/75">
                  {listing.summary}
                </p>
              ) : null}

              <div className="mt-4 flex flex-wrap gap-2">
                {listing.tech_stacks.map((item) => (
                  <span
                    key={item}
                    className="border border-paper/15 px-2 py-1 text-xs text-paper/70"
                  >
                    {labelTech(item)}
                  </span>
                ))}
                {listing.specialties
                  .filter((item) =>
                    ['adus', 'coastal_overlay', 'wui_fire_zone', 'hillside_canyon_slope'].includes(
                      item,
                    ),
                  )
                  .map((item) => (
                    <span
                      key={item}
                      className="border border-sage/30 px-2 py-1 text-xs text-sage-soft"
                    >
                      {labelZone(item)}
                    </span>
                  ))}
              </div>

              <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">
                {listing.website ? (
                  <a
                    href={listing.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-medium text-paper/80 underline-offset-4 hover:text-terracotta-soft hover:underline"
                  >
                    Website
                  </a>
                ) : null}
                <button
                  type="button"
                  onClick={() => openClaim(listing)}
                  className="ml-auto border border-paper/25 px-3 py-2 text-sm font-semibold transition hover:border-terracotta hover:text-terracotta-soft"
                >
                  Claim listing
                </button>
              </div>
            </li>
          ))}
        </ul>

        <div
          id="claim"
          className="mt-16 border border-paper/15 bg-slate px-6 py-8 sm:px-8"
        >
          <h3 className="font-display text-xl font-semibold">
            Claim your listing or apply to be listed
          </h3>
          <p className="mt-2 max-w-xl text-sm text-paper/70">
            Intake posts to <code className="text-sage-soft">/api/claim-apply</code> on
            the Cloudflare Worker and lands in D1 for review.
          </p>
          <button
            type="button"
            onClick={openApply}
            className="mt-6 inline-block bg-terracotta px-5 py-3 text-sm font-semibold text-paper transition hover:bg-terracotta-deep"
          >
            Start claim / apply
          </button>
        </div>
      </div>

      <ClaimApplyModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultKind={claimTarget.kind}
        targetProId={claimTarget.id}
        firmHint={claimTarget.firm}
      />
    </section>
  )
}
