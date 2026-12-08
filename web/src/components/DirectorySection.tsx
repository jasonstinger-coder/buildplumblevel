import { useEffect, useMemo, useState, useTransition } from 'react'
import { ClaimApplyModal, type ClaimPrefill } from './ClaimApplyModal'
import { Link } from '../lib/router'
import {
  DISCIPLINE_TABS,
  type DisciplineTab,
  type Listing,
  fetchListings,
  isPublicContactVisible,
  profilePath,
} from '../lib/directory'

function disciplineTone(discipline: string): string {
  if (discipline === 'Build') return 'border-slate/30 text-slate'
  if (discipline === 'Plumb') return 'border-terracotta/40 text-terracotta'
  if (discipline === 'Level') return 'border-sage/40 text-sage-deep'
  return 'border-slate/20 text-slate-soft'
}

export function DirectorySection() {
  const [discipline, setDiscipline] = useState<DisciplineTab>('All')
  const [q, setQ] = useState('')
  const [deferredQ, setDeferredQ] = useState('')
  const [listings, setListings] = useState<Listing[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [pending, startTransition] = useTransition()
  const [modalOpen, setModalOpen] = useState(false)
  const [prefill, setPrefill] = useState<ClaimPrefill | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const disciplineParam = params.get('discipline')
    if (
      disciplineParam === 'Build' ||
      disciplineParam === 'Plumb' ||
      disciplineParam === 'Level' ||
      disciplineParam === 'All'
    ) {
      setDiscipline(disciplineParam)
    }
    const qParam = params.get('q')
    if (qParam) setQ(qParam)
  }, [])

  useEffect(() => {
    const handle = window.setTimeout(() => setDeferredQ(q), 200)
    return () => window.clearTimeout(handle)
  }, [q])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    fetchListings({ discipline, q: deferredQ })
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
  }, [discipline, deferredQ])

  const counts = useMemo(() => {
    const base = { All: listings.length, Build: 0, Plumb: 0, Level: 0 }
    // counts are for current result set; for tab labels use loaded set only when All
    for (const row of listings) {
      if (row.discipline === 'Build') base.Build += 1
      if (row.discipline === 'Plumb') base.Plumb += 1
      if (row.discipline === 'Level') base.Level += 1
    }
    return base
  }, [listings])

  function openClaim(listing?: Listing) {
    setPrefill(
      listing
        ? {
            kind: 'claim',
            listingId: listing.id,
            firmName: listing.firm_name,
            discipline: listing.discipline,
          }
        : { kind: 'apply' },
    )
    setModalOpen(true)
    document.getElementById('claim')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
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
          className="overflow-visible pb-1 font-display text-2xl leading-[1.15] font-bold tracking-tight sm:text-3xl"
        >
          San Diego AECO directory
        </h2>
        <p className="mt-3 max-w-2xl text-base text-paper/70">
          Baseline profiles stay gated until the firm links its website. Verified
          cards unlock website, phone, and email.
        </p>

        <div className="mt-8 flex flex-wrap gap-2">
          {DISCIPLINE_TABS.map((tab) => {
            const active = discipline === tab
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setDiscipline(tab)}
                className={`border px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? 'border-terracotta bg-terracotta text-paper'
                    : 'border-paper/20 text-paper/75 hover:border-paper/45 hover:text-paper'
                }`}
              >
                {tab}
                {discipline === 'All' || active ? (
                  <span className="ml-2 text-xs opacity-70">
                    {tab === 'All' ? counts.All : counts[tab]}
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>

        <label className="mt-6 block">
          <span className="sr-only">Search directory</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search firm, specialty, or city"
            className="w-full border border-paper/20 bg-slate px-4 py-3 text-sm text-paper outline-none transition placeholder:text-paper/40 focus:border-terracotta"
          />
        </label>

        <div className="mt-6 flex items-center justify-between gap-3 text-sm text-paper/60">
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
              No firms match this search. Try another discipline or link your firm&apos;s website.
            </li>
          ) : null}

          {listings.map((listing) => {
            const publicVisible = isPublicContactVisible(String(listing.status))
            return (
              <li
                key={listing.id}
                className="flex flex-col border border-paper/15 bg-slate px-5 py-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`border px-2 py-0.5 text-[0.65rem] font-semibold tracking-wide uppercase ${disciplineTone(listing.discipline)}`}
                      >
                        {listing.discipline}
                      </span>
                      {listing.status === 'unclaimed' ? (
                        <span className="border border-paper/25 px-2 py-0.5 text-[0.65rem] font-semibold tracking-wide text-paper/65 uppercase">
                          Unclaimed
                        </span>
                      ) : (
                        <span className="border border-sage/40 px-2 py-0.5 text-[0.65rem] font-semibold tracking-wide text-sage-soft uppercase">
                          {listing.status === 'featured' ? 'Featured' : 'Verified'}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 overflow-visible pb-1 font-display text-xl leading-[1.15] font-semibold tracking-tight">
                      {listing.firm_name}
                    </h3>
                    <p className="mt-1 text-sm text-paper/65">
                      {listing.specialty || 'AECO professional'}
                      {listing.city ? ` · ${listing.city}` : ''}
                      {listing.zip ? ` ${listing.zip}` : ''}
                    </p>
                  </div>
                </div>

                {publicVisible ? (
                  <div className="mt-4 space-y-2 text-sm text-paper/80">
                    {listing.website_url ? (
                      <p>
                        <a
                          href={listing.website_url}
                          target="_blank"
                          rel="noreferrer"
                          className="underline-offset-4 hover:text-terracotta-soft hover:underline"
                        >
                          {listing.website_url.replace(/^https?:\/\//, '')}
                        </a>
                      </p>
                    ) : null}
                    {listing.public_phone ? <p>{listing.public_phone}</p> : null}
                    {listing.public_email ? (
                      <p>
                        <a
                          href={`mailto:${listing.public_email}`}
                          className="underline-offset-4 hover:text-terracotta-soft hover:underline"
                        >
                          {listing.public_email}
                        </a>
                      </p>
                    ) : null}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {listing.tech_stack.map((tag) => (
                        <span
                          key={tag}
                          className="border border-paper/15 px-2 py-1 text-xs text-paper/70"
                        >
                          {tag}
                        </span>
                      ))}
                      {listing.zone_tags.map((tag) => (
                        <span
                          key={tag}
                          className="border border-sage/30 px-2 py-1 text-xs text-sage-soft"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-paper/55">
                    Contact details unlock after this firm links its website.
                  </p>
                )}

                <div className="mt-auto flex flex-wrap gap-2 pt-5">
                  <Link
                    to={profilePath(listing)}
                    className="border border-paper/25 px-4 py-2.5 text-sm font-semibold transition hover:border-terracotta-soft hover:text-terracotta-soft"
                  >
                    View Profile &amp; Handoff Specs
                  </Link>
                  {listing.status === 'unclaimed' ? (
                    <button
                      type="button"
                      onClick={() => openClaim(listing)}
                      className="bg-terracotta px-4 py-2.5 text-sm font-semibold text-paper transition hover:bg-terracotta-deep"
                    >
                      Link Your Firm&apos;s Website
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openClaim(listing)}
                      className="border border-paper/25 px-4 py-2.5 text-sm font-semibold transition hover:border-terracotta hover:text-terracotta-soft"
                    >
                      Update listing
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>

        <div
          id="claim"
          className="mt-16 border border-paper/15 bg-slate px-6 py-8 sm:px-8"
        >
          <h3 className="overflow-visible pb-1 font-display text-xl leading-[1.15] font-semibold">
            Link your firm&apos;s website
          </h3>
          <p className="mt-2 max-w-xl text-sm text-paper/70">
            Add your website, work email, phone, and tech/zone tags. Intake
            saves to D1 via <code className="text-sage-soft">/api/claim-apply</code>.
          </p>
          <button
            type="button"
            onClick={() => openClaim()}
            className="mt-6 inline-block bg-terracotta px-5 py-3 text-sm font-semibold text-paper transition hover:bg-terracotta-deep"
          >
            Link Your Firm&apos;s Website
          </button>
        </div>
      </div>

      <ClaimApplyModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        prefill={prefill}
      />
    </section>
  )
}
